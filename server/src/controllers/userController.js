import User from '../models/User.js';
import Post from '../models/Post.js';
import Connection from '../models/Connection.js';
import { notify } from '../utils/notify.js';
import { annotate } from '../utils/relations.js';
import { bad, missing, str, isUrl, escapeRegex, PUBLIC } from '../utils/http.js';

export const getMe = async (req, res) => {
  res.json({ user: req.user });
};

export const updateMe = async (req, res) => {
  const { fullName, username, bio, location, profilePicture, coverPhoto } = req.body;
  const update = {};
  if (fullName !== undefined) {
    update.fullName = str(fullName, 60);
    if (update.fullName.length < 1) throw bad('Name cannot be empty.');
  }
  if (username !== undefined) {
    const u = str(username, 30).toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(u)) throw bad('Username must be 3-30 characters: letters, numbers, _ or .');
    if (u !== req.user.username && (await User.exists({ username: u }))) throw bad('That username is already taken.');
    update.username = u;
  }
  if (bio !== undefined) update.bio = str(bio, 200);
  if (location !== undefined) update.location = str(location, 60);
  if (profilePicture !== undefined) {
    if (profilePicture && !isUrl(profilePicture)) throw bad('Invalid profile picture URL.');
    update.profilePicture = profilePicture;
  }
  if (coverPhoto !== undefined) {
    if (coverPhoto && !isUrl(coverPhoto)) throw bad('Invalid cover photo URL.');
    update.coverPhoto = coverPhoto;
  }
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
  res.json({ user });
};

export const searchUsers = async (req, res) => {
  const q = str(req.query.q, 40);
  if (!q) return res.json({ users: [] });
  const rx = new RegExp(escapeRegex(q), 'i');
  const users = await User.find({ _id: { $ne: req.user._id }, $or: [{ fullName: rx }, { username: rx }] })
    .select(PUBLIC)
    .limit(20)
    .lean();
  res.json({ users: await annotate(users, req.user) });
};

export const getSuggestions = async (req, res) => {
  const exclude = [req.user._id, ...req.user.following];
  const sample = await User.aggregate([
    { $match: { _id: { $nin: exclude } } },
    { $sample: { size: Math.min(Number(req.query.limit) || 8, 20) } },
    { $project: { fullName: 1, username: 1, profilePicture: 1, bio: 1, location: 1 } },
  ]);
  res.json({ users: await annotate(sample, req.user) });
};

// :id can be a user id or a username
export const getProfile = async (req, res) => {
  const key = req.params.id;
  const user = await User.findOne({ $or: [{ _id: key }, { username: key.toLowerCase() }] }).lean();
  if (!user) throw missing('User not found.');
  const [postsCount, connectionsCount, [rel]] = await Promise.all([
    Post.countDocuments({ user: user._id }),
    Connection.countDocuments({ status: 'accepted', $or: [{ from: user._id }, { to: user._id }] }),
    annotate([user], req.user),
  ]);
  res.json({
    user: {
      _id: user._id,
      fullName: user.fullName,
      username: user.username,
      bio: user.bio,
      location: user.location,
      profilePicture: user.profilePicture,
      coverPhoto: user.coverPhoto,
      createdAt: user.createdAt,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      postsCount,
      connectionsCount,
      isFollowing: rel.isFollowing,
      connection: rel.connection,
    },
  });
};

export const toggleFollow = async (req, res) => {
  const targetId = req.params.id;
  const me = req.user._id;
  if (targetId === me) throw bad("You can't follow yourself.");
  const target = await User.findById(targetId).select('_id');
  if (!target) throw missing('User not found.');

  const already = req.user.following.includes(targetId);
  if (already) {
    await Promise.all([
      User.updateOne({ _id: me }, { $pull: { following: targetId } }),
      User.updateOne({ _id: targetId }, { $pull: { followers: me } }),
    ]);
  } else {
    await Promise.all([
      User.updateOne({ _id: me }, { $addToSet: { following: targetId } }),
      User.updateOne({ _id: targetId }, { $addToSet: { followers: me } }),
    ]);
    await notify({ user: targetId, from: me, type: 'follow' });
  }
  res.json({ isFollowing: !already });
};

import Post from '../models/Post.js';
import { notify } from '../utils/notify.js';
import { bad, forbidden, missing, str, urlList, PUBLIC } from '../utils/http.js';

const LIMIT = 10;
const populate = [
  { path: 'user', select: PUBLIC },
  { path: 'comments.user', select: 'fullName username profilePicture' },
];

// tab=all  -> everyone's recent posts (followed users + public posts)
// tab=following -> only you and the people you follow
export const getFeed = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const filter = req.query.tab === 'following' ? { user: { $in: [req.user._id, ...req.user.following] } } : {};
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * LIMIT)
    .limit(LIMIT + 1)
    .populate(populate)
    .lean();
  res.json({ posts: posts.slice(0, LIMIT), hasMore: posts.length > LIMIT });
};

export const getUserPosts = async (req, res) => {
  const posts = await Post.find({ user: req.params.id }).sort({ createdAt: -1 }).limit(60).populate(populate).lean();
  res.json({ posts });
};

export const createPost = async (req, res) => {
  const content = str(req.body.content, 2000);
  const images = urlList(req.body.images, 6);
  if (!content && images.length === 0) throw bad('Write something or add a photo.');
  const post = await Post.create({ user: req.user._id, content, images });
  await post.populate(populate);
  res.status(201).json({ post });
};

export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw missing('Post not found.');
  if (post.user !== req.user._id) throw forbidden();
  await post.deleteOne();
  res.json({ ok: true });
};

export const toggleLike = async (req, res) => {
  const post = await Post.findById(req.params.id).select('user likes');
  if (!post) throw missing('Post not found.');
  const liked = post.likes.includes(req.user._id);
  const updated = await Post.findByIdAndUpdate(
    post._id,
    liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
    { new: true }
  ).select('likes');
  if (!liked) await notify({ user: post.user, from: req.user._id, type: 'like', post: post._id });
  res.json({ likes: updated.likes });
};

export const addComment = async (req, res) => {
  const text = str(req.body.text, 500);
  if (!text) throw bad('Comment cannot be empty.');
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { user: req.user._id, text } } },
    { new: true }
  ).populate('comments.user', 'fullName username profilePicture');
  if (!post) throw missing('Post not found.');
  await notify({ user: post.user, from: req.user._id, type: 'comment', post: post._id, text });
  res.status(201).json({ comments: post.comments });
};

export const deleteComment = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw missing('Post not found.');
  const comment = post.comments.id(req.params.commentId);
  if (!comment) throw missing('Comment not found.');
  if (comment.user !== req.user._id && post.user !== req.user._id) throw forbidden();
  comment.deleteOne();
  await post.save();
  await post.populate('comments.user', 'fullName username profilePicture');
  res.json({ comments: post.comments });
};

import Story from '../models/Story.js';
import { bad, forbidden, missing, str, isUrl, PUBLIC } from '../utils/http.js';

const DAY = 24 * 60 * 60 * 1000;

// Active stories from you and the people you follow, oldest first (so they play in order).
export const getStories = async (req, res) => {
  const stories = await Story.find({
    user: { $in: [req.user._id, ...req.user.following] },
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: 1 })
    .populate('user', PUBLIC)
    .lean();
  res.json({ stories });
};

export const createStory = async (req, res) => {
  if (!isUrl(req.body.image)) throw bad('A story needs an image.');
  const story = await Story.create({
    user: req.user._id,
    image: req.body.image,
    caption: str(req.body.caption, 200),
    expiresAt: new Date(Date.now() + DAY),
  });
  await story.populate('user', PUBLIC);
  res.status(201).json({ story });
};

export const viewStory = async (req, res) => {
  await Story.updateOne({ _id: req.params.id }, { $addToSet: { viewers: req.user._id } });
  res.json({ ok: true });
};

export const deleteStory = async (req, res) => {
  const story = await Story.findById(req.params.id);
  if (!story) throw missing('Story not found.');
  if (story.user !== req.user._id) throw forbidden();
  await story.deleteOne();
  res.json({ ok: true });
};

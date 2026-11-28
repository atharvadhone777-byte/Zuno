import Notification from '../models/Notification.js';
import Message from '../models/Message.js';
import { PUBLIC } from '../utils/http.js';

export const getNotifications = async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('from', PUBLIC)
    .lean();
  res.json({ notifications });
};

export const getUnreadCount = async (req, res) => {
  const [notifications, messages] = await Promise.all([
    Notification.countDocuments({ user: req.user._id, read: false, type: { $ne: 'message' } }),
    Message.countDocuments({ to: req.user._id, seen: false }),
  ]);
  res.json({ notifications, messages });
};

export const markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ ok: true });
};

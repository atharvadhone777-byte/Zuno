import Message from '../models/Message.js';
import User from '../models/User.js';
import { areConnected } from '../utils/relations.js';
import { notify } from '../utils/notify.js';
import { bad, forbidden, missing, str, isUrl, PUBLIC } from '../utils/http.js';

export const getConversations = async (req, res) => {
  const me = req.user._id;
  const rows = await Message.aggregate([
    { $match: { $or: [{ from: me }, { to: me }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ['$from', me] }, '$to', '$from'] },
        last: { $first: '$$ROOT' },
        unread: { $sum: { $cond: [{ $and: [{ $eq: ['$to', me] }, { $eq: ['$seen', false] }] }, 1, 0] } },
      },
    },
    { $sort: { 'last.createdAt': -1 } },
    { $limit: 50 },
  ]);
  const users = await User.find({ _id: { $in: rows.map((r) => r._id) } }).select(PUBLIC).lean();
  const byId = new Map(users.map((u) => [u._id, u]));
  const conversations = rows
    .filter((r) => byId.has(r._id))
    .map((r) => ({
      user: byId.get(r._id),
      unread: r.unread,
      last: { text: r.last.text, image: !!r.last.image, from: r.last.from, createdAt: r.last.createdAt },
    }));
  res.json({ conversations });
};

export const getChat = async (req, res) => {
  const me = req.user._id;
  const other = req.params.id;
  const user = await User.findById(other).select(PUBLIC).lean();
  if (!user) throw missing('User not found.');
  const connected = await areConnected(me, other);
  const messages = await Message.find({ $or: [{ from: me, to: other }, { from: other, to: me }] })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  await Message.updateMany({ from: other, to: me, seen: false }, { seen: true });
  res.json({ user, connected, messages: messages.reverse() });
};

export const sendMessage = async (req, res) => {
  const me = req.user._id;
  const to = req.params.id;
  if (to === me) throw bad("You can't message yourself.");
  if (!(await User.exists({ _id: to }))) throw missing('User not found.');
  if (!(await areConnected(me, to))) throw forbidden('You can only message people you are connected with.');
  const text = str(req.body.text, 2000);
  const image = isUrl(req.body.image) ? req.body.image : '';
  if (!text && !image) throw bad('Message cannot be empty.');
  const message = await Message.create({ from: me, to, text, image });
  await notify({ user: to, from: me, type: 'message', text: text || 'Sent you a photo' });
  res.status(201).json({ message });
};

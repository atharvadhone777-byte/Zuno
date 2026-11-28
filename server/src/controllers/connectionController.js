import User from '../models/User.js';
import Connection from '../models/Connection.js';
import { notify } from '../utils/notify.js';
import { annotate } from '../utils/relations.js';
import { bad, missing, PUBLIC } from '../utils/http.js';

// Everything the Connections page needs in one call.
export const getNetwork = async (req, res) => {
  const me = req.user;
  const conns = await Connection.find({ $or: [{ from: me._id }, { to: me._id }] }).lean();
  const otherId = (c) => (c.from === me._id ? c.to : c.from);
  const accepted = conns.filter((c) => c.status === 'accepted').map(otherId);
  const incoming = conns.filter((c) => c.status === 'pending' && c.to === me._id).map((c) => c.from);
  const sent = conns.filter((c) => c.status === 'pending' && c.from === me._id).map((c) => c.to);

  const load = async (ids) => annotate(await User.find({ _id: { $in: ids } }).select(PUBLIC).lean(), me);
  const [followers, following, connections, pending, sentList] = await Promise.all([
    load(me.followers),
    load(me.following),
    load(accepted),
    load(incoming),
    load(sent),
  ]);
  res.json({ followers, following, connections, pending, sent: sentList });
};

export const sendRequest = async (req, res) => {
  const to = req.params.id;
  const from = req.user._id;
  if (to === from) throw bad("You can't connect with yourself.");
  if (!(await User.exists({ _id: to }))) throw missing('User not found.');

  const existing = await Connection.findOne({ $or: [{ from, to }, { from: to, to: from }] });
  if (existing) {
    if (existing.status === 'accepted') throw bad('You are already connected.');
    if (existing.from === from) throw bad('Request already sent.');
    // They already asked you - accept it instead of creating a duplicate.
    existing.status = 'accepted';
    await existing.save();
    await notify({ user: to, from, type: 'connection_accepted' });
    return res.json({ connection: 'connected' });
  }
  await Connection.create({ from, to });
  await notify({ user: to, from, type: 'connection_request' });
  res.status(201).json({ connection: 'pending_sent' });
};

export const acceptRequest = async (req, res) => {
  const doc = await Connection.findOneAndUpdate(
    { from: req.params.id, to: req.user._id, status: 'pending' },
    { status: 'accepted' }
  );
  if (!doc) throw missing('Request not found.');
  await notify({ user: req.params.id, from: req.user._id, type: 'connection_accepted' });
  res.json({ connection: 'connected' });
};

export const rejectRequest = async (req, res) => {
  const doc = await Connection.findOneAndDelete({ from: req.params.id, to: req.user._id, status: 'pending' });
  if (!doc) throw missing('Request not found.');
  res.json({ connection: 'none' });
};

// Cancel a sent request or remove an existing connection.
export const removeConnection = async (req, res) => {
  const me = req.user._id;
  const other = req.params.id;
  await Connection.deleteOne({ $or: [{ from: me, to: other }, { from: other, to: me, status: 'accepted' }] });
  res.json({ connection: 'none' });
};

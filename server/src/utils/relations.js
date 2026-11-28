import Connection from '../models/Connection.js';

export async function areConnected(a, b) {
  return !!(await Connection.exists({
    status: 'accepted',
    $or: [{ from: a, to: b }, { from: b, to: a }],
  }));
}

// Adds isFollowing + connection status ('none' | 'pending_sent' | 'pending_received' | 'connected')
// to a list of plain user objects, relative to the signed-in user.
export async function annotate(users, me) {
  const conns = await Connection.find({ $or: [{ from: me._id }, { to: me._id }] }).lean();
  const map = new Map();
  for (const c of conns) {
    const other = c.from === me._id ? c.to : c.from;
    map.set(other, c.status === 'accepted' ? 'connected' : c.from === me._id ? 'pending_sent' : 'pending_received');
  }
  return users.map((u) => ({
    ...u,
    isFollowing: me.following.includes(u._id),
    connection: map.get(u._id) || 'none',
  }));
}

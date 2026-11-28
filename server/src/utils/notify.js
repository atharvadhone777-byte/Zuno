import Notification from '../models/Notification.js';

// Creates a notification. Skips duplicates (same unread notification already exists)
// so repeated likes or messages do not spam the recipient.
export async function notify({ user, from, type, post, text = '' }) {
  if (!user || user === from) return;
  const filter = { user, from, type, read: false };
  if (post) filter.post = post;
  if (type !== 'comment' && (await Notification.exists(filter))) return;
  await Notification.create({ user, from, type, post, text: text.slice(0, 120) });
}

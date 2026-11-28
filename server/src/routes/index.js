import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import * as u from '../controllers/userController.js';
import * as c from '../controllers/connectionController.js';
import * as p from '../controllers/postController.js';
import * as s from '../controllers/storyController.js';
import * as m from '../controllers/messageController.js';
import * as n from '../controllers/notificationController.js';
import { getUploadAuth } from '../controllers/uploadController.js';

const r = Router();

r.get('/health', (req, res) => res.json({ ok: true, app: 'ZUNO' }));

// Everything below needs a signed-in user.
r.use(requireUser);

r.get('/upload/auth', getUploadAuth);

r.get('/users/me', u.getMe);
r.put('/users/me', u.updateMe);
r.get('/users/search', u.searchUsers);
r.get('/users/suggestions', u.getSuggestions);
r.get('/users/:id', u.getProfile);
r.post('/users/:id/follow', u.toggleFollow);

r.get('/connections', c.getNetwork);
r.post('/connections/:id', c.sendRequest);
r.put('/connections/:id/accept', c.acceptRequest);
r.put('/connections/:id/reject', c.rejectRequest);
r.delete('/connections/:id', c.removeConnection);

r.get('/posts/feed', p.getFeed);
r.get('/posts/user/:id', p.getUserPosts);
r.post('/posts', p.createPost);
r.delete('/posts/:id', p.deletePost);
r.post('/posts/:id/like', p.toggleLike);
r.post('/posts/:id/comments', p.addComment);
r.delete('/posts/:id/comments/:commentId', p.deleteComment);

r.get('/stories', s.getStories);
r.post('/stories', s.createStory);
r.post('/stories/:id/view', s.viewStory);
r.delete('/stories/:id', s.deleteStory);

r.get('/messages', m.getConversations);
r.get('/messages/:id', m.getChat);
r.post('/messages/:id', m.sendMessage);

r.get('/notifications', n.getNotifications);
r.get('/notifications/unread-count', n.getUnreadCount);
r.put('/notifications/read-all', n.markAllRead);

export default r;

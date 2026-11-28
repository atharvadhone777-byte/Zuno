import { clerkMiddleware, getAuth, clerkClient } from '@clerk/express';
import User from '../models/User.js';

export const frontendOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Reads and verifies the Clerk session token from the Authorization header.
export const clerk = () => clerkMiddleware({ authorizedParties: frontendOrigins });

function makeUsername(clerkUser) {
  const email = clerkUser.emailAddresses?.[0]?.emailAddress || '';
  const base = (clerkUser.username || email.split('@')[0] || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 20) || 'user';
  return base;
}

async function createUser(userId) {
  const c = await clerkClient.users.getUser(userId);
  const fullName =
    [c.firstName, c.lastName].filter(Boolean).join(' ').trim() || c.username || 'ZUNO User';
  const base = makeUsername(c);
  let username = base;
  for (let i = 0; i < 6 && (await User.exists({ username })); i++) {
    username = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
  }
  try {
    return await User.create({
      _id: userId,
      email: c.emailAddresses?.[0]?.emailAddress || '',
      fullName: fullName.slice(0, 60),
      username,
      profilePicture: c.imageUrl || '',
    });
  } catch (err) {
    // Two requests arrived at the same time on first login: the other one created the user.
    if (err.code === 11000) {
      const existing = await User.findById(userId);
      if (existing) return existing;
    }
    throw err;
  }
}

// Requires a signed-in user, creates the MongoDB user on first login, and sets req.user.
export async function requireUser(req, res, next) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: 'Please sign in to continue.' });
  req.user = (await User.findById(userId)) || (await createUser(userId));
  next();
}

# ZUNO — Connect. Share. Discover.

A full-stack social network built with the MERN stack: share posts with photos, follow people, post 24-hour stories, send connection requests, chat one-to-one, and get notifications.

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Lucide icons, Axios |
| Backend | Node.js, Express 5, Mongoose (MongoDB Atlas) |
| Auth | Clerk (Google OAuth) — `@clerk/react` + `@clerk/express` |
| Images | ImageKit (signed uploads from the browser, secret stays on the server) |
| Hosting | Vercel (client) + Render (server) |

## Features

- **Auth** – Google sign-in/sign-up with Clerk, protected routes, MongoDB user created automatically on first login, logout.
- **Feed** – "For you" and "Following" tabs, create posts with a caption and up to 6 photos, like/unlike, comments, delete your own posts, load more.
- **Stories** – upload photo stories with captions, story viewer with progress bars (tap sides, hold to pause, arrow keys), view counts, auto-expire after 24 h (MongoDB TTL index).
- **Profiles** – avatar, cover, name, username, bio, location, counts, photos tab, edit profile, view other people's profiles.
- **Connections** – follow/unfollow, send/accept/reject/cancel connection requests, followers / following / requests lists.
- **Discover** – search by name or username, suggested people.
- **Messaging** – one-to-one chat between connected users, text + image messages, conversation list, unread counts (simple polling, no websockets).
- **Notifications** – likes, comments, follows, connection requests/acceptances and messages, with an unread badge.
- **Responsive** – sidebar + feed + suggestions on desktop, bottom navigation on mobile, 404 page.

## Add your own photos (and your friends')

Some images on the login page are intentionally left blank. Drop your files into `client/public/images/` using the names listed in `client/public/images/README.txt` (e.g. `friends/friend1.jpg`, `hero/hero1.jpg`). They appear automatically. Everything uploaded *inside* the app (posts, stories, avatars, covers, chat photos) goes to ImageKit.

## Quick start

See **[SETUP.md](./SETUP.md)** for the complete beginner-friendly guide (accounts, keys, running locally, deployment).

```bash
npm run install:all          # installs server + client
# create server/.env and client/.env from the .env.example files
npm run dev:server           # terminal 1 -> http://localhost:5000
npm run dev:client           # terminal 2 -> http://localhost:5173
```

## Project structure

```
zuno/
├── client/                 React app (Vite)
│   ├── public/images/      your own photos go here
│   └── src/
│       ├── components/     Layout, PostCard, StoriesBar, UserRow, ...
│       ├── pages/          Login, Feed, Discover, Connections, Messages, Notifications, Profile, NotFound
│       ├── context/        signed-in user + unread counts
│       └── lib/            axios instance, ImageKit upload, time helpers
├── server/                 Express API
│   └── src/
│       ├── models/         User, Post, Story, Connection, Message, Notification
│       ├── controllers/    business logic + validation + ownership checks
│       ├── routes/         REST endpoints (/api/...)
│       ├── middleware/     Clerk auth, error handling
│       └── utils/          helpers, notifications, relationship lookups
├── SETUP.md
└── README.md
```

## API overview (all under `/api`, Bearer token from Clerk)

| Area | Endpoints |
|---|---|
| Users | `GET/PUT /users/me`, `GET /users/search?q=`, `GET /users/suggestions`, `GET /users/:id`, `POST /users/:id/follow` |
| Connections | `GET /connections`, `POST /connections/:id`, `PUT /connections/:id/accept`, `PUT /connections/:id/reject`, `DELETE /connections/:id` |
| Posts | `GET /posts/feed?tab=all\|following&page=`, `GET /posts/user/:id`, `POST /posts`, `DELETE /posts/:id`, `POST /posts/:id/like`, `POST /posts/:id/comments`, `DELETE /posts/:id/comments/:commentId` |
| Stories | `GET /stories`, `POST /stories`, `POST /stories/:id/view`, `DELETE /stories/:id` |
| Messages | `GET /messages`, `GET /messages/:id`, `POST /messages/:id` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PUT /notifications/read-all` |
| Upload | `GET /upload/auth` (signed ImageKit upload parameters) |
| Health | `GET /health` (public) |

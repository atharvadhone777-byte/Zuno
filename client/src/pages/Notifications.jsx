import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus, Users, Mail } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { timeAgo } from '../lib/time';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import { Spinner, Empty, ErrorBox } from '../components/UI';

const meta = {
  like: { Icon: Heart, text: 'liked your post', color: 'bg-rose-100 text-rose-600', to: (n) => `/profile/${n.user}` },
  comment: { Icon: MessageCircle, text: 'commented on your post', color: 'bg-sky-100 text-sky-600', to: (n) => `/profile/${n.user}` },
  follow: { Icon: UserPlus, text: 'started following you', color: 'bg-brand-100 text-brand-600', to: (n) => `/profile/${n.from._id}` },
  connection_request: { Icon: Users, text: 'sent you a connection request', color: 'bg-amber-100 text-amber-600', to: () => '/connections' },
  connection_accepted: { Icon: Users, text: 'accepted your connection request', color: 'bg-emerald-100 text-emerald-600', to: (n) => `/messages/${n.from._id}` },
  message: { Icon: Mail, text: 'sent you a message', color: 'bg-fuchsia-100 text-fuchsia-600', to: (n) => `/messages/${n.from._id}` },
};

export default function Notifications() {
  const { me, refreshCounts } = useApp();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/notifications')
      .then(async (r) => {
        setItems(r.data.notifications);
        if (r.data.notifications.some((n) => !n.read)) {
          await api.put('/notifications/read-all');
          refreshCounts();
        }
      })
      .catch((e) => setError(errMsg(e)));
  }, [refreshCounts]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <ErrorBox message={error} />
      {!items && !error && <Spinner />}
      {items?.length === 0 && <Empty icon={Bell} title="You're all caught up" text="Likes, comments, follows and requests will appear here." />}
      <div className="space-y-2">
        {items?.map((n) => {
          const m = meta[n.type];
          // like/comment notifications go to your own profile where your posts live
          const to = m.to({ ...n, user: me._id });
          return (
            <Link key={n._id} to={to} className={`card flex items-center gap-3 p-3.5 transition hover:bg-brand-50/60 ${n.read ? '' : 'ring-2 ring-brand-200'}`}>
              <div className="relative">
                <Avatar user={n.from} size={46} />
                <span className={`absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-white ${m.color}`}><m.Icon size={12} /></span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm"><span className="font-semibold">{n.from.fullName}</span> {m.text}</p>
                {n.text && <p className="truncate text-sm text-slate-500">“{n.text}”</p>}
                <p className="text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.read && <span className="size-2.5 rounded-full bg-brand-500" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, UserCheck, Clock, MessageCircle, Check } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import Avatar from './Avatar';

// A user with follow + connect actions. Works with users annotated by the API
// (isFollowing, connection = none | pending_sent | pending_received | connected).
export default function UserRow({ user, compact, onChange }) {
  const [u, setU] = useState(user);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (fn) => {
    setBusy(true);
    setErr('');
    try {
      const next = await fn();
      setU((prev) => ({ ...prev, ...next }));
      onChange?.({ ...u, ...next });
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const follow = () => run(async () => ({ isFollowing: (await api.post(`/users/${u._id}/follow`)).data.isFollowing }));
  const connect = () => run(async () => ({ connection: (await api.post(`/connections/${u._id}`)).data.connection }));
  const cancel = () => run(async () => ({ connection: (await api.delete(`/connections/${u._id}`)).data.connection }));
  const accept = () => run(async () => ({ connection: (await api.put(`/connections/${u._id}/accept`)).data.connection }));

  return (
    <div className={`flex items-center gap-3 ${compact ? '' : 'card p-4'}`}>
      <Link to={`/profile/${u._id}`}><Avatar user={u} size={compact ? 40 : 52} /></Link>
      <div className="min-w-0 flex-1">
        <Link to={`/profile/${u._id}`} className="block truncate font-medium hover:text-brand-600">{u.fullName}</Link>
        <p className="truncate text-sm text-slate-500">@{u.username}</p>
        {!compact && u.bio && <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{u.bio}</p>}
        {err && <p className="text-xs text-rose-600">{err}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
        <button disabled={busy} onClick={follow} className={u.isFollowing ? 'btn-soft' : 'btn-primary'}>
          {u.isFollowing ? <><UserCheck size={15} />{compact ? '' : 'Following'}</> : <><UserPlus size={15} />Follow</>}
        </button>
        {!compact && u.connection === 'none' && <button disabled={busy} onClick={connect} className="btn-soft">Connect</button>}
        {!compact && u.connection === 'pending_sent' && <button disabled={busy} onClick={cancel} className="btn-ghost" title="Cancel request"><Clock size={15} />Requested</button>}
        {!compact && u.connection === 'pending_received' && <button disabled={busy} onClick={accept} className="btn-soft"><Check size={15} />Accept</button>}
        {!compact && u.connection === 'connected' && <Link to={`/messages/${u._id}`} className="btn-soft"><MessageCircle size={15} />Message</Link>}
      </div>
    </div>
  );
}

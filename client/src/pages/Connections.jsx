import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Users } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import Avatar from '../components/Avatar';
import UserRow from '../components/UserRow';
import { Spinner, Empty, ErrorBox } from '../components/UI';

const tabs = [
  ['connections', 'Connections'],
  ['pending', 'Requests'],
  ['followers', 'Followers'],
  ['following', 'Following'],
];

function RequestRow({ user, kind, onDone }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const act = async (fn) => {
    setBusy(true);
    setErr('');
    try { await fn(); onDone(user._id); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <div className="card flex items-center gap-3 p-4">
      <Link to={`/profile/${user._id}`}><Avatar user={user} size={52} /></Link>
      <div className="min-w-0 flex-1">
        <Link to={`/profile/${user._id}`} className="block truncate font-medium hover:text-brand-600">{user.fullName}</Link>
        <p className="truncate text-sm text-slate-500">@{user.username}</p>
        {err && <p className="text-xs text-rose-600">{err}</p>}
      </div>
      {kind === 'incoming' ? (
        <div className="flex gap-1.5">
          <button disabled={busy} onClick={() => act(() => api.put(`/connections/${user._id}/accept`))} className="btn-primary"><Check size={15} />Accept</button>
          <button disabled={busy} onClick={() => act(() => api.put(`/connections/${user._id}/reject`))} className="btn-ghost"><X size={15} />Reject</button>
        </div>
      ) : (
        <button disabled={busy} onClick={() => act(() => api.delete(`/connections/${user._id}`))} className="btn-ghost">Cancel request</button>
      )}
    </div>
  );
}

export default function Connections() {
  const [tab, setTab] = useState('connections');
  const [net, setNet] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api.get('/connections').then((r) => setNet(r.data)).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(() => { load(); }, [load]);

  const drop = (key) => (id) => setNet((n) => ({ ...n, [key]: n[key].filter((u) => u._id !== id) }));

  const counts = net && { connections: net.connections.length, pending: net.pending.length, followers: net.followers.length, following: net.following.length };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Connections</h1>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {tabs.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`btn shrink-0 ${tab === key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-brand-50'}`}>
            {label}{counts && <span className={`rounded-full px-1.5 text-xs ${tab === key ? 'bg-white/25' : 'bg-slate-100'}`}>{counts[key]}</span>}
          </button>
        ))}
      </div>
      <ErrorBox message={error} onRetry={load} />
      {!net && !error && <Spinner />}
      {net && tab === 'pending' && (
        <div className="space-y-3">
          {net.pending.length === 0 && net.sent.length === 0 && <Empty icon={Users} title="No pending requests" text="New connection requests will show up here." />}
          {net.pending.length > 0 && <h2 className="text-sm font-medium text-slate-500">Received</h2>}
          {net.pending.map((u) => <RequestRow key={u._id} user={u} kind="incoming" onDone={drop('pending')} />)}
          {net.sent.length > 0 && <h2 className="pt-2 text-sm font-medium text-slate-500">Sent</h2>}
          {net.sent.map((u) => <RequestRow key={u._id} user={u} kind="sent" onDone={drop('sent')} />)}
        </div>
      )}
      {net && tab !== 'pending' && (
        <div className="space-y-3">
          {net[tab].length === 0 && (
            <Empty icon={Users} title={`No ${tab} yet`} text="Head to Discover to find people you know.">
              <Link to="/discover" className="btn-primary">Discover people</Link>
            </Empty>
          )}
          {net[tab].map((u) => <UserRow key={u._id} user={u} />)}
        </div>
      )}
    </div>
  );
}

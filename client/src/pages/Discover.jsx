import { useEffect, useState } from 'react';
import { Search, SearchX, Sparkles } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import UserRow from '../components/UserRow';
import { Spinner, Empty, ErrorBox } from '../components/UI';

export default function Discover() {
  const [q, setQ] = useState('');
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const term = q.trim();

  useEffect(() => {
    setUsers(null);
    setError('');
    const id = setTimeout(async () => {
      try {
        const { data } = term
          ? await api.get('/users/search', { params: { q: term } })
          : await api.get('/users/suggestions', { params: { limit: 12 } });
        setUsers(data.users);
      } catch (e) {
        setError(errMsg(e));
      }
    }, term ? 350 : 0);
    return () => clearTimeout(id);
  }, [term]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Discover</h1>
        <p className="text-slate-500">Find people by name or username.</p>
      </div>
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people…" className="input !rounded-full !py-3 !pl-11" />
      </div>
      {!term && <h2 className="flex items-center gap-2 font-semibold"><Sparkles size={18} className="text-brand-500" />Suggested for you</h2>}
      <ErrorBox message={error} />
      {users === null && !error && <Spinner />}
      {users?.length === 0 && (
        <Empty icon={SearchX} title={term ? `No one found for “${term}”` : 'No suggestions yet'} text={term ? 'Check the spelling or try a username.' : 'Once more people join, you will see them here.'} />
      )}
      <div className="space-y-3">{users?.map((u) => <UserRow key={u._id} user={u} />)}</div>
    </div>
  );
}

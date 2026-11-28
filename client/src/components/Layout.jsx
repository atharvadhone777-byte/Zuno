import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useClerk } from '@clerk/react';
import { House, Search, MessageCircle, Users, User, Bell, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../lib/api';
import Logo from './Logo';
import Avatar from './Avatar';
import UserRow from './UserRow';

const links = (counts) => [
  { to: '/', label: 'Feed', Icon: House, end: true },
  { to: '/discover', label: 'Discover', Icon: Search },
  { to: '/connections', label: 'Connections', Icon: Users },
  { to: '/messages', label: 'Messages', Icon: MessageCircle, badge: counts.messages },
  { to: '/notifications', label: 'Notifications', Icon: Bell, badge: counts.notifications },
  { to: '/profile', label: 'Profile', Icon: User },
];

const Badge = ({ n }) =>
  n > 0 ? (
    <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[11px] font-semibold leading-5 text-white">{n > 99 ? '99+' : n}</span>
  ) : null;

function Sidebar() {
  const { me, counts } = useApp();
  const { signOut } = useClerk();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200/70 bg-white/80 p-5 backdrop-blur lg:flex">
      <Link to="/" className="mb-8 px-2"><Logo /></Link>
      <nav className="flex flex-1 flex-col gap-1">
        {links(counts).map(({ to, label, Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
            <Icon size={20} />{label}<Badge n={badge} />
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
        <Avatar user={me} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{me.fullName}</p>
          <p className="truncate text-xs text-slate-500">@{me.username}</p>
        </div>
        <button onClick={() => signOut({ redirectUrl: '/login' })} className="btn-ghost !p-2" title="Log out" aria-label="Log out"><LogOut size={18} /></button>
      </div>
    </aside>
  );
}

function BottomNav() {
  const { counts } = useApp();
  const items = links(counts).filter((l) => l.to !== '/connections');
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {items.map(({ to, label, Icon, end, badge }) => (
        <NavLink key={to} to={to} end={end} aria-label={label}
          className={({ isActive }) => `relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] ${isActive ? 'text-brand-600' : 'text-slate-500'}`}>
          <Icon size={22} />{label}
          {badge > 0 && <span className="absolute right-1/4 top-1.5 size-2.5 rounded-full bg-rose-500" />}
        </NavLink>
      ))}
    </nav>
  );
}

function MobileHeader() {
  const { me } = useApp();
  const { signOut } = useClerk();
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-[#f6f5fb]/90 px-4 py-3 backdrop-blur lg:hidden">
      <Link to="/"><Logo size={30} /></Link>
      <div className="flex items-center gap-1">
        <Link to="/connections" className="btn-ghost !p-2" aria-label="Connections"><Users size={20} /></Link>
        <button onClick={() => signOut({ redirectUrl: '/login' })} className="btn-ghost !p-2" aria-label="Log out"><LogOut size={20} /></button>
        <Link to="/profile"><Avatar user={me} size={32} /></Link>
      </div>
    </header>
  );
}

function RightPanel() {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    api.get('/users/suggestions', { params: { limit: 5 } }).then((r) => setUsers(r.data.users)).catch(() => setUsers([]));
  }, []);
  return (
    <aside className="fixed inset-y-0 right-0 hidden w-80 overflow-y-auto p-5 xl:block">
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Suggested for you</h3>
          <Link to="/discover" className="text-sm text-brand-600 hover:underline">See all</Link>
        </div>
        {users === null && <p className="py-4 text-center text-sm text-slate-400">Loading…</p>}
        {users?.length === 0 && <p className="py-4 text-center text-sm text-slate-500">No suggestions right now. Invite your friends to join ZUNO!</p>}
        <div className="flex flex-col gap-4">
          {users?.map((u) => <UserRow key={u._id} user={u} compact />)}
        </div>
      </div>
      <p className="mt-4 px-2 text-xs text-slate-400">ZUNO · Connect. Share. Discover.</p>
    </aside>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const wide = pathname.startsWith('/messages');
  return (
    <div className="min-h-screen">
      <Sidebar />
      {!wide && <RightPanel />}
      <div className={`lg:pl-64 ${wide ? '' : 'xl:pr-80'}`}>
        <MobileHeader />
        <main className={`mx-auto px-4 pb-24 pt-2 lg:pb-8 lg:pt-6 ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}>
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

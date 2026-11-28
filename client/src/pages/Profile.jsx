import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, CalendarDays, Pencil, MessageCircle, UserPlus, UserCheck, Clock, Check, ImageOff, Grid3x3 } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { ik } from '../lib/upload';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import EditProfileModal from '../components/EditProfileModal';
import SlotImage from '../components/SlotImage';
import { Spinner, Empty, ErrorBox } from '../components/UI';

export default function Profile() {
  const { id } = useParams();
  const { me } = useApp();
  const userId = id || me._id;
  const own = userId === me._id;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState(null);
  const [tab, setTab] = useState('posts');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get(`/users/${userId}`);
      setProfile(data.user);
      const r = await api.get(`/posts/user/${data.user._id}`);
      setPosts(r.data.posts);
    } catch (e) {
      setError(errMsg(e));
    }
  }, [userId]);

  useEffect(() => { setProfile(null); setPosts(null); setTab('posts'); load(); }, [load]);

  const act = async (fn) => {
    setBusy(true);
    try { await fn(); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };
  const follow = () => act(async () => {
    const { data } = await api.post(`/users/${profile._id}/follow`);
    setProfile((p) => ({ ...p, isFollowing: data.isFollowing, followersCount: p.followersCount + (data.isFollowing ? 1 : -1) }));
  });
  const connect = (method, path, next) => act(async () => {
    await api[method](`/connections/${profile._id}${path}`);
    setProfile((p) => ({ ...p, connection: next, connectionsCount: p.connectionsCount + (next === 'connected' ? 1 : p.connection === 'connected' ? -1 : 0) }));
  });

  if (error && !profile) return <ErrorBox message={error} onRetry={load} />;
  if (!profile) return <Spinner />;

  // keep own header in sync after editing
  const p = own ? { ...profile, ...me } : profile;
  const photos = (posts || []).flatMap((x) => x.images.map((src) => ({ src, id: x._id })));

  return (
    <div className="space-y-5">
      <div className="card overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-brand-300 via-purple-300 to-fuchsia-300 sm:h-52">
          {p.coverPhoto ? <img src={ik(p.coverPhoto, 1200)} alt="" className="size-full object-cover" /> : <SlotImage base="default-cover" className="size-full !rounded-none opacity-60" />}
        </div>
        <div className="px-5 pb-5">
          <div className="-mt-12 flex items-end justify-between">
            <span className="rounded-full border-4 border-white bg-white"><Avatar user={p} size={96} /></span>
            <div className="flex flex-wrap justify-end gap-2 pb-1">
              {own ? (
                <button onClick={() => setEditing(true)} className="btn-soft"><Pencil size={15} />Edit profile</button>
              ) : (
                <>
                  <button disabled={busy} onClick={follow} className={profile.isFollowing ? 'btn-soft' : 'btn-primary'}>
                    {profile.isFollowing ? <><UserCheck size={15} />Following</> : <><UserPlus size={15} />Follow</>}
                  </button>
                  {profile.connection === 'none' && <button disabled={busy} onClick={() => connect('post', '', 'pending_sent')} className="btn-soft">Connect</button>}
                  {profile.connection === 'pending_sent' && <button disabled={busy} onClick={() => connect('delete', '', 'none')} className="btn-ghost"><Clock size={15} />Requested</button>}
                  {profile.connection === 'pending_received' && <button disabled={busy} onClick={() => connect('put', '/accept', 'connected')} className="btn-soft"><Check size={15} />Accept</button>}
                  {profile.connection === 'connected' && <Link to={`/messages/${profile._id}`} className="btn-soft"><MessageCircle size={15} />Message</Link>}
                </>
              )}
            </div>
          </div>
          <h1 className="mt-3 text-2xl font-bold">{p.fullName}</h1>
          <p className="text-slate-500">@{p.username}</p>
          {p.bio && <p className="mt-3 whitespace-pre-wrap text-[15px]">{p.bio}</p>}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            {p.location && <span className="flex items-center gap-1.5"><MapPin size={15} />{p.location}</span>}
            <span className="flex items-center gap-1.5"><CalendarDays size={15} />Joined {new Date(p.createdAt).toLocaleDateString([], { month: 'long', year: 'numeric' })}</span>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-slate-50 py-3 text-center">
            {[['Posts', profile.postsCount ?? posts?.length ?? 0], ['Followers', profile.followersCount], ['Following', profile.followingCount], ['Connections', profile.connectionsCount]].map(([label, n]) => (
              <div key={label}><p className="text-lg font-semibold">{n}</p><p className="text-xs text-slate-500">{label}</p></div>
            ))}
          </div>
        </div>
      </div>

      <ErrorBox message={error} />
      <div className="flex gap-2">
        {[['posts', 'Posts', Grid3x3], ['photos', 'Photos', ImageOff]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`btn ${tab === key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-brand-50'}`}>{label}</button>
        ))}
      </div>
      {!posts && <Spinner />}
      {posts && tab === 'posts' && (
        posts.length === 0
          ? <Empty icon={Grid3x3} title="No posts yet" text={own ? 'Share your first moment from the feed.' : `${p.fullName} hasn't posted yet.`} />
          : posts.map((x) => <PostCard key={x._id} post={x} onDelete={(pid) => setPosts((l) => l.filter((y) => y._id !== pid))} />)
      )}
      {posts && tab === 'photos' && (
        photos.length === 0
          ? <Empty icon={ImageOff} title="No photos yet" text="Photos from posts will show up here." />
          : <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-3xl">{photos.map((ph) => <a key={ph.src} href={ph.src} target="_blank" rel="noreferrer"><img src={ik(ph.src, 400)} alt="" loading="lazy" className="aspect-square w-full object-cover" /></a>)}</div>
      )}
      {editing && <EditProfileModal onClose={() => setEditing(false)} />}
    </div>
  );
}

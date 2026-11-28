import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Send, MessageCircle, Lock } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { uploadImage, ik } from '../lib/upload';
import { clock, timeAgo } from '../lib/time';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import { Spinner, ErrorBox } from '../components/UI';

function Chat({ id, onActivity }) {
  const { me, refreshCounts } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const bottom = useRef();
  const file = useRef();
  const count = data?.messages.length;

  const load = useCallback(async () => {
    try {
      const { data: d } = await api.get(`/messages/${id}`);
      setData(d);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [id]);

  // Simple polling keeps the chat fresh without websockets.
  useEffect(() => {
    setData(null);
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
    if (count !== undefined) { refreshCounts(); onActivity(); }
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (image = '') => {
    if (!text.trim() && !image) return;
    setBusy(true);
    setError('');
    try {
      const { data: r } = await api.post(`/messages/${id}`, { text, image });
      setData((d) => ({ ...d, messages: [...d.messages, r.message] }));
      setText('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const sendImage = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    try {
      const url = await uploadImage(f, 'messages');
      await send(url);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  if (!data) return error ? <div className="p-4"><ErrorBox message={error} onRetry={load} /></div> : <Spinner />;
  const { user, connected, messages } = data;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-slate-100 p-3.5">
        <Link to="/messages" className="btn-ghost !p-2 md:hidden" aria-label="Back"><ArrowLeft size={20} /></Link>
        <Link to={`/profile/${user._id}`} className="flex items-center gap-3">
          <Avatar user={user} size={40} />
          <div className="leading-tight"><p className="font-medium">{user.fullName}</p><p className="text-xs text-slate-500">@{user.username}</p></div>
        </Link>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50/60 p-4">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-slate-400">No messages yet. Say hi 👋</p>}
        {messages.map((m) => {
          const mine = m.from === me._id;
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[78%] rounded-3xl px-4 py-2 text-[15px] ${mine ? 'rounded-br-md bg-gradient-to-br from-brand-500 to-purple-500 text-white' : 'rounded-bl-md bg-white shadow-sm'}`}>
                {m.image && <a href={m.image} target="_blank" rel="noreferrer"><img src={ik(m.image, 500)} alt="" className="mb-1 max-h-64 rounded-2xl" /></a>}
                {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                <p className={`mt-0.5 text-right text-[10px] ${mine ? 'text-white/70' : 'text-slate-400'}`}>{clock(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      {error && <div className="px-3 pt-2"><ErrorBox message={error} /></div>}
      {connected ? (
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 p-3">
          <button type="button" disabled={busy} onClick={() => file.current.click()} className="btn-ghost !p-2.5 text-brand-600" aria-label="Send photo"><ImagePlus size={20} /></button>
          <input ref={file} type="file" accept="image/*" hidden onChange={sendImage} />
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Message…" className="input !rounded-full" />
          <button disabled={busy || !text.trim()} className="btn-primary !p-3" aria-label="Send"><Send size={17} /></button>
        </form>
      ) : (
        <div className="flex items-center justify-center gap-2 border-t border-slate-100 p-4 text-sm text-slate-500">
          <Lock size={15} />You can message people once you're connected.
          <Link to={`/profile/${user._id}`} className="font-medium text-brand-600">Open profile</Link>
        </div>
      )}
    </div>
  );
}

export default function Messages() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [convos, setConvos] = useState(null);
  const [friends, setFriends] = useState([]);
  const [error, setError] = useState('');

  const loadConvos = useCallback(() => {
    api.get('/messages').then((r) => { setConvos(r.data.conversations); setError(''); }).catch((e) => setError(errMsg(e)));
  }, []);

  useEffect(() => {
    loadConvos();
    const t = setInterval(loadConvos, 8000);
    api.get('/connections').then((r) => setFriends(r.data.connections)).catch(() => {});
    return () => clearInterval(t);
  }, [loadConvos]);

  const talking = new Set((convos || []).map((c) => c.user._id));
  const newChats = friends.filter((f) => !talking.has(f._id));

  return (
    <div className="card flex h-[calc(100dvh-9.5rem)] overflow-hidden lg:h-[calc(100dvh-3rem)]">
      <div className={`w-full shrink-0 flex-col border-r border-slate-100 md:flex md:w-80 ${id ? 'hidden' : 'flex'}`}>
        <h1 className="p-4 text-xl font-bold">Messages</h1>
        <div className="flex-1 overflow-y-auto px-2 pb-3">
          <ErrorBox message={error} onRetry={loadConvos} />
          {!convos && !error && <Spinner />}
          {convos?.map((c) => (
            <button key={c.user._id} onClick={() => navigate(`/messages/${c.user._id}`)}
              className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-slate-50 ${id === c.user._id ? 'bg-brand-50' : ''}`}>
              <Avatar user={c.user} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-medium">{c.user.fullName}</p>
                  <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(c.last.createdAt)}</span>
                </div>
                <p className={`truncate text-sm ${c.unread ? 'font-medium text-slate-800' : 'text-slate-500'}`}>
                  {c.last.from !== c.user._id && 'You: '}{c.last.text || '📷 Photo'}
                </p>
              </div>
              {c.unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-brand-500 px-1.5 text-[11px] font-semibold leading-5 text-white">{c.unread}</span>}
            </button>
          ))}
          {newChats.length > 0 && <p className="px-2.5 pb-1 pt-4 text-xs font-medium text-slate-400">Start a new chat</p>}
          {newChats.map((f) => (
            <button key={f._id} onClick={() => navigate(`/messages/${f._id}`)} className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left hover:bg-slate-50">
              <Avatar user={f} size={40} /><span className="truncate text-sm font-medium">{f.fullName}</span>
            </button>
          ))}
          {convos && convos.length === 0 && newChats.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              <p>You can chat with people you're connected with.</p>
              <Link to="/discover" className="btn-primary mt-4">Find people</Link>
            </div>
          )}
        </div>
      </div>
      <div className={`min-w-0 flex-1 ${id ? 'block' : 'hidden md:block'}`}>
        {id ? <Chat key={id} id={id} onActivity={loadConvos} /> : (
          <div className="grid h-full place-items-center text-center text-slate-400">
            <div><MessageCircle size={44} className="mx-auto mb-3 text-brand-300" /><p className="font-medium text-slate-600">Your messages</p><p className="text-sm">Pick a conversation to start chatting.</p></div>
          </div>
        )}
      </div>
    </div>
  );
}

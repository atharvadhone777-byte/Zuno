import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Trash2, Send, X } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { timeAgo } from '../lib/time';
import { ik } from '../lib/upload';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import { ErrorBox } from './UI';

function Gallery({ images }) {
  const [open, setOpen] = useState(null);
  if (!images?.length) return null;
  const cols = images.length === 1 ? 'grid-cols-1' : 'grid-cols-2';
  return (
    <>
      <div className={`mt-3 grid gap-1.5 overflow-hidden rounded-2xl ${cols}`}>
        {images.map((src, i) => (
          <button key={src} onClick={() => setOpen(src)}
            className={`overflow-hidden bg-slate-100 ${images.length === 3 && i === 0 ? 'col-span-2' : ''}`}>
            <img src={ik(src, 900)} alt="" loading="lazy" className={`w-full object-cover ${images.length === 1 ? 'max-h-[34rem]' : 'aspect-square'}`} />
          </button>
        ))}
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          <button className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white" aria-label="Close"><X /></button>
          <img src={open} alt="" className="max-h-full max-w-full rounded-xl object-contain" />
        </div>
      )}
    </>
  );
}

export default function PostCard({ post: initial, onDelete }) {
  const { me } = useApp();
  const [post, setPost] = useState(initial);
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [pop, setPop] = useState(0);

  const liked = post.likes.includes(me._id);
  const mine = post.user._id === me._id;

  const like = async () => {
    const before = post.likes;
    const optimistic = liked ? before.filter((id) => id !== me._id) : [...before, me._id];
    setPost((p) => ({ ...p, likes: optimistic }));
    if (!liked) setPop((n) => n + 1);
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setPost((p) => ({ ...p, likes: data.likes }));
    } catch (e) {
      setPost((p) => ({ ...p, likes: before }));
      setError(errMsg(e));
    }
  };

  const comment = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text });
      setPost((p) => ({ ...p, comments: data.comments }));
      setText('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const delComment = async (id) => {
    try {
      const { data } = await api.delete(`/posts/${post._id}/comments/${id}`);
      setPost((p) => ({ ...p, comments: data.comments }));
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const del = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <article className="card rise p-4">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${post.user._id}`}><Avatar user={post.user} size={44} /></Link>
        <div className="min-w-0 flex-1">
          <Link to={`/profile/${post.user._id}`} className="block truncate font-medium hover:text-brand-600">{post.user.fullName}</Link>
          <p className="truncate text-xs text-slate-500">@{post.user.username} · {timeAgo(post.createdAt)}</p>
        </div>
        {mine && <button onClick={del} className="btn-ghost !p-2 text-slate-400 hover:text-rose-600" aria-label="Delete post"><Trash2 size={18} /></button>}
      </div>
      {post.content && <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{post.content}</p>}
      <Gallery images={post.images} />
      <div className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-2">
        <button onClick={like} className={`btn-ghost ${liked ? '!text-rose-500' : ''}`} aria-pressed={liked}>
          <Heart key={pop} size={20} className={pop && liked ? 'pop' : ''} fill={liked ? 'currentColor' : 'none'} />{post.likes.length}
        </button>
        <button onClick={() => setShowComments((s) => !s)} className="btn-ghost">
          <MessageCircle size={20} />{post.comments.length}
        </button>
      </div>
      {error && <div className="mt-2"><ErrorBox message={error} /></div>}
      {showComments && (
        <div className="mt-2 space-y-3">
          {post.comments.length === 0 && <p className="py-2 text-center text-sm text-slate-400">No comments yet. Say something nice!</p>}
          {post.comments.map((c) => (
            <div key={c._id} className="flex gap-2.5">
              <Link to={`/profile/${c.user?._id}`}><Avatar user={c.user} size={32} /></Link>
              <div className="min-w-0 flex-1 rounded-2xl bg-slate-50 px-3.5 py-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{c.user?.fullName || 'Deleted user'}</span>{timeAgo(c.createdAt)}
                  {(c.user?._id === me._id || mine) && (
                    <button onClick={() => delComment(c._id)} className="ml-auto text-slate-400 hover:text-rose-600" aria-label="Delete comment"><Trash2 size={13} /></button>
                  )}
                </div>
                <p className="break-words text-sm">{c.text}</p>
              </div>
            </div>
          ))}
          <form onSubmit={comment} className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Write a comment…" className="input !rounded-full" />
            <button disabled={!text.trim() || sending} className="btn-primary !px-3.5" aria-label="Send comment"><Send size={16} /></button>
          </form>
        </div>
      )}
    </article>
  );
}

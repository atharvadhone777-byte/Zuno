import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Eye } from 'lucide-react';
import api from '../lib/api';
import { timeAgo } from '../lib/time';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';

const DURATION = 5000;

// groups: [{ user, stories: [...] }]
export default function StoryViewer({ groups, startGroup, onClose, onDeleted }) {
  const { me } = useApp();
  const [g, setG] = useState(startGroup);
  const [s, setS] = useState(0);
  const [progress, setProgress] = useState(0);
  const paused = useRef(false);

  const group = groups[g];
  const story = group?.stories[s];

  const next = useCallback(() => {
    setProgress(0);
    if (s < group.stories.length - 1) setS(s + 1);
    else if (g < groups.length - 1) { setG(g + 1); setS(0); }
    else onClose();
  }, [s, g, group, groups.length, onClose]);

  const prev = () => {
    setProgress(0);
    if (s > 0) setS(s - 1);
    else if (g > 0) { setG(g - 1); setS(0); }
  };

  // mark as viewed
  useEffect(() => {
    if (story && story.user._id !== me._id) api.post(`/stories/${story._id}/view`).catch(() => {});
  }, [story, me._id]);

  // progress timer
  useEffect(() => {
    if (!story) return;
    const id = setInterval(() => {
      if (paused.current) return;
      setProgress((p) => {
        if (p >= 100) return p;
        return p + (50 / DURATION) * 100;
      });
    }, 50);
    return () => clearInterval(id);
  }, [story]);

  useEffect(() => {
    if (progress >= 100) next();
  }, [progress, next]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  });

  const remove = async () => {
    if (!window.confirm('Delete this story?')) return;
    try {
      await api.delete(`/stories/${story._id}`);
      onDeleted(story._id);
      onClose();
    } catch { /* ignore */ }
  };

  if (!story) return null;
  const mine = story.user._id === me._id;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/90">
      <div className="relative h-full w-full max-w-md select-none overflow-hidden bg-black sm:h-[92vh] sm:rounded-3xl"
        onPointerDown={() => (paused.current = true)} onPointerUp={() => (paused.current = false)} onPointerLeave={() => (paused.current = false)}>
        <img src={story.image} alt="" className="absolute inset-0 size-full object-contain" />
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-3 pb-10">
          <div className="flex gap-1">
            {group.stories.map((st, i) => (
              <div key={st._id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                <div className="h-full bg-white" style={{ width: `${i < s ? 100 : i === s ? progress : 0}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2.5 text-white">
            <Link to={`/profile/${group.user._id}`} onClick={onClose}><Avatar user={group.user} size={36} /></Link>
            <div className="flex-1 leading-tight">
              <p className="text-sm font-medium">{group.user.fullName}</p>
              <p className="text-xs text-white/70">{timeAgo(story.createdAt)}</p>
            </div>
            {mine && <button onClick={remove} aria-label="Delete story" className="rounded-full p-2 hover:bg-white/15"><Trash2 size={18} /></button>}
            <button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/15"><X size={20} /></button>
          </div>
        </div>
        <button aria-label="Previous" onClick={prev} className="absolute inset-y-24 left-0 w-1/3" />
        <button aria-label="Next" onClick={next} className="absolute inset-y-24 right-0 w-2/3" />
        {(story.caption || mine) && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-12 text-white">
            {story.caption && <p className="text-center text-[15px]">{story.caption}</p>}
            {mine && <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-white/70"><Eye size={14} />{story.viewers.length} view{story.viewers.length === 1 ? '' : 's'}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

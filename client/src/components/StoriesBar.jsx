import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../lib/api';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import StoryCreator from './StoryCreator';
import StoryViewer from './StoryViewer';

export default function StoriesBar() {
  const { me } = useApp();
  const [stories, setStories] = useState([]);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState(null);

  const load = useCallback(() => api.get('/stories').then((r) => setStories(r.data.stories)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const st of stories) {
      if (!map.has(st.user._id)) map.set(st.user._id, { user: st.user, stories: [] });
      map.get(st.user._id).stories.push(st);
    }
    const all = [...map.values()];
    // your own first, then people with unseen stories, then seen
    const unseen = (g) => g.stories.some((x) => !x.viewers.includes(me._id) && g.user._id !== me._id);
    return all.sort((a, b) => (b.user._id === me._id) - (a.user._id === me._id) || unseen(b) - unseen(a));
  }, [stories, me._id]);

  const myGroupIndex = groups.findIndex((g) => g.user._id === me._id);

  return (
    <>
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
        <div className="flex w-[68px] shrink-0 flex-col items-center gap-1.5">
          <div className="relative">
            <button onClick={() => (myGroupIndex >= 0 ? setViewing(myGroupIndex) : setCreating(true))}
              className={`rounded-full p-[3px] ${myGroupIndex >= 0 ? 'bg-gradient-to-tr from-brand-500 to-fuchsia-500' : 'bg-slate-200'}`} aria-label="Your story">
              <span className="block rounded-full bg-white p-0.5"><Avatar user={me} size={56} /></span>
            </button>
            <button onClick={() => setCreating(true)} aria-label="Add story"
              className="absolute -bottom-0.5 -right-0.5 grid size-6 place-items-center rounded-full border-2 border-white bg-brand-500 text-white"><Plus size={14} /></button>
          </div>
          <span className="text-xs text-slate-600">Your story</span>
        </div>
        {groups.map((g, i) => g.user._id === me._id ? null : (
          <button key={g.user._id} onClick={() => setViewing(i)} className="flex w-[68px] shrink-0 flex-col items-center gap-1.5">
            <span className={`rounded-full p-[3px] ${g.stories.some((x) => !x.viewers.includes(me._id)) ? 'bg-gradient-to-tr from-brand-500 to-fuchsia-500' : 'bg-slate-300'}`}>
              <span className="block rounded-full bg-white p-0.5"><Avatar user={g.user} size={56} /></span>
            </span>
            <span className="w-full truncate text-xs text-slate-600">{g.user.fullName.split(' ')[0]}</span>
          </button>
        ))}
      </div>
      {creating && <StoryCreator onClose={() => setCreating(false)} onCreated={(st) => setStories((s) => [...s, st])} />}
      {viewing !== null && groups[viewing] && (
        <StoryViewer groups={groups} startGroup={viewing} onClose={() => { setViewing(null); load(); }}
          onDeleted={(id) => setStories((s) => s.filter((x) => x._id !== id))} />
      )}
    </>
  );
}

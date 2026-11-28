import { useRef, useState } from 'react';
import { ImagePlus, X, Send } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { uploadImage } from '../lib/upload';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import { ErrorBox } from './UI';

export default function PostComposer({ onCreated }) {
  const { me } = useApp();
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]); // { file, preview }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef();

  const pick = (e) => {
    const chosen = [...e.target.files].slice(0, 6 - files.length).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setFiles((f) => [...f, ...chosen]);
    e.target.value = '';
  };
  const remove = (i) => setFiles((f) => f.filter((_, idx) => idx !== i));

  const submit = async () => {
    if (!text.trim() && files.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const images = await Promise.all(files.map((f) => uploadImage(f.file, 'posts')));
      const { data } = await api.post('/posts', { content: text, images });
      onCreated(data.post);
      setText('');
      setFiles([]);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card p-4">
      <div className="flex gap-3">
        <Avatar user={me} size={44} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={2}
          placeholder={`What's on your mind, ${me.fullName.split(' ')[0]}?`}
          className="w-full resize-none bg-transparent pt-2 text-[15px] outline-none placeholder:text-slate-400" />
      </div>
      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {files.map((f, i) => (
            <div key={f.preview} className="relative">
              <img src={f.preview} alt="" className="size-20 rounded-2xl object-cover" />
              <button onClick={() => remove(i)} aria-label="Remove image" className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-slate-800 text-white"><X size={13} /></button>
            </div>
          ))}
        </div>
      )}
      {error && <div className="mt-3"><ErrorBox message={error} /></div>}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <button onClick={() => input.current.click()} disabled={files.length >= 6 || busy} className="btn-ghost text-brand-600">
          <ImagePlus size={18} />Photos {files.length > 0 && `(${files.length}/6)`}
        </button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={pick} />
        <button onClick={submit} disabled={busy || (!text.trim() && files.length === 0)} className="btn-primary">
          <Send size={16} />{busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </div>
  );
}

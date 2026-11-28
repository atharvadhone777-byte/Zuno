import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { uploadImage } from '../lib/upload';
import { Modal, ErrorBox } from './UI';

export default function StoryCreator({ onClose, onCreated }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const share = async () => {
    setBusy(true);
    setError('');
    try {
      const image = await uploadImage(file, 'stories');
      const { data } = await api.post('/stories', { image, caption });
      onCreated(data.story);
      onClose();
    } catch (e) {
      setError(errMsg(e));
      setBusy(false);
    }
  };

  return (
    <Modal title="Add to your story" onClose={onClose}>
      <label className="relative grid aspect-[9/14] max-h-[55vh] w-full cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed border-brand-300 bg-brand-50 text-brand-600">
        {preview ? <img src={preview} alt="" className="size-full object-cover" /> : (
          <span className="flex flex-col items-center gap-2 text-sm"><ImagePlus size={30} />Choose a photo</span>
        )}
        <input type="file" accept="image/*" hidden onChange={pick} />
      </label>
      <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={200} placeholder="Add a caption (optional)" className="input mt-3" />
      <p className="mt-2 text-xs text-slate-500">Stories disappear after 24 hours.</p>
      {error && <div className="mt-3"><ErrorBox message={error} /></div>}
      <button disabled={!file || busy} onClick={share} className="btn-primary mt-4 w-full">{busy ? 'Sharing…' : 'Share story'}</button>
    </Modal>
  );
}

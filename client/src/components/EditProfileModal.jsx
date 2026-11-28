import { useState } from 'react';
import { Camera } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { uploadImage, ik } from '../lib/upload';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import { Modal, ErrorBox } from './UI';

export default function EditProfileModal({ onClose, onSaved }) {
  const { me, setMe } = useApp();
  const [form, setForm] = useState({ fullName: me.fullName, username: me.username, bio: me.bio, location: me.location });
  const [avatar, setAvatar] = useState({ file: null, preview: me.profilePicture });
  const [cover, setCover] = useState({ file: null, preview: me.coverPhoto });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const choose = (setter) => (e) => {
    const file = e.target.files[0];
    if (file) setter({ file, preview: URL.createObjectURL(file) });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form };
      if (avatar.file) body.profilePicture = await uploadImage(avatar.file, 'avatars');
      if (cover.file) body.coverPhoto = await uploadImage(cover.file, 'covers');
      const { data } = await api.put('/users/me', body);
      setMe(data.user);
      onSaved?.(data.user);
      onClose();
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <label className="relative block h-32 cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-brand-200 to-fuchsia-200">
          {cover.preview && <img src={cover.file ? cover.preview : ik(cover.preview, 800)} alt="" className="size-full object-cover" />}
          <span className="absolute inset-0 grid place-items-center bg-black/25 text-sm font-medium text-white"><span className="flex items-center gap-1.5"><Camera size={16} />Change cover</span></span>
          <input type="file" accept="image/*" hidden onChange={choose(setCover)} />
        </label>
        <label className="relative -mt-12 ml-4 block w-fit cursor-pointer">
          <span className="block rounded-full border-4 border-white">
            {avatar.file ? <img src={avatar.preview} alt="" className="size-20 rounded-full object-cover" /> : <Avatar user={me} size={80} />}
          </span>
          <span className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-full bg-brand-500 text-white"><Camera size={14} /></span>
          <input type="file" accept="image/*" hidden onChange={choose(setAvatar)} />
        </label>
        <div><label className="mb-1 block text-sm font-medium">Name</label><input className="input" value={form.fullName} onChange={set('fullName')} maxLength={60} required /></div>
        <div><label className="mb-1 block text-sm font-medium">Username</label><input className="input" value={form.username} onChange={set('username')} maxLength={30} required /></div>
        <div><label className="mb-1 block text-sm font-medium">Bio</label><textarea className="input resize-none" rows={3} value={form.bio} onChange={set('bio')} maxLength={200} /></div>
        <div><label className="mb-1 block text-sm font-medium">Location</label><input className="input" value={form.location} onChange={set('location')} maxLength={60} /></div>
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}

import axios from 'axios';
import api from './api';

// Uploads one image to ImageKit using a signature from our backend. Returns the image URL.
export async function uploadImage(file, folder = 'zuno') {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Each image must be under 10 MB.');
  const { data: auth } = await api.get('/upload/auth');
  const form = new FormData();
  form.append('file', file);
  form.append('fileName', file.name);
  form.append('publicKey', auth.publicKey);
  form.append('signature', auth.signature);
  form.append('expire', auth.expire);
  form.append('token', auth.token);
  form.append('folder', `/${folder}`);
  form.append('useUniqueFileName', 'true');
  const { data } = await axios.post('https://upload.imagekit.io/api/v1/files/upload', form);
  return data.url;
}

// Resize on the fly with ImageKit transformations (no-op for other URLs).
export const ik = (url, width) =>
  url && url.includes('ik.imagekit.io') && !url.includes('?') ? `${url}?tr=w-${width},q-80` : url;

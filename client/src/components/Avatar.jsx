import { useState } from 'react';
import { ik } from '../lib/upload';

const colors = ['from-indigo-500 to-purple-500', 'from-fuchsia-500 to-pink-500', 'from-sky-500 to-indigo-500', 'from-violet-500 to-fuchsia-500', 'from-emerald-500 to-sky-500'];

export default function Avatar({ user, size = 40, className = '' }) {
  const [broken, setBroken] = useState(false);
  const name = user?.fullName || '?';
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (user?.profilePicture && !broken)
    return (
      <img src={ik(user.profilePicture, Math.max(size * 2, 100))} alt={name} style={style} onError={() => setBroken(true)}
        className={`shrink-0 rounded-full object-cover ${className}`} />
    );
  const color = colors[(name.charCodeAt(0) || 0) % colors.length];
  return (
    <div style={style} className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-semibold text-white ${color} ${className}`}>
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
}

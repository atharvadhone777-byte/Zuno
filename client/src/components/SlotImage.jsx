import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

const EXTS = ['jpg', 'png', 'jpeg', 'webp'];

// Shows /images/<base>.<ext> from client/public/images. Until you add the file, a dashed
// placeholder explains which file name to use.
export default function SlotImage({ base, className = '', alt = '', round }) {
  const [i, setI] = useState(0);
  if (i >= EXTS.length)
    return (
      <div title={`Add public/images/${base}.jpg`} className={`grid place-items-center border-2 border-dashed border-brand-300 bg-brand-50/70 text-brand-500 ${round ? 'rounded-full' : 'rounded-3xl'} ${className}`}>
        <div className="flex flex-col items-center gap-1 px-2 text-center">
          <ImagePlus size={round ? 16 : 24} />
          {!round && <span className="text-[11px] leading-tight">Add your photo<br />images/{base}.jpg</span>}
        </div>
      </div>
    );
  return <img src={`/images/${base}.${EXTS[i]}`} alt={alt} onError={() => setI(i + 1)} className={`object-cover ${round ? 'rounded-full' : 'rounded-3xl'} ${className}`} />;
}

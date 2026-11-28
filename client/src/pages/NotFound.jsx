import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f5fb] p-6 text-center">
      <div>
        <div className="mb-6 flex justify-center"><Logo size={44} /></div>
        <p className="bg-gradient-to-r from-brand-500 to-fuchsia-500 bg-clip-text text-8xl font-bold text-transparent">404</p>
        <h1 className="mt-2 text-2xl font-semibold">This page wandered off</h1>
        <p className="mt-2 text-slate-500">The link may be broken or the page may have been removed.</p>
        <Link to="/" className="btn-primary mt-6">Back to ZUNO</Link>
      </div>
    </div>
  );
}

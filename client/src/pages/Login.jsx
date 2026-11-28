import { Navigate } from 'react-router-dom';
import { SignIn, SignUp, useAuth } from '@clerk/react';
import Logo from '../components/Logo';
import SlotImage from '../components/SlotImage';
import { Spinner } from '../components/UI';

export default function Login({ mode = 'sign-in' }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <Spinner full />;
  if (isSignedIn) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-white bg-cover bg-center" style={{ backgroundImage: "url('/images/bg.png')" }}>
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-2">
        <section>
          <Logo size={44} />
          <h1 className="mt-8 max-w-md text-5xl font-bold leading-[1.05] tracking-tight text-brand-900 sm:text-6xl">Connect. Share. Discover.</h1>
          <p className="mt-4 max-w-md text-lg text-slate-600">Post moments, follow your people, drop a story and chat with friends - all in one place.</p>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((n) => (
                <SlotImage key={n} base={`friends/friend${n}`} round alt={`Friend ${n}`} className="size-12 border-2 border-white" />
              ))}
            </div>
            <p className="text-sm text-slate-600">Your friends are already here.</p>
          </div>

          <div className="mt-8 hidden h-72 max-w-md grid-cols-2 grid-rows-2 gap-3 sm:grid">
            <SlotImage base="hero/hero1" alt="" className="row-span-2 size-full" />
            <SlotImage base="hero/hero2" alt="" className="size-full" />
            <SlotImage base="hero/hero3" alt="" className="size-full" />
          </div>
        </section>

        <section className="flex justify-center">
          {mode === 'sign-in' ? (
            <SignIn routing="path" path="/login" signUpUrl="/signup" fallbackRedirectUrl="/" />
          ) : (
            <SignUp routing="path" path="/signup" signInUrl="/login" fallbackRedirectUrl="/" />
          )}
        </section>
      </div>
    </div>
  );
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import App from './App';
import './index.css';

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {key ? (
      <ClerkProvider publishableKey={key} afterSignOutUrl="/login">
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    ) : (
      <div style={{ padding: 32, fontFamily: 'sans-serif' }}>
        <h2>Missing Clerk key</h2>
        <p>Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> to <code>client/.env</code> and restart <code>npm run dev</code>.</p>
      </div>
    )}
  </StrictMode>
);

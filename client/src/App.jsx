import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { setTokenGetter } from './lib/api';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import { Spinner } from './components/UI';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Discover from './pages/Discover';
import Connections from './pages/Connections';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Blocks the app until the user is signed in with Clerk, then loads their ZUNO profile.
function Protected() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <Spinner full />;
  if (!isSignedIn) return <Navigate to="/login" replace />;
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  );
}

export default function App() {
  const { getToken } = useAuth();
  // Set during render so child effects (which run first) already have the token getter.
  setTokenGetter(() => getToken());

  return (
    <Routes>
      <Route path="/login/*" element={<Login mode="sign-in" />} />
      <Route path="/signup/*" element={<Login mode="sign-up" />} />
      <Route element={<Protected />}>
        <Route index element={<Feed />} />
        <Route path="discover" element={<Discover />} />
        <Route path="connections" element={<Connections />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/:id" element={<Messages />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="profile/:id" element={<Profile />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

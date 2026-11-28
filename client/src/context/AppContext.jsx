import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { errMsg } from '../lib/api';
import { Spinner } from '../components/UI';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  const [counts, setCounts] = useState({ notifications: 0, messages: 0 });

  const loadMe = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/users/me');
      setMe(data.user);
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);

  const refreshCounts = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications/unread-count');
      setCounts(data);
    } catch {
      /* polling errors are not worth showing */
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  // Simple polling keeps the unread badges fresh.
  useEffect(() => {
    if (!me) return;
    refreshCounts();
    const id = setInterval(refreshCounts, 15000);
    return () => clearInterval(id);
  }, [me, refreshCounts]);

  if (error)
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div className="card max-w-sm p-8">
          <h2 className="text-lg font-semibold">We couldn't reach ZUNO's server</h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <button className="btn-primary mt-5" onClick={loadMe}>Try again</button>
        </div>
      </div>
    );
  if (!me) return <Spinner full />;

  return (
    <AppContext.Provider value={{ me, setMe, counts, refreshCounts }}>{children}</AppContext.Provider>
  );
}

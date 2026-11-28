import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import StoriesBar from '../components/StoriesBar';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import { Spinner, Empty, ErrorBox } from '../components/UI';

export default function Feed() {
  const [tab, setTab] = useState('all');
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (p, t, replace) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts/feed', { params: { page: p, tab: t } });
      setPosts((prev) => (replace ? data.posts : [...prev, ...data.posts]));
      setHasMore(data.hasMore);
      setPage(p);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1, tab, true); }, [tab, load]);

  return (
    <div className="space-y-5">
      <StoriesBar />
      <PostComposer onCreated={(p) => setPosts((prev) => [p, ...prev])} />
      <div className="flex gap-2">
        {[['all', 'For you'], ['following', 'Following']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`btn ${tab === key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-brand-50'}`}>{label}</button>
        ))}
      </div>
      <ErrorBox message={error} onRetry={() => load(1, tab, true)} />
      {posts.map((p) => <PostCard key={p._id} post={p} onDelete={(id) => setPosts((prev) => prev.filter((x) => x._id !== id))} />)}
      {loading && <Spinner />}
      {!loading && !error && posts.length === 0 && (
        <Empty icon={Newspaper} title={tab === 'following' ? 'Nothing from people you follow yet' : 'No posts yet'}
          text={tab === 'following' ? 'Follow a few people to fill this feed.' : 'Be the first to share something!'}>
          <Link to="/discover" className="btn-primary">Find people</Link>
        </Empty>
      )}
      {!loading && hasMore && <button onClick={() => load(page + 1, tab, false)} className="btn-soft mx-auto flex">Load more</button>}
    </div>
  );
}

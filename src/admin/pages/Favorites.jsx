import { useEffect, useState } from 'react';
import { Heart, Flame, Star, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchFavoritesStats } from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { FALLBACK_COVER } from '../components/CoverUpload';

export default function Favorites() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const d = await fetchFavoritesStats();
        if (mounted) setData(d);
      } catch {
        if (mounted) toast.error('Failed to load favorites.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loading label="Loading favorites..." full />;
  if (!data) return <Loading label="No data yet." full />;

  const favorites = data.favorites || [];
  const trending = data.trendingSongs || [];
  const totalCount = favorites.reduce((s, f) => s + (Number(f.count) || 0), 0);
  const top = favorites.slice(0, 5);

  return (
    <div className="admin-fade">
      <PageHeader title="Favorites Management" subtitle="Most favorited songs and trending tracks" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Heart} label="Total Favorites" value={totalCount} color="from-pink-500 to-rose-400" />
        <StatCard icon={Star} label="Favorited Songs" value={favorites.length} color="from-amber-500 to-orange-400" />
        <StatCard icon={Flame} label="Trending Songs" value={trending.length} color="from-red-500 to-orange-400" />
        <StatCard
          icon={TrendingUp}
          label="Top Song"
          value={top[0]?.title ? '' : '—'}
          sub={top[0]?.title}
          color="from-emerald-500 to-green-400"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="admin-card xl:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Most Favorited Songs</h2>
          {favorites.length === 0 ? (
            <p className="py-8 text-center text-sm text-admin-muted">
              No favorites recorded yet. Visitors can favorite songs from the home page.
            </p>
          ) : (
            <div className="admin-scrollbar overflow-x-auto">
              <table className="admin-table min-w-[520px]">
                <thead>
                  <tr>
                    <th className="w-12">#</th>
                    <th>Song</th>
                    <th>Artist</th>
                    <th className="text-right">Favorite Count</th>
                  </tr>
                </thead>
                <tbody>
                  {favorites.map((f, i) => (
                    <tr key={f.songId || i}>
                      <td className="text-admin-muted">{i + 1}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <img
                            src={f.cover || FALLBACK_COVER}
                            alt={f.title}
                            className="h-9 w-9 rounded-md object-cover"
                            onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
                          />
                          <span className="font-medium text-admin-text">{f.title || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="text-admin-muted">{f.artist || '—'}</td>
                      <td className="text-right">
                        <span className="admin-badge bg-pink-500/15 text-pink-400">
                          <Heart size={11} className="mr-1" /> {Number(f.count) || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-card">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-admin-text">
            <Flame size={18} className="text-admin-accent" /> Trending Songs
          </h2>
          {trending.length === 0 ? (
            <p className="py-8 text-center text-sm text-admin-muted">
              No trending songs marked yet. Toggle "Trending" when adding or editing a song.
            </p>
          ) : (
            <div className="space-y-3">
              {trending.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-lg border border-admin-border bg-admin-panel2 p-2.5">
                  <img
                    src={s.cover || FALLBACK_COVER}
                    alt={s.title}
                    className="h-10 w-10 rounded-md object-cover"
                    onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-admin-text">{s.title}</p>
                    <p className="truncate text-xs text-admin-muted">{s.artist}</p>
                  </div>
                  <span className="text-xs text-admin-muted">{s.playCount || 0} plays</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
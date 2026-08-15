import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Music2,
  Users,
  Tags,
  Heart,
  Clock,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import { fetchAnalytics, fetchSongs } from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { FALLBACK_COVER } from '../components/CoverUpload';

const COLORS = ['#ff2d2d', '#ff8a3d', '#ff5d4d', '#e8556d', '#f59e0b', '#22c55e', '#60a5fa'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [s, r] = await Promise.all([fetchAnalytics(), fetchSongs({ sort: 'newest', limit: 5 })]);
        if (!mounted) return;
        setStats(s);
        setRecent(r.songs || []);
      } catch {
        if (mounted) toast.error('Failed to load dashboard data.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loading label="Loading dashboard..." full />;
  if (!stats) return <Loading label="No data yet." full />;

  const t = stats.totals || {};

  return (
    <div className="admin-fade">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your music library"
        actions={
          <Link to="/admin/songs/add" className="admin-btn-primary">
            <PlusCircle size={16} /> Add Song
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Music2} label="Total Songs" value={t.songs ?? 0} />
        <StatCard icon={Users} label="Total Artists" value={t.artists ?? 0} color="from-blue-500 to-cyan-400" />
        <StatCard icon={Tags} label="Total Categories" value={t.categories ?? 0} color="from-violet-500 to-fuchsia-400" />
        <StatCard icon={Heart} label="Total Favorites" value={t.favorites ?? 0} color="from-pink-500 to-rose-400" />
        <StatCard icon={Clock} label="Total Plays" value={t.plays ?? 0} sub={`${t.songs ?? 0} songs in library`} color="from-emerald-500 to-green-400" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="admin-card xl:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Songs by Artist</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.songsByArtist || []} margin={{ left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232a3b" />
                <XAxis dataKey="name" tick={{ fill: '#9aa3b5', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9aa3b5', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#131722', border: '1px solid #232a3b', borderRadius: 8 }}
                  labelStyle={{ color: '#e8ebf3' }}
                />
                <Bar dataKey="plays" radius={[6, 6, 0, 0]} name="Plays">
                  {(stats.songsByArtist || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Songs by Category</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.songsByCategory || []} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#9aa3b5', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#131722', border: '1px solid #232a3b', borderRadius: 8 }}
                  labelStyle={{ color: '#e8ebf3' }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#ff8a3d" name="Songs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="admin-card mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-admin-text">Recently Added Songs</h2>
          <Link to="/admin/songs" className="flex items-center gap-1 text-sm text-admin-accent hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {recent.map((song) => (
            <Link
              key={song.id}
              to={`/admin/songs/edit/${song.id}`}
              className="group rounded-lg border border-admin-border bg-admin-panel2 p-3 transition hover:border-admin-accent/50"
            >
              <img
                src={song.cover || FALLBACK_COVER}
                alt={song.title}
                className="h-20 w-full rounded-md object-cover"
                onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
              />
              <p className="mt-2 truncate text-sm font-semibold text-admin-text">{song.title}</p>
              <p className="truncate text-xs text-admin-muted">{song.artist}</p>
            </Link>
          ))}
          {recent.length === 0 && <p className="text-sm text-admin-muted">No songs added yet.</p>}
        </div>
      </div>
    </div>
  );
}
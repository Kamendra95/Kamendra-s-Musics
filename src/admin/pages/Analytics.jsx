import { useEffect, useState } from 'react';
import {
  Music2,
  PlayCircle,
  Users,
  Tags,
  Heart,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import toast from 'react-hot-toast';
import { fetchAnalytics } from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { FALLBACK_COVER } from '../components/CoverUpload';

const COLORS = ['#ff2d2d', '#ff8a3d', '#ff5d4d', '#e8556d', '#f59e0b', '#22c55e', '#60a5fa', '#a855f7', '#14b8a6', '#f43f5e'];

const tooltipStyle = {
  background: '#131722',
  border: '1px solid #232a3b',
  borderRadius: 8,
};
const axisTick = { fill: '#9aa3b5', fontSize: 12 };

function ChartCard({ title, children }) {
  return (
    <div className="admin-card">
      <h2 className="mb-4 text-lg font-bold text-admin-text">{title}</h2>
      <div className="h-72">{children}</div>
    </div>
  );
}

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const s = await fetchAnalytics();
        if (mounted) setStats(s);
      } catch {
        if (mounted) toast.error('Failed to load analytics.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loading label="Loading analytics..." full />;
  if (!stats) return <Loading label="No data yet." full />;

  const t = stats.totals || {};

  return (
    <div className="admin-fade">
      <PageHeader title="Analytics" subtitle="Detailed insights about your music library" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Music2} label="Total Songs" value={t.songs ?? 0} />
        <StatCard icon={PlayCircle} label="Total Plays" value={t.plays ?? 0} color="from-emerald-500 to-green-400" />
        <StatCard icon={Users} label="Top Artists" value={stats.topArtists?.length ?? 0} color="from-blue-500 to-cyan-400" />
        <StatCard icon={Tags} label="Top Categories" value={stats.topCategories?.length ?? 0} color="from-violet-500 to-fuchsia-400" />
        <StatCard icon={Heart} label="Favorites" value={t.favorites ?? 0} color="from-pink-500 to-rose-400" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard title="Most Played Songs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={(stats.mostPlayed || []).slice(0, 10)} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232a3b" />
              <XAxis dataKey="title" tick={axisTick} interval={0} angle={-25} textAnchor="end" height={70} />
              <YAxis tick={axisTick} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#e8ebf3' }} />
              <Bar dataKey="plays" radius={[6, 6, 0, 0]} fill="#ff2d2d" name="Plays" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Artists by Plays">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.topArtists || []} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232a3b" />
              <XAxis dataKey="name" tick={axisTick} />
              <YAxis tick={axisTick} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#e8ebf3' }} />
              <Bar dataKey="plays" radius={[6, 6, 0, 0]} name="Plays">
                {(stats.topArtists || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Songs by Category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.songsByCategory || []}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {(stats.songsByCategory || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ color: '#9aa3b5' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Recent Plays Timeline">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.playTimeline || []} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232a3b" />
              <XAxis dataKey="date" tick={axisTick} />
              <YAxis tick={axisTick} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#e8ebf3' }} />
              <Line type="monotone" dataKey="plays" stroke="#ff8a3d" strokeWidth={2} dot={{ r: 3, fill: '#ff8a3d' }} name="Plays" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Languages Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={stats.languages || []} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {(stats.languages || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ color: '#9aa3b5' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Categories by Plays">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.topCategories || []} margin={{ left: -10 }} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={90} tick={axisTick} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#e8ebf3' }} />
              <Bar dataKey="plays" radius={[0, 6, 6, 0]} fill="#22c55e" name="Plays" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="admin-card mt-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-admin-text">
          <Activity size={18} className="text-admin-accent" /> Top Songs by Plays
        </h2>
        <div className="admin-scrollbar overflow-x-auto">
          <table className="admin-table min-w-[560px]">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Song</th>
                <th>Artist</th>
                <th>Category</th>
                <th className="text-right">Plays</th>
              </tr>
            </thead>
            <tbody>
              {(stats.mostPlayed || []).slice(0, 15).map((s, i) => (
                <tr key={s.id || i}>
                  <td className="text-admin-muted">{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={s.cover || FALLBACK_COVER}
                        alt={s.title}
                        className="h-9 w-9 rounded-md object-cover"
                        onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
                      />
                      <span className="font-medium text-admin-text">{s.title}</span>
                    </div>
                  </td>
                  <td className="text-admin-muted">{s.artist}</td>
                  <td className="text-admin-muted">{s.category}</td>
                  <td className="text-right font-semibold text-admin-text">{s.plays ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
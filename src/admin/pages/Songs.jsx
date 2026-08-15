import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  Music2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchSongs, deleteSong } from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import ConfirmModal from '../components/ConfirmModal';
import { FALLBACK_COVER } from '../components/CoverUpload';
import { formatDuration } from '../components/AudioUpload';

const PER_PAGE = 10;

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title A-Z' },
  { value: 'artist', label: 'Artist A-Z' },
  { value: 'plays', label: 'Most Played' },
  { value: 'duration', label: 'Longest' },
];

function formatDate(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
}

export default function Songs() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewSong, setViewSong] = useState(null);
  const searchTimer = useRef(null);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(searchTimer.current);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debounced, sort]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSongs({ page, limit: PER_PAGE, sort, search: debounced });
      setRows(data.songs);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load songs.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, debounced]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteSong(deleteTarget.id);
      toast.success(`"${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
      if (rows.length === 1 && page > 1) setPage((p) => p - 1);
      else load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const total = pagination.total ?? 0;
  const pages = pagination.pages ?? 1;

  return (
    <div className="admin-fade">
      <PageHeader
        title="Songs"
        subtitle={`${total} songs in your library`}
        actions={
          <Link to="/admin/songs/add" className="admin-btn-primary">
            <PlusCircle size={16} /> Add Song
          </Link>
        }
      />

      <div className="admin-card">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-admin-muted/60" />
            <input
              className="admin-input pl-9"
              placeholder="Search songs, artists, albums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-admin-muted">Sort:</span>
            <select className="admin-input w-auto py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-scrollbar overflow-x-auto">
          <table className="admin-table min-w-[760px]">
            <thead>
              <tr>
                <th className="w-12">Cover</th>
                <th>Song Name</th>
                <th>Artist</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Upload Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-admin-muted">
                    Loading songs...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-admin-muted">
                    No songs found. Try a different search.
                  </td>
                </tr>
              ) : (
                rows.map((song) => (
                  <tr key={song.id}>
                    <td>
                      <img
                        src={song.cover || FALLBACK_COVER}
                        alt={song.title}
                        className="h-11 w-11 rounded-md object-cover"
                        onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
                      />
                    </td>
                    <td>
                      <p className="font-semibold text-admin-text">{song.title}</p>
                      {song.featured && <span className="admin-badge mt-1 bg-amber-500/15 text-amber-400">Featured</span>}
                    </td>
                    <td className="text-admin-muted">{song.artist}</td>
                    <td>
                      <span className="admin-badge bg-admin-accent/15 text-admin-accent">{song.category || 'General'}</span>
                    </td>
                    <td className="text-admin-muted">
                      {formatDuration(song.duration) || song.durationLabel || '—'}
                    </td>
                    <td className="text-admin-muted">{formatDate(song.createdAt)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="admin-btn-ghost p-2" title="View" onClick={() => setViewSong(song)}>
                          <Eye size={16} />
                        </button>
                        <Link to={`/admin/songs/edit/${song.id}`} className="admin-btn-ghost p-2" title="Edit">
                          <Pencil size={16} />
                        </Link>
                        <button
                          className="admin-btn-ghost p-2 text-red-400 hover:!text-red-400"
                          title="Delete"
                          onClick={() => setDeleteTarget(song)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-xs text-admin-muted">
            Showing page {page} of {pages} · {total} songs total
          </p>
          <div className="flex items-center gap-2">
            <button
              className="admin-btn-secondary px-3 py-1.5"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="px-2 text-sm text-admin-muted">
              {page} / {pages}
            </span>
            <button
              className="admin-btn-secondary px-3 py-1.5"
              disabled={page >= pages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Song"
        message={`Are you sure you want to delete this song?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {viewSong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setViewSong(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-admin-border bg-admin-panel p-6 shadow-2xl admin-fade"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <h3 className="text-lg font-bold text-admin-text">Song Details</h3>
              <button className="text-admin-muted hover:text-admin-text" onClick={() => setViewSong(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="flex gap-4">
              <img
                src={viewSong.cover || FALLBACK_COVER}
                alt={viewSong.title}
                className="h-28 w-28 rounded-xl object-cover"
                onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
              />
              <div className="flex-1 space-y-1 text-sm">
                <p className="text-lg font-bold text-admin-text">{viewSong.title}</p>
                <p className="text-admin-muted">{viewSong.artist}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {viewSong.category && (
                    <span className="admin-badge bg-admin-accent/15 text-admin-accent">{viewSong.category}</span>
                  )}
                  {viewSong.language && (
                    <span className="admin-badge bg-blue-500/15 text-blue-400">{viewSong.language}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-admin-panel2 p-3">
                <p className="flex items-center gap-1.5 text-xs text-admin-muted"><Clock size={13} /> Duration</p>
                <p className="mt-0.5 font-semibold text-admin-text">
                  {formatDuration(viewSong.duration) || viewSong.durationLabel || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-admin-panel2 p-3">
                <p className="flex items-center gap-1.5 text-xs text-admin-muted"><Music2 size={13} /> Plays</p>
                <p className="mt-0.5 font-semibold text-admin-text">{viewSong.playCount || 0}</p>
              </div>
              {viewSong.album && (
                <div className="rounded-lg bg-admin-panel2 p-3">
                  <p className="text-xs text-admin-muted">Album</p>
                  <p className="mt-0.5 font-semibold text-admin-text">{viewSong.album}</p>
                </div>
              )}
              {viewSong.releaseYear && (
                <div className="rounded-lg bg-admin-panel2 p-3">
                  <p className="text-xs text-admin-muted">Year</p>
                  <p className="mt-0.5 font-semibold text-admin-text">{viewSong.releaseYear}</p>
                </div>
              )}
            </div>
            {viewSong.description && (
              <p className="mt-4 text-sm leading-relaxed text-admin-muted">{viewSong.description}</p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Link to={`/admin/songs/edit/${viewSong.id}`} className="admin-btn-secondary" onClick={() => setViewSong(null)}>
                <Pencil size={15} /> Edit
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
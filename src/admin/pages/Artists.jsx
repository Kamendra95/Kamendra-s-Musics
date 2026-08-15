import { useEffect, useState } from 'react';
import { PlusCircle, Pencil, Trash2, X, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchArtists,
  createArtist,
  updateArtist,
  deleteArtist,
  fetchCategories,
} from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import ConfirmModal from '../components/ConfirmModal';
import CoverUpload, { FALLBACK_COVER } from '../components/CoverUpload';

const emptyForm = { name: '', bio: '', category: 'General' };

export default function Artists() {
  const [artists, setArtists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { mode: 'add'|'edit', artist? }
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      const [a, c] = await Promise.all([fetchArtists(), fetchCategories()]);
      setArtists(a);
      setCategories(c);
    } catch {
      toast.error('Failed to load artists.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm(emptyForm);
    setImage('');
    setModal({ mode: 'add' });
  };

  const openEdit = (artist) => {
    setForm({ name: artist.name, bio: artist.bio || '', category: artist.category || 'General' });
    setImage(artist.image || '');
    setModal({ mode: 'edit', artist });
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error('Artist name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), image };
      if (modal.mode === 'add') {
        const res = await createArtist(payload);
        toast.success(res.message || 'Artist added.');
      } else {
        const res = await updateArtist(modal.artist.id, payload);
        toast.success(res.message || 'Artist updated.');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteArtist(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading artists..." full />;

  return (
    <div className="admin-fade">
      <PageHeader
        title="Artists"
        subtitle={`${artists.length} artists in your library`}
        actions={
          <button className="admin-btn-primary" onClick={openAdd}>
            <PlusCircle size={16} /> Add Artist
          </button>
        }
      />

      {artists.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 py-16 text-center">
          <Users size={40} className="text-admin-muted/50" />
          <p className="text-admin-muted">No artists yet. Add your first artist.</p>
          <button className="admin-btn-primary" onClick={openAdd}>
            <PlusCircle size={16} /> Add Artist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {artists.map((artist) => (
            <div key={artist.id} className="admin-card group overflow-hidden p-0">
              <div className="relative h-44 overflow-hidden">
                <img
                  src={artist.image || FALLBACK_COVER}
                  alt={artist.name}
                  className="h-full w-full object-cover"
                  onError={(e) => (e.currentTarget.src = FALLBACK_COVER)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-admin-panel to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-lg font-bold text-admin-text">{artist.name}</h3>
                  {artist.category && (
                    <span className="admin-badge bg-admin-accent/20 text-admin-accent">{artist.category}</span>
                  )}
                </div>
              </div>
              <div className="p-4">
                <p className="line-clamp-2 min-h-[2.5rem] text-sm text-admin-muted">
                  {artist.bio || 'No bio yet.'}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-admin-muted">{artist.songCount ?? 0} songs</span>
                  <div className="flex gap-1">
                    <button className="admin-btn-ghost p-2" title="Edit" onClick={() => openEdit(artist)}>
                      <Pencil size={15} />
                    </button>
                    <button
                      className="admin-btn-ghost p-2 text-red-400 hover:!text-red-400"
                      title="Delete"
                      onClick={() => setDeleteTarget(artist)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-admin-border bg-admin-panel p-6 shadow-2xl admin-fade admin-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-admin-text">
                {modal.mode === 'add' ? 'Add Artist' : 'Edit Artist'}
              </h3>
              <button className="text-admin-muted hover:text-admin-text" onClick={() => setModal(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="admin-label">Name *</label>
                <input
                  className="admin-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Artist name"
                />
              </div>
              <div>
                <label className="admin-label">Category</label>
                <select
                  className="admin-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="General">General</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">Bio</label>
                <textarea
                  rows={3}
                  className="admin-input resize-none"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Short bio about the artist"
                />
              </div>
              <CoverUpload value={image} onChange={setImage} label="Artist Image" />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button className="admin-btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button className="admin-btn-primary" onClick={save} disabled={saving}>
                {saving && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
                {modal.mode === 'add' ? 'Add Artist' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Artist"
        message={`Are you sure you want to delete this artist?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
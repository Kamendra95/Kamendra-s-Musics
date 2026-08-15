import { useEffect, useState } from 'react';
import { PlusCircle, Pencil, Trash2, X, Tags } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import ConfirmModal from '../components/ConfirmModal';

const PRESETS = [
  { name: 'Bhojpuri', color: '#ff2d2d' },
  { name: 'Bollywood', color: '#ff8a3d' },
  { name: 'Romantic', color: '#f43f5e' },
  { name: 'Devotional', color: '#22c55e' },
  { name: 'Sad Songs', color: '#60a5fa' },
  { name: 'Trending', color: '#a855f7' },
];

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', color: '' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch {
      toast.error('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm({ name: '', description: '', color: '' });
    setModal({ mode: 'add' });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '', color: cat.color || '' });
    setModal({ mode: 'edit', cat });
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim() };
      if (modal.mode === 'add') {
        const res = await createCategory(payload);
        toast.success(res.message || 'Category added.');
      } else {
        const res = await updateCategory(modal.cat.id, payload);
        toast.success(res.message || 'Category updated.');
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
      await deleteCategory(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading categories..." full />;

  return (
    <div className="admin-fade">
      <PageHeader
        title="Categories"
        subtitle={`${categories.length} categories for organizing songs`}
        actions={
          <button className="admin-btn-primary" onClick={openAdd}>
            <PlusCircle size={16} /> Add Category
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            className="admin-card group p-4 text-left transition hover:border-admin-accent/50"
            onClick={() => {
              const existing = categories.find((c) => c.name === p.name);
              if (existing) openEdit(existing);
              else setForm({ name: p.name, description: '', color: p.color }), setModal({ mode: 'add' });
            }}
          >
            <span className="mb-2 block h-1.5 w-10 rounded-full" style={{ background: p.color }} />
            <p className="font-semibold text-admin-text">{p.name}</p>
            <p className="text-xs text-admin-muted">
              {categories.find((c) => c.name === p.name)?.songCount ?? 0} songs
            </p>
          </button>
        ))}
      </div>

      {categories.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 py-16 text-center">
          <Tags size={40} className="text-admin-muted/50" />
          <p className="text-admin-muted">No categories yet. Add your first category.</p>
          <button className="admin-btn-primary" onClick={openAdd}>
            <PlusCircle size={16} /> Add Category
          </button>
        </div>
      ) : (
        <div className="admin-card">
          <div className="admin-scrollbar overflow-x-auto">
            <table className="admin-table min-w-[560px]">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Color</th>
                  <th>Songs</th>
                  <th>Description</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="font-semibold text-admin-text">{cat.name}</td>
                    <td>
                      {cat.color ? (
                        <span className="inline-block h-5 w-5 rounded-full border border-admin-border" style={{ background: cat.color }} />
                      ) : (
                        <span className="text-admin-muted">—</span>
                      )}
                    </td>
                    <td className="text-admin-muted">{cat.songCount ?? 0}</td>
                    <td className="max-w-[260px] truncate text-admin-muted">{cat.description || '—'}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="admin-btn-ghost p-2" title="Edit" onClick={() => openEdit(cat)}>
                          <Pencil size={15} />
                        </button>
                        <button
                          className="admin-btn-ghost p-2 text-red-400 hover:!text-red-400"
                          title="Delete"
                          onClick={() => setDeleteTarget(cat)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-admin-border bg-admin-panel p-6 shadow-2xl admin-fade"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-admin-text">
                {modal.mode === 'add' ? 'Add Category' : 'Edit Category'}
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
                  placeholder="e.g. Romantic, Devotional..."
                />
              </div>
              <div>
                <label className="admin-label">Description</label>
                <input
                  className="admin-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description"
                />
              </div>
              <div>
                <label className="admin-label">Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    className="h-10 w-14 cursor-pointer rounded border border-admin-border bg-admin-panel2"
                    value={form.color || '#ff2d2d'}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  />
                  <input
                    className="admin-input"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="#ff2d2d"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button className="admin-btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button className="admin-btn-primary" onClick={save} disabled={saving}>
                {saving && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
                {modal.mode === 'add' ? 'Add Category' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete this category?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
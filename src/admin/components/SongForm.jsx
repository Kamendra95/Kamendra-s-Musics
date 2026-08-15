import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, RotateCcw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchArtists, fetchCategories } from '../../services/songService';
import CoverUpload from './CoverUpload';
import AudioUpload from './AudioUpload';

function toLabel(seconds) {
  if (!seconds || seconds <= 0) return '';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function toSeconds(label) {
  const m = String(label).match(/^(\d+):(\d{1,2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(label);
  return Number.isFinite(n) ? n : 0;
}

const VALIDATION = {
  title: { required: 'Song title is required.' },
  artist: { required: 'Artist is required.' },
};

export default function SongForm({ initial, onSubmit, onCancel, submitLabel = 'Save Song' }) {
  const [artists, setArtists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cover, setCover] = useState(initial?.cover || '');
  const [audio, setAudio] = useState(initial?.audio || '');
  const [saving, setSaving] = useState(false);
  const [showCustomCat, setShowCustomCat] = useState(false);
  const [customCat, setCustomCat] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initial?.title || '',
      artist: initial?.artist || '',
      category: initial?.category || '',
      language: initial?.language || '',
      album: initial?.album || '',
      durationLabel: initial?.durationLabel || toLabel(initial?.duration) || initial?.duration || '',
      description: initial?.description || '',
      tags: (initial?.tags || []).join(', '),
      releaseYear: initial?.releaseYear || '',
      featured: Boolean(initial?.featured),
      trending: Boolean(initial?.trending),
    },
  });

  const watchCategory = watch('category');

  useEffect(() => {
    (async () => {
      try {
        const [a, c] = await Promise.all([fetchArtists(), fetchCategories()]);
        setArtists(a);
        setCategories(c);
      } catch {
        /* keep empty */
      }
    })();
  }, []);

  useEffect(() => {
    const isCustom = watchCategory && !categories.some((c) => c.name === watchCategory);
    setShowCustomCat(isCustom);
    if (isCustom && !customCat) setCustomCat(watchCategory);
  }, [watchCategory, categories, customCat]);

  const categoryOptions = useMemo(() => {
    const names = new Set();
    categories.forEach((c) => names.add(c.name));
    const extra = ['Bhojpuri Hits', 'Bollywood Hits', 'Romantic Hits'];
    extra.forEach((n) => names.add(n));
    if (initial?.category) names.add(initial.category);
    return [...names];
  }, [categories, initial]);

  const handleAudioMeta = (meta) => {
    if (meta?.duration > 0) {
      setValue('durationLabel', toLabel(meta.duration));
    }
  };

  const onValid = async (values) => {
    if (!cover) {
      toast.error('Cover image is required.');
      return;
    }
    if (!audio) {
      toast.error('Audio file is required.');
      return;
    }
    const payload = {
      title: values.title.trim(),
      artist: values.artist.trim(),
      category: showCustomCat ? customCat.trim() : values.category || 'General',
      language: values.language.trim(),
      album: values.album.trim(),
      description: values.description,
      durationLabel: values.durationLabel.trim(),
      duration: toSeconds(values.durationLabel),
      tags: values.tags,
      releaseYear: values.releaseYear || null,
      featured: Boolean(values.featured),
      trending: Boolean(values.trending),
      cover,
      audio,
    };

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    reset();
    setCover(initial?.cover || '');
    setAudio(initial?.audio || '');
    setCustomCat('');
    setShowCustomCat(false);
  };

  const input = (field, className = '') => ({
    ...register(field, VALIDATION[field] || {}),
    className: `admin-input ${className} ${errors[field] ? '!border-red-500' : ''}`,
  });

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div>
            <label className="admin-label">Song Title *</label>
            <input type="text" placeholder="Enter song title" {...input('title')} />
            {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="admin-label">Artist *</label>
              <input list="admin-artists" placeholder="Search or type artist" {...input('artist')} />
              <datalist id="admin-artists">
                {artists.map((a) => (
                  <option key={a.id} value={a.name} />
                ))}
              </datalist>
              {errors.artist && <p className="mt-1 text-xs text-red-400">{errors.artist.message}</p>}
            </div>
            <div>
              <label className="admin-label">Category</label>
              {showCustomCat ? (
                <input
                  type="text"
                  placeholder="New category"
                  value={customCat}
                  onChange={(e) => setCustomCat(e.target.value)}
                  className="admin-input"
                />
              ) : (
                <select
                  {...register('category')}
                  className="admin-input"
                  onChange={(e) => {
                    register('category').onChange(e);
                    if (e.target.value === '__custom') {
                      setCustomCat('');
                      setShowCustomCat(true);
                      setValue('category', '');
                    }
                  }}
                >
                  <option value="">Select category</option>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__custom">+ Custom category...</option>
                </select>
              )}
              {showCustomCat && (
                <button type="button" className="mt-1 text-xs text-admin-accent hover:underline" onClick={() => { setShowCustomCat(false); setCustomCat(''); }}>
                  Use existing category instead
                </button>
              )}
            </div>
            <div>
              <label className="admin-label">Language</label>
              <select {...input('language')}>
                <option value="">Select language</option>
                <option>Hindi</option>
                <option>Bhojpuri</option>
                <option>English</option>
                <option>Punjabi</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Album</label>
              <input type="text" placeholder="Album name" {...input('album')} />
            </div>
            <div>
              <label className="admin-label">Duration (mm:ss)</label>
              <input type="text" placeholder="e.g. 4:30" {...input('durationLabel')} />
            </div>
            <div>
              <label className="admin-label">Release Year</label>
              <input type="number" placeholder="2024" min={1900} max={2100} {...input('releaseYear')} />
            </div>
          </div>

          <div>
            <label className="admin-label">Description</label>
            <textarea rows={3} placeholder="Short description of the song" {...input('description')} className="admin-input resize-none" />
          </div>

          <div>
            <label className="admin-label">Tags (comma separated)</label>
            <input type="text" placeholder="romantic, love, hit" {...input('tags')} />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-admin-text">
              <input type="checkbox" {...register('featured')} className="h-4 w-4 accent-admin-accent" />
              Featured Song
            </label>
            <label className="flex items-center gap-2 text-sm text-admin-text">
              <input type="checkbox" {...register('trending')} className="h-4 w-4 accent-admin-accent" />
              Trending Song
            </label>
          </div>
        </div>

        <div className="space-y-5">
          <CoverUpload value={cover} onChange={setCover} />
          <AudioUpload value={audio} onChange={setAudio} onMeta={handleAudioMeta} />
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-admin-border pt-5">
        <button type="button" className="admin-btn-secondary" onClick={handleReset}>
          <RotateCcw size={16} /> Reset
        </button>
        <button type="button" className="admin-btn-ghost" onClick={onCancel}>
          <XCircle size={16} /> Cancel
        </button>
        <button type="submit" className="admin-btn-primary" disabled={saving}>
          {saving && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
          <Save size={16} /> {submitLabel}
        </button>
      </div>
    </form>
  );
}
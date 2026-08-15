import { useRef, useState } from 'react';
import { UploadCloud, FileAudio, X, Sparkles, Music2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadMultipleAudio, bulkCreateSongs, fetchArtists, fetchCategories } from '../../services/songService';
import PageHeader from '../components/PageHeader';
import { formatBytes, formatDuration } from '../components/AudioUpload';

function suggestTitle(filename) {
  const base = filename.replace(/\.mp3$/i, '');
  return base
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function BulkUpload() {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [artist, setArtist] = useState('');
  const [category, setCategory] = useState('');
  const [artists, setArtists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState(null);
  const [status, setStatus] = useState(''); // 'uploading' | 'creating' | 'done'

  const pickFiles = (list) => {
    const mp3 = [...list].filter((f) => f.name.toLowerCase().endsWith('.mp3'));
    if (mp3.length !== list.length) toast.error('Only .mp3 files are accepted.');
    setFiles((prev) => [...prev, ...mp3]);
  };

  const loadOptions = async () => {
    try {
      const [a, c] = await Promise.all([fetchArtists(), fetchCategories()]);
      setArtists(a);
      setCategories(c);
    } catch {
      /* ignore */
    }
  };

  const handleStart = async () => {
    if (files.length === 0) {
      toast.error('Select at least one MP3 file.');
      return;
    }
    if (!artist.trim()) {
      toast.error('Artist is required for the uploaded songs.');
      return;
    }
    setUploading(true);
    setReport(null);
    setStatus('uploading');
    setProgress(0);
    try {
      const { files: uploaded } = await uploadMultipleAudio(files, setProgress);
      setStatus('creating');
      const songs = uploaded.map((u) => ({
        title: suggestTitle(u.originalname),
        artist: artist.trim(),
        category: category || 'General',
        audio: u.url,
        audioSize: u.size,
        duration: u.duration,
        durationLabel: formatDuration(u.duration),
      }));
      const res = await bulkCreateSongs(songs);
      setReport(res);
      setStatus('done');
      toast.success(res.message || 'Import complete.');
      setFiles([]);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk upload failed.');
      setStatus('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-fade">
      <PageHeader title="Bulk MP3 Upload" subtitle="Upload many songs at once — titles are suggested from file names" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="admin-card lg:col-span-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".mp3,audio/mpeg"
            className="hidden"
            onChange={(e) => pickFiles(e.target.files)}
          />

          <button
            type="button"
            onClick={() => {
              loadOptions();
              inputRef.current?.click();
            }}
            disabled={uploading}
            className="flex min-h-[220px] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-admin-border bg-admin-panel2 transition hover:border-admin-accent/60 disabled:opacity-50"
          >
            <UploadCloud size={44} className="text-admin-accent" />
            <p className="text-sm font-semibold text-admin-text">Click to select MP3 files</p>
            <p className="text-xs text-admin-muted">Select multiple files · up to 50 MB each</p>
          </button>

          {files.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-admin-text">{files.length} files selected</p>
                {!uploading && (
                  <button className="text-xs text-red-400 hover:underline" onClick={() => setFiles([])}>
                    Clear all
                  </button>
                )}
              </div>
              <div className="admin-scrollbar max-h-64 space-y-2 overflow-y-auto pr-1">
                {files.map((f, i) => (
                  <div key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-lg border border-admin-border bg-admin-panel2 p-2.5">
                    <FileAudio size={18} className="shrink-0 text-admin-accent" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-admin-text">{f.name}</p>
                      <p className="text-xs text-admin-muted">
                        {formatBytes(f.size)} → <Sparkles size={11} className="inline" /> {suggestTitle(f.name)}
                      </p>
                    </div>
                    {!uploading && (
                      <button className="text-admin-muted hover:text-red-400" onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {status === 'uploading' && (
            <div className="mt-4">
              <p className="mb-1 text-sm text-admin-muted">Uploading audio files... {progress}%</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-admin-border">
                <div className="h-full rounded-full bg-gradient-to-r from-admin-accent to-admin-accent2 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          {status === 'creating' && (
            <div className="mt-4 flex items-center gap-2 text-sm text-admin-accent">
              <span className="admin-spinner" style={{ width: 16, height: 16 }} />
              Creating song entries...
            </div>
          )}

          {report && (
            <div className="mt-4 rounded-xl border border-admin-border bg-admin-panel2 p-4">
              <h3 className="font-bold text-admin-text">Import Report</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-400">{report.imported ?? 0}</p>
                  <p className="text-xs text-admin-muted">Imported</p>
                </div>
                <div className="rounded-lg bg-red-500/10 p-3 text-center">
                  <p className="text-2xl font-bold text-red-400">{report.failedCount ?? 0}</p>
                  <p className="text-xs text-admin-muted">Failed</p>
                </div>
              </div>
              {report.errors?.length > 0 && (
                <div className="admin-scrollbar mt-3 max-h-32 overflow-y-auto rounded-lg bg-red-500/5 p-3 text-xs text-red-400">
                  {report.errors.map((e, i) => (
                    <p key={i}>• {e.title || 'Song'}: {e.error}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button className="admin-btn-primary" onClick={handleStart} disabled={uploading || files.length === 0}>
              <UploadCloud size={16} />
              {uploading ? 'Uploading...' : `Upload & Create ${files.length || ''} Songs`.replace('  ', ' ')}
            </button>
          </div>
        </div>

        <div className="admin-card h-fit">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Song Defaults</h2>
          <div className="space-y-4">
            <div>
              <label className="admin-label">Artist *</label>
              <input
                list="bulk-artists"
                className="admin-input"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Artist for all songs"
              />
              <datalist id="bulk-artists">
                {artists.map((a) => (
                  <option key={a.id} value={a.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="admin-label">Category</label>
              <select className="admin-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">General</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="flex items-start gap-2 rounded-lg bg-admin-panel2 p-3 text-xs text-admin-muted">
              <Music2 size={14} className="mt-0.5 shrink-0 text-admin-accent" />
              Each MP3 becomes a song entry automatically. The title is suggested from the file name — you can edit it later from the Songs page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
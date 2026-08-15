import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { AudioLines, FileAudio, Trash2, UploadCloud } from 'lucide-react';
import { uploadAudio } from '../../services/songService';

const MAX_SIZE = 50 * 1024 * 1024;

export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

export function formatDuration(seconds) {
  if (seconds == null || seconds === '') return '';
  if (typeof seconds === 'string') {
    if (/^\d+:\d{1,2}$/.test(seconds)) return seconds;
    if (/^\d+$/.test(seconds)) seconds = Number(seconds);
    else return seconds;
  }
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AudioUpload({
  value,
  onChange,
  onMeta,
  label = 'Audio File',
  hint = '.mp3 · max 50 MB',
}) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [duration, setDuration] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.mp3')) {
      toast.error('Only .mp3 audio files are allowed.');
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('Audio file must be smaller than 50 MB.');
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setUploading(true);
    setProgress(0);
    try {
      const data = await uploadAudio(file, setProgress);
      onChange(data.url);
      onMeta?.({ duration: data.duration, size: data.size, originalname: data.originalname });
      setDuration(data.duration);
      toast.success('Audio uploaded.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Audio upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const clear = () => {
    setFileName('');
    setFileSize(0);
    setDuration(0);
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const hasFile = value || fileName;

  return (
    <div>
      <label className="admin-label">{label}</label>
      <div className="rounded-lg border border-admin-border bg-admin-panel2 p-4">
        <input
          ref={inputRef}
          type="file"
          accept=".mp3,audio/mpeg"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-admin-accent/15 text-admin-accent">
              <FileAudio size={20} />
            </div>
            <div>
              {hasFile ? (
                <>
                  <p className="max-w-[240px] truncate text-sm font-semibold text-admin-text">
                    {fileName || value.split('/').pop()}
                  </p>
                  <p className="text-xs text-admin-muted">
                    {(fileSize > 0 ? formatBytes(fileSize) : '')}
                    {duration > 0 ? ` · ${formatDuration(duration)}` : ''}
                  </p>
                </>
              ) : (
                <p className="text-sm text-admin-muted">No audio selected</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              <UploadCloud size={16} />
              {uploading ? 'Uploading...' : hasFile ? 'Replace' : 'Upload MP3'}
            </button>
            {hasFile && (
              <button type="button" className="admin-btn-ghost" onClick={clear} disabled={uploading}>
                <Trash2 size={16} /> Remove
              </button>
            )}
          </div>
        </div>
        {uploading && (
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-admin-border">
              <div
                className="h-full rounded-full bg-gradient-to-r from-admin-accent to-admin-accent2 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs text-admin-muted">{progress}%</p>
          </div>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-xs text-admin-muted">
          <AudioLines size={13} /> {hint}
        </p>
      </div>
    </div>
  );
}
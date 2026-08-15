import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { uploadCover } from '../../services/songService';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;
export const FALLBACK_COVER = '/images/default-cover.svg';

export default function CoverUpload({ value, onChange, label = 'Cover Image', hint = 'jpg, jpeg, png, webp · max 5 MB' }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(value || '');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = async (file) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      toast.error('Only jpg, jpeg, png or webp images are allowed.');
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('Cover image must be smaller than 5 MB.');
      return;
    }
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    setProgress(0);
    try {
      const data = await uploadCover(file, setProgress);
      onChange(data.url);
      toast.success('Cover uploaded.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cover upload failed.');
      setPreview(value || '');
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localUrl);
    }
  };

  const clear = () => {
    setPreview('');
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <label className="admin-label">{label}</label>
      <div className="flex items-start gap-4">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border border-admin-border bg-admin-panel2">
          {preview ? (
            <img src={preview} alt="cover preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-admin-muted/60">
              <ImagePlus size={30} />
            </div>
          )}
        </div>
        <div className="flex-1">
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="admin-btn-secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
              <UploadCloud size={16} />
              {uploading ? 'Uploading...' : preview ? 'Replace' : 'Upload'}
            </button>
            {preview && (
              <button type="button" className="admin-btn-ghost" onClick={clear} disabled={uploading}>
                <Trash2 size={16} /> Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-admin-muted">{hint}</p>
          {uploading && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-admin-border">
              <div className="h-full rounded-full bg-gradient-to-r from-admin-accent to-admin-accent2 transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
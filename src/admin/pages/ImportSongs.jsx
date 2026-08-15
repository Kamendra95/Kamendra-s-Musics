import { useRef, useState } from 'react';
import Papa from 'papaparse';
import { UploadCloud, FileSpreadsheet, Download, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { bulkCreateSongs } from '../../services/songService';
import PageHeader from '../components/PageHeader';

const REQUIRED_COLUMNS = ['title', 'artist'];
const ALL_COLUMNS = ['title', 'artist', 'category', 'language', 'cover', 'audio'];

const TEMPLATE_CSV = `title,artist,category,language,cover,audio
"Love Song One","Arijit Singh","Bollywood","Hindi","/uploads/covers/song1.jpg","/uploads/audio/song1.mp3"
"Bhajan One","Neelkamal Singh","Devotional","Bhojpuri","/uploads/covers/song2.jpg","/uploads/audio/song2.mp3"`;

export default function ImportSongs() {
  const inputRef = useRef(null);
  const [rows, setRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please choose a .csv file.');
      return;
    }
    setFileName(file.name);
    setReport(null);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const normalizedHeaders = (result.meta.fields || []).map((h) => h.trim().toLowerCase());
        setHeaders(normalizedHeaders);
        const cleaned = (result.data || []).map((r) => {
          const out = {};
          ALL_COLUMNS.forEach((c) => (out[c] = (r[c] ?? r[normalizedHeaders.find((h) => h === c)] ?? '').trim()));
          return out;
        });
        setRows(cleaned.filter((r) => r.title || r.artist));
      },
      error: () => toast.error('Could not parse the CSV file.'),
    });
  };

  const missingColumns = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));

  const runImport = async () => {
    setImporting(true);
    try {
      const res = await bulkCreateSongs(rows);
      setReport(res);
      toast.success(res.message || 'Import complete.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'songs-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-fade">
      <PageHeader
        title="Bulk Import (CSV)"
        subtitle="Import hundreds of songs at once from a CSV file"
        actions={
          <button className="admin-btn-secondary" onClick={downloadTemplate}>
            <Download size={16} /> Download Template
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="admin-card lg:col-span-2">
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={importing}
            className="flex min-h-[180px] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-admin-border bg-admin-panel2 transition hover:border-admin-accent/60"
          >
            <FileSpreadsheet size={44} className="text-admin-accent" />
            <p className="text-sm font-semibold text-admin-text">Click to choose a CSV file</p>
            <p className="text-xs text-admin-muted">Columns: title, artist, category, language, cover, audio</p>
          </button>

          {fileName && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-admin-border bg-admin-panel2 p-3">
              <FileSpreadsheet size={20} className="text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-admin-text">{fileName}</p>
                <p className="text-xs text-admin-muted">{rows.length} rows detected</p>
              </div>
            </div>
          )}

          {missingColumns.length > 0 && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              Missing required columns: {missingColumns.join(', ')}. Make sure your CSV header row uses these exact names.
            </div>
          )}

          {headers.length > 0 && missingColumns.length === 0 && rows.length > 0 && (
            <>
              <div className="admin-scrollbar mt-4 max-h-72 overflow-y-auto rounded-lg border border-admin-border">
                <table className="admin-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Artist</th>
                      <th>Category</th>
                      <th>Language</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        <td className="text-admin-muted">{i + 1}</td>
                        <td className="font-medium text-admin-text">{r.title || <span className="text-red-400">missing</span>}</td>
                        <td className="text-admin-muted">{r.artist || <span className="text-red-400">missing</span>}</td>
                        <td className="text-admin-muted">{r.category || '—'}</td>
                        <td className="text-admin-muted">{r.language || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center justify-end">
                <button className="admin-btn-primary" onClick={runImport} disabled={importing}>
                  {importing && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
                  Import {rows.length} Songs
                </button>
              </div>
            </>
          )}

          {report && (
            <div className="mt-4 rounded-xl border border-admin-border bg-admin-panel2 p-4">
              <h3 className="font-bold text-admin-text">Import Report</h3>
              <div className="mt-3 flex flex-wrap gap-4">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-3">
                  <CheckCircle2 size={20} className="text-emerald-400" />
                  <div>
                    <p className="text-xl font-bold text-emerald-400">{report.imported ?? 0}</p>
                    <p className="text-xs text-admin-muted">Imported</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-3">
                  <XCircle size={20} className="text-red-400" />
                  <div>
                    <p className="text-xl font-bold text-red-400">{report.failedCount ?? 0}</p>
                    <p className="text-xs text-admin-muted">Failed</p>
                  </div>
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
        </div>

        <div className="admin-card h-fit">
          <h2 className="mb-3 text-lg font-bold text-admin-text">CSV Format</h2>
          <p className="mb-3 text-sm text-admin-muted">
            The first row must be the header. Columns:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_COLUMNS.map((c) => (
              <span key={c} className={`admin-badge ${c === 'title' || c === 'artist' ? 'bg-admin-accent/15 text-admin-accent' : 'bg-admin-panel2 text-admin-muted'}`}>
                {c}
                {c === 'title' || c === 'artist' ? ' *' : ''}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs text-admin-muted">
            * Required columns. Songs without a title or artist will be reported as failed.
          </p>
        </div>
      </div>
    </div>
  );
}
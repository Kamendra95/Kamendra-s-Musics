import { useEffect, useState } from 'react';
import { Save, Palette, ImagePlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchSettings, saveSettings, uploadCover } from '../../services/songService';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { FALLBACK_COVER } from '../components/CoverUpload';

const EMPTY = {
  siteName: "Kamendra's Songs",
  logo: '/images/logo.svg',
  themeColor: '#ff2d2d',
  heroTitle: "Kamendra's Songs",
  heroSubtitle: 'Listen. Relax. Repeat.',
  heroText: '',
  footerText: '',
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  social: { facebook: '', instagram: '', youtube: '', twitter: '' },
};

export default function Settings() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const s = await fetchSettings();
        if (mounted) setForm({ ...EMPTY, ...s });
      } catch {
        if (mounted) toast.error('Failed to load settings.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setSocial = (key, value) =>
    setForm((prev) => ({ ...prev, social: { ...prev.social, [key]: value } }));

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const data = await uploadCover(file);
      set('logo', data.url);
      toast.success('Logo uploaded.');
    } catch {
      toast.error('Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await saveSettings(form);
      setForm({ ...EMPTY, ...res.settings });
      toast.success(res.message || 'Settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading settings..." full />;

  const input = (key, type = 'text', extra = '') => (
    <input
      type={type}
      className={`admin-input ${extra}`}
      value={form[key] ?? ''}
      onChange={(e) => set(key, e.target.value)}
    />
  );

  const socialInput = (key) => (
    <input
      type="text"
      className="admin-input"
      value={form.social?.[key] ?? ''}
      onChange={(e) => setSocial(key, e.target.value)}
      placeholder={`https://.../${key}`}
    />
  );

  return (
    <div className="admin-fade">
      <PageHeader
        title="Settings"
        subtitle="Customize the website branding and contact details"
        actions={
          <button className="admin-btn-primary" onClick={save} disabled={saving}>
            {saving && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
            <Save size={16} /> Save Settings
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="admin-card">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Branding</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-admin-border bg-admin-panel2">
                <img src={form.logo || FALLBACK_COVER} alt="logo" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.src = FALLBACK_COVER)} />
              </div>
              <div>
                <label className="admin-label">Logo</label>
                <label className="admin-btn-secondary cursor-pointer">
                  <ImagePlus size={16} />
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => handleLogoUpload(e.target.files[0])} />
                </label>
              </div>
            </div>

            <div>
              <label className="admin-label">Website Name</label>
              {input('siteName')}
            </div>
            <div>
              <label className="admin-label">Theme Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  className="h-10 w-14 cursor-pointer rounded border border-admin-border bg-admin-panel2"
                  value={form.themeColor || '#ff2d2d'}
                  onChange={(e) => set('themeColor', e.target.value)}
                />
                <input
                  type="text"
                  className="admin-input"
                  value={form.themeColor || ''}
                  onChange={(e) => set('themeColor', e.target.value)}
                />
                <Palette size={18} className="text-admin-muted" />
              </div>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Hero Section</h2>
          <div className="space-y-4">
            <div>
              <label className="admin-label">Hero Title</label>
              {input('heroTitle')}
            </div>
            <div>
              <label className="admin-label">Hero Subtitle</label>
              {input('heroSubtitle')}
            </div>
            <div>
              <label className="admin-label">Hero Text</label>
              <textarea
                rows={3}
                className="admin-input resize-none"
                value={form.heroText || ''}
                onChange={(e) => set('heroText', e.target.value)}
              />
            </div>
            <div>
              <label className="admin-label">Footer Text</label>
              {input('footerText')}
            </div>
          </div>
        </div>

        <div className="admin-card">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Contact Information</h2>
          <div className="space-y-4">
            <div>
              <label className="admin-label">Email</label>
              {input('contactEmail', 'email')}
            </div>
            <div>
              <label className="admin-label">Phone</label>
              {input('contactPhone', 'tel')}
            </div>
            <div>
              <label className="admin-label">Address</label>
              <textarea
                rows={2}
                className="admin-input resize-none"
                value={form.contactAddress || ''}
                onChange={(e) => set('contactAddress', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="admin-card">
          <h2 className="mb-4 text-lg font-bold text-admin-text">Social Media Links</h2>
          <div className="space-y-4">
            <div>
              <label className="admin-label">Facebook</label>
              {socialInput('facebook')}
            </div>
            <div>
              <label className="admin-label">Instagram</label>
              {socialInput('instagram')}
            </div>
            <div>
              <label className="admin-label">YouTube</label>
              {socialInput('youtube')}
            </div>
            <div>
              <label className="admin-label">Twitter / X</label>
              {socialInput('twitter')}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button className="admin-btn-primary" onClick={save} disabled={saving}>
          {saving && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
          <Save size={16} /> Save Settings
        </button>
      </div>
    </div>
  );
}
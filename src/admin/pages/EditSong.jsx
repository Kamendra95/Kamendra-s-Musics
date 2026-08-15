import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { fetchSong, updateSong } from '../../services/songService';
import SongForm from '../components/SongForm';
import PageHeader from '../components/PageHeader';
import Loading from '../components/Loading';

export default function EditSong() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [song, setSong] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchSong(id);
        if (mounted) setSong(data);
      } catch {
        if (mounted) toast.error('Song not found.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    const res = await updateSong(id, payload);
    toast.success(res.message || 'Song updated successfully.');
    navigate('/admin/songs');
  };

  if (loading) return <Loading label="Loading song..." full />;
  if (!song) {
    return (
      <div className="admin-fade">
        <p className="text-center text-admin-muted">Song not found.</p>
        <div className="mt-4 text-center">
          <button className="admin-btn-secondary" onClick={() => navigate('/admin/songs')}>
            <ArrowLeft size={16} /> Back to Songs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-fade">
      <PageHeader
        title={`Edit: ${song.title}`}
        subtitle="Update the details below and save instantly"
        actions={
          <button className="admin-btn-secondary" onClick={() => navigate('/admin/songs')}>
            <ArrowLeft size={16} /> Back to Songs
          </button>
        }
      />
      <div className="admin-card">
        <SongForm initial={song} onSubmit={handleSubmit} onCancel={() => navigate('/admin/songs')} submitLabel="Save Changes" />
      </div>
    </div>
  );
}
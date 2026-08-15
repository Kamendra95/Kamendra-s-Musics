import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { createSong } from '../../services/songService';
import SongForm from '../components/SongForm';
import PageHeader from '../components/PageHeader';

export default function AddSong() {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    const res = await createSong(payload);
    toast.success(res.message || 'Song added successfully.');
    navigate('/admin/songs');
  };

  return (
    <div className="admin-fade">
      <PageHeader
        title="Add Song"
        subtitle="Add a new song to the library"
        actions={
          <button className="admin-btn-secondary" onClick={() => navigate('/admin/songs')}>
            <ArrowLeft size={16} /> Back to Songs
          </button>
        }
      />
      <div className="admin-card">
        <SongForm onSubmit={handleSubmit} onCancel={() => navigate('/admin/songs')} />
      </div>
    </div>
  );
}
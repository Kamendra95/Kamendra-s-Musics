import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Disc3, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../admin.css';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const from = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success('Welcome back, Admin!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell flex min-h-screen items-center justify-center bg-admin-bg p-4 font-admin">
      <div className="w-full max-w-md admin-fade">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-admin-accent to-admin-accent2 shadow-lg">
            <Disc3 size={34} className="text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-admin-text">Kamendra's Songs</h1>
            <p className="text-sm text-admin-muted">Admin Panel — Sign in to continue</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-admin-border bg-admin-panel p-6 shadow-2xl">
          <div className="mb-4">
            <label className="admin-label">Username</label>
            <div className="relative">
              <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-admin-muted/60" />
              <input
                className="admin-input pl-9"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoFocus
              />
            </div>
          </div>
          <div className="mb-6">
            <label className="admin-label">Password</label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-admin-muted/60" />
              <input
                type={show ? 'text' : 'password'}
                className="admin-input pl-9 pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-muted/70 hover:text-admin-text"
                onClick={() => setShow((s) => !s)}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className="admin-btn-primary w-full py-2.5" disabled={loading}>
            {loading && <span className="admin-spinner" style={{ width: 16, height: 16 }} />}
            Sign In
          </button>
          <p className="mt-4 text-center text-xs text-admin-muted">
            Default login: <span className="font-semibold text-admin-text">admin</span> /{' '}
            <span className="font-semibold text-admin-text">admin123</span>
          </p>
        </form>

        <p className="mt-6 text-center">
          <a href="/" className="text-sm text-admin-muted underline-offset-2 hover:text-admin-text hover:underline">
            ← Back to website
          </a>
        </p>
      </div>
    </div>
  );
}
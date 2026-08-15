import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Music2,
  Users,
  Tags,
  Heart,
  UploadCloud,
  FileSpreadsheet,
  BarChart3,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Disc3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/songs', label: 'Songs', icon: Music2 },
  { to: '/admin/artists', label: 'Artists', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/favorites', label: 'Favorites', icon: Heart },
  { to: '/admin/uploads', label: 'Uploads', icon: UploadCloud },
  { to: '/admin/import', label: 'Bulk Import', icon: FileSpreadsheet },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-admin-border px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-admin-accent to-admin-accent2">
          <Disc3 size={20} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-admin-text">Kamendra's Songs</p>
          <p className="text-xs text-admin-muted">Admin Panel</p>
        </div>
        <button className="ml-auto text-admin-muted hover:text-admin-text lg:hidden" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>
      </div>

      <nav className="admin-scrollbar flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-admin-accent/20 to-admin-accent2/10 text-white'
                  : 'text-admin-muted hover:bg-admin-panel2 hover:text-admin-text'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-admin-border p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-admin-muted transition hover:bg-admin-panel2 hover:text-admin-text"
        >
          <Disc3 size={18} />
          View Website
        </a>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen bg-admin-bg font-admin text-admin-text">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-admin-border bg-admin-panel lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-admin-panel shadow-2xl admin-fade">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-admin-border bg-admin-bg/90 px-4 backdrop-blur">
          <button className="text-admin-muted hover:text-admin-text lg:hidden" onClick={() => setOpen(true)}>
            <Menu size={22} />
          </button>
          <p className="text-sm font-semibold text-admin-muted">Admin Dashboard</p>
        </header>
        <main className="admin-scrollbar mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
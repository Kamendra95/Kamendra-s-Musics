import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import AdminLogin from './admin/pages/Login';
import AdminLayout from './admin/AdminLayout';
import ProtectedRoute from './admin/components/ProtectedRoute';
import Dashboard from './admin/pages/Dashboard';
import Songs from './admin/pages/Songs';
import AddSong from './admin/pages/AddSong';
import EditSong from './admin/pages/EditSong';
import Artists from './admin/pages/Artists';
import Categories from './admin/pages/Categories';
import ImportSongs from './admin/pages/ImportSongs';
import BulkUpload from './admin/pages/BulkUpload';
import FavoritesAdmin from './admin/pages/Favorites';
import Analytics from './admin/pages/Analytics';
import Settings from './admin/pages/Settings';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="songs" element={<Songs />} />
            <Route path="songs/add" element={<AddSong />} />
            <Route path="songs/edit/:id" element={<EditSong />} />
            <Route path="artists" element={<Artists />} />
            <Route path="categories" element={<Categories />} />
            <Route path="import" element={<ImportSongs />} />
            <Route path="uploads" element={<BulkUpload />} />
            <Route path="favorites" element={<FavoritesAdmin />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1e',
              color: '#f7f7f7',
              border: '1px solid rgba(255,255,255,0.1)',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
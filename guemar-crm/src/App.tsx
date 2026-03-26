import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import LoginPage from './components/admin/LoginPage';
import AdminLayout from './components/admin/AdminLayout';
import VitrinePage from './pages/VitrinePage';
import MentionsLegales from './pages/MentionsLegales';
import ServicePage from './pages/ServicePage';

function AdminGuard() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <img src="/logo-guemar.jpeg" alt="GUEMAR SARL" className="h-16 mx-auto mb-4 animate-pulse" />
          <p className="text-slate-500">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <DataProvider>
      <AdminLayout />
    </DataProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Site Vitrine - Page publique */}
            <Route path="/" element={<VitrinePage />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />
            <Route path="/services/:slug" element={<ServicePage />} />

            {/* Admin CRM - Espace protégé */}
            <Route path="/admin" element={<AdminGuard />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

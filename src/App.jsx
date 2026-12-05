import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';
import { PropertyProvider } from './context/PropertyContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

import { Home } from './pages/Home';
import { Properties } from './pages/Properties';
import { PropertyDetails } from './pages/PropertyDetails';
import { Favorites } from './pages/Favorites';
import { SellProperty } from './pages/SellProperty';
import { Agents } from './pages/Agents';
import { AboutUs } from './pages/AboutUs';
import { ContactUs } from './pages/ContactUs';
import { Portfolio } from './pages/Portfolio';
import { Auth, SignInPage, RegisterPage } from './pages/Auth';
import { AdminDashboard } from './pages/AdminDashboard';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Strict Role-Based Authorization Guard for Admin Console
const ProtectedAdminRoute = () => {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container page-wrapper" style={{ paddingTop: '5rem', textAlign: 'center' }}>
        <p>Verifying Super Admin authorization...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    const targetRedirect = encodeURIComponent(location.pathname + location.search);
    return (
      <div className="app-root">
        <Navbar />
        <main className="main-content">
          <div className="container page-wrapper" style={{ paddingTop: '5rem', paddingBottom: '5rem' }}>
            <div className="no-results-card" style={{ maxWidth: 540 }}>
              <ShieldAlert size={54} color="var(--danger)" style={{ margin: '0 auto 1rem auto' }} />
              <h2 className="font-serif" style={{ marginBottom: '0.6rem' }}>Authorized Super Admin Access Only</h2>
              <p style={{ marginBottom: '1.6rem' }}>
                {isAuthenticated
                  ? 'Your account holds standard user permissions. Only Super Admin or authorized administrators can access this management console.'
                  : 'Please sign in with authorized Super Admin credentials to open the Arunodaya Enterprise Management Console.'}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to={`/signin?redirect=${targetRedirect}`} className="btn btn-primary btn-lg">
                  <Lock size={16} />
                  <span>Admin Sign In</span>
                </Link>
                <Link to="/" className="btn btn-secondary btn-lg">Return to User Website</Link>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return <AdminDashboard />;
};

const AppShell = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/*" element={<ProtectedAdminRoute />} />
        </Routes>
      </>
    );
  }

  return (
    <div className="app-root">
      <ScrollToTop />
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/sell" element={<SellProperty />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/agents" element={<Agents />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SiteSettingsProvider>
          <AuthProvider>
            <PropertyProvider>
              <FavoritesProvider>
                <AppShell />
              </FavoritesProvider>
            </PropertyProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;

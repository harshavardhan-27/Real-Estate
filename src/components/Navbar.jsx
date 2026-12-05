import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  Home,
  ChevronDown,
  Info,
  Mail,
  Tag,
  KeyRound,
  BadgeDollarSign,
  LayoutDashboard
} from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userRef = useRef(null);

  const { favoritesCount } = useFavorites();
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    showToast('Signed out securely.', 'info');
    navigate('/');
  };

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const isBuyActive = location.pathname === '/properties' && location.search.includes('For+Sale');
  const isRentActive = location.pathname === '/properties' && location.search.includes('For+Rent');
  const isAllPropertiesActive = location.pathname === '/properties' && !isBuyActive && !isRentActive;

  const siteLabel = (settings.site_name || 'Arunodaya Luxury Real Estate').toUpperCase();

  return (
    <header className="navbar-header">
      <div className="container nav-container">
        {/* Left: Brand Logo */}
        <Link to="/" className="brand-logo" onClick={closeMenus}>
          <div className="logo-icon-wrap">
            <Building2 size={20} color="#C6A34A" strokeWidth={1.8} />
          </div>
          <div className="logo-text-wrap">
            <span className="brand-name">{siteLabel.includes('ARUNODAYA') ? 'ARUNODAYA' : siteLabel}</span>
            <span className="brand-sub">LUXURY REAL ESTATE</span>
          </div>
        </Link>

        {/* Center: Clean Single-Row User Navigation (No More Dropdown, Direct About & Contact) */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <Link to="/properties" className={`nav-link ${isAllPropertiesActive ? 'active' : ''}`}>
            Properties
          </Link>
          <Link to="/properties?status=For+Sale" className={`nav-link ${isBuyActive ? 'active' : ''}`}>
            Buy Property
          </Link>
          <Link to="/properties?status=For+Rent" className={`nav-link ${isRentActive ? 'active' : ''}`}>
            Rent Property
          </Link>
          <NavLink to="/sell" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Sell Property
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span>Favourites</span>
            {favoritesCount > 0 && <span className="nav-badge-count">{favoritesCount}</span>}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact Us
          </NavLink>
        </nav>

        {/* Right: User Profile / Logout OR Single Sign In */}
        <div className="desktop-actions">
          {isAuthenticated ? (
            <div className="user-menu-wrap" ref={userRef}>
              <button
                type="button"
                className="user-profile-btn"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                aria-expanded={userDropdownOpen}
              >
                <div className="avatar-circle" aria-hidden="true">
                  <User size={15} />
                </div>
                <div className="user-info-text">
                  <span className="user-name">{currentUser.name}</span>
                  <span className="user-role-tag">{currentUser.role}</span>
                </div>
                <ChevronDown size={13} color="var(--text-muted)" />
              </button>

              {userDropdownOpen && (
                <div className="user-dropdown-menu">
                  <div className="dropdown-header">
                    <p className="dropdown-email">{currentUser.name}</p>
                    <p className="dropdown-status">{currentUser.email}</p>
                  </div>
                  {isAdmin && (
                    <Link to="/admin" className="dropdown-item" onClick={closeMenus}>
                      <LayoutDashboard size={15} />
                      <span>Open Admin Console</span>
                    </Link>
                  )}
                  <Link to="/favorites" className="dropdown-item" onClick={closeMenus}>
                    <Heart size={15} />
                    <span>My Favourites ({favoritesCount})</span>
                  </Link>
                  <Link to="/sell" className="dropdown-item" onClick={closeMenus}>
                    <Tag size={15} />
                    <span>Submit Property</span>
                  </Link>
                  <button type="button" className="dropdown-item dropdown-logout" onClick={handleLogout}>
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/signin" className="btn btn-primary btn-sm" onClick={closeMenus}>
              <User size={15} />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="mobile-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-nav-links">
            <NavLink to="/" onClick={closeMenus} className="mobile-nav-link" end>
              <Home size={17} /> Home
            </NavLink>
            <Link to="/properties" onClick={closeMenus} className="mobile-nav-link">
              <Compass size={17} /> Properties
            </Link>
            <Link to="/properties?status=For+Sale" onClick={closeMenus} className="mobile-nav-link">
              <BadgeDollarSign size={17} /> Buy Property
            </Link>
            <Link to="/properties?status=For+Rent" onClick={closeMenus} className="mobile-nav-link">
              <KeyRound size={17} /> Rent Property
            </Link>
            <NavLink to="/sell" onClick={closeMenus} className="mobile-nav-link">
              <Tag size={17} /> Sell Property
            </NavLink>
            <NavLink to="/favorites" onClick={closeMenus} className="mobile-nav-link">
              <Heart size={17} /> Favourites ({favoritesCount})
            </NavLink>
            <NavLink to="/about" onClick={closeMenus} className="mobile-nav-link">
              <Info size={17} /> About Us
            </NavLink>
            <NavLink to="/contact" onClick={closeMenus} className="mobile-nav-link">
              <Mail size={17} /> Contact Us
            </NavLink>
          </nav>

          <div className="mobile-drawer-footer">
            {isAuthenticated ? (
              <div>
                <div className="mobile-user-details">
                  <div className="avatar-circle" aria-hidden="true">
                    <User size={15} />
                  </div>
                  <div>
                    <div className="user-name">{currentUser.name}</div>
                    <div className="dropdown-status">{currentUser.role}</div>
                  </div>
                </div>
                {isAdmin && (
                  <Link to="/admin" onClick={closeMenus} className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: '0.75rem' }}>
                    <LayoutDashboard size={15} /> Open Admin Console
                  </Link>
                )}
                <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '0.6rem' }}>
                  <LogOut size={15} /> Logout
                </button>
              </div>
            ) : (
              <Link to="/signin" onClick={closeMenus} className="btn btn-primary" style={{ width: '100%' }}>
                <User size={16} /> Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

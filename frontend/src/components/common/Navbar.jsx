import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CLUB_INFO, NAV_LINKS } from '../../utils/constants';
import '../../styles/navbar.css';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermer le menu mobile lors d'un changement d'URL
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Bloquer le scroll quand le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navClass = `navbar ${scrolled ? 'scrolled' : ''}`;

  return (
    <>
      <header className={navClass}>
        <div className="navbar-inner">
          {/* Logo & Emblème Institutionnel */}
          <Link to="/" className="navbar-logo" aria-label="EVENTAURA - Accueil">
            <div className="logo-icon-wrap">
              <span className="logo-icon-sigle">{CLUB_INFO.sigle}</span>
            </div>
            <div className="logo-text-wrap">
              <div className="logo-brand">
                EVENT<span className="gold-accent">AURA</span>
              </div>
              <span className="logo-subline">ENS CASABLANCA</span>
            </div>
          </Link>

          {/* Bouton Hamburger Mobile */}
          <button
            type="button"
            className={`navbar-toggle ${isOpen ? 'open' : ''}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Ouvrir le menu de navigation"
            aria-expanded={isOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Navigation Principale & Espace Membre */}
          <div className={`navbar-links-panel ${isOpen ? 'open' : ''}`}>
            <nav className="navbar-nav-items">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`navbar-nav-link ${location.pathname === link.path ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Groupe Espace Membre Distinct & Premium */}
            <div className="navbar-member-actions">
              {isAuthenticated ? (
                <div className="navbar-user-session">
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className={`btn-navbar-admin ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                      title="Panneau d'administration"
                    >
                      <span>🛡️</span>
                      <span className="btn-text">Admin</span>
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    className={`btn-navbar-member ${location.pathname === '/dashboard' ? 'active' : ''}`}
                    title="Accéder à mon espace membre"
                  >
                    <span className="member-avatar-indicator">👤</span>
                    <span className="member-label">
                      {user?.name?.split(' ')[0] || 'Espace Membre'}
                    </span>
                    <span className="member-status-dot" title="Session active"></span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-navbar-logout"
                    title="Se déconnecter"
                  >
                    Déconnexion
                  </button>
                </div>
              ) : (
                <div className="navbar-guest-actions">
                  <Link
                    to="/register"
                    className="navbar-link-subtle"
                  >
                    Rejoindre
                  </Link>
                  <Link
                    to="/login"
                    className="btn-navbar-member-primary"
                  >
                    <span className="gold-crown">👑</span>
                    <span>Espace Membre</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Rideau flouté pour menu mobile */}
      <div
        className={`mobile-backdrop ${isOpen ? 'visible' : ''}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />
    </>
  );
}

export default Navbar;

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/api';
import { CLUB_INFO } from '../../utils/constants';

import OverviewTab from './OverviewTab';
import MembersTab from './MembersTab';
import EventsTab from './EventsTab';
import AnnouncementsTab from './AnnouncementsTab';
import MessagesTab from './MessagesTab';
import AdminsTab from './AdminsTab';

import '../../styles/admin.css';

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Onglet actif (par query param ou défaut 'overview')
  const currentTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(currentTab);

  // État de la sidebar sur mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Statistiques pour les badges et la vue d'ensemble
  const [stats, setStats] = useState(null);

  // Système de Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  // Charger les stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await adminService.getStats();
      setStats(response.data);
    } catch (err) {
      console.error('Erreur chargement stats admin:', err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Synchroniser onglet actif avec l'URL
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setSearchParams({ tab: tabName });
    setIsSidebarOpen(false);
    fetchStats(); // Rafraîchir les compteurs
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const tabTitles = {
    overview: 'Vue d’ensemble & Statistiques',
    members: 'Gestion des Adhérents & Candidatures',
    events: 'Gestion des Événements & Activités',
    announcements: 'Gestion des Annonces Officielles',
    messages: 'Boîte de Réception & Demandes',
    admins: 'Gestion des Administrateurs & Rôles',
  };

  return (
    <div className="admin-layout">
      {/* Toast Notification */}
      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '⚠️'} {toast.message}
        </div>
      )}

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 99,
          }}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Gauche */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <Link to="/" className="admin-brand">
            <div className="admin-brand-icon">{CLUB_INFO.sigle}</div>
            <div className="admin-brand-text">
              <span className="admin-brand-title">EVENT<span>AURA</span></span>
              <span className="admin-brand-badge">Espace Admin ENS</span>
            </div>
          </Link>
        </div>

        <nav className="admin-nav">
          {/* 1. Vue d'ensemble */}
          <div
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleTabChange('overview')}
          >
            <span className="admin-nav-icon">📊</span>
            <span>Vue d'ensemble</span>
          </div>

          {/* 2. Adhérents */}
          <div
            className={`admin-nav-item ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => handleTabChange('members')}
          >
            <span className="admin-nav-icon">👥</span>
            <span>Adhérents</span>
            {stats?.members?.pending > 0 && (
              <span className="admin-nav-badge danger">
                {stats.members.pending}
              </span>
            )}
          </div>

          {/* 3. Événements */}
          <div
            className={`admin-nav-item ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => handleTabChange('events')}
          >
            <span className="admin-nav-icon">🎪</span>
            <span>Événements</span>
            {stats?.events?.total > 0 && (
              <span className="admin-nav-badge">
                {stats.events.total}
              </span>
            )}
          </div>

          {/* 4. Annonces */}
          <div
            className={`admin-nav-item ${activeTab === 'announcements' ? 'active' : ''}`}
            onClick={() => handleTabChange('announcements')}
          >
            <span className="admin-nav-icon">📢</span>
            <span>Annonces</span>
          </div>

          {/* 5. Messages */}
          <div
            className={`admin-nav-item ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => handleTabChange('messages')}
          >
            <span className="admin-nav-icon">📬</span>
            <span>Messages</span>
            {stats?.messages?.new > 0 && (
              <span className="admin-nav-badge danger">
                {stats.messages.new}
              </span>
            )}
          </div>

          {/* 6. Administrateurs & Droits */}
          <div
            className={`admin-nav-item ${activeTab === 'admins' ? 'active' : ''}`}
            onClick={() => handleTabChange('admins')}
          >
            <span className="admin-nav-icon">🛡️</span>
            <span>Administrateurs</span>
            {user?.admin_level === 'super_admin' && (
              <span className="admin-nav-badge" style={{ backgroundColor: 'var(--color-accent)', color: '#ffffff' }}>
                Super
              </span>
            )}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          <div className="admin-user-pill">
            <div className="admin-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="admin-user-info">
              <span className="admin-user-name">{user?.name || 'Administrateur'}</span>
              <span className="admin-user-role">
                {user?.admin_level === 'super_admin' ? '👑 Super Administrateur' : '🛡️ Administrateur Club'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
            title="Se déconnecter"
          >
            <span>🚪</span> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Menu"
            >
              ☰
            </button>
            <h1 className="admin-page-title">{tabTitles[activeTab] || 'Administration'}</h1>
          </div>

          <div className="admin-topbar-right">
            <Link to="/" className="admin-site-link">
              🌐 Voir le site public
            </Link>
            <Link to="/dashboard" className="admin-site-link" style={{ borderColor: 'var(--color-secondary)' }}>
              👤 Espace membre
            </Link>
          </div>
        </header>

        {/* Dynamic Tab Body */}
        <div className="admin-content">
          {activeTab === 'overview' && (
            <OverviewTab stats={stats} onNavigateTab={handleTabChange} />
          )}

          {activeTab === 'members' && (
            <MembersTab onNotify={showToast} />
          )}

          {activeTab === 'events' && (
            <EventsTab onNotify={showToast} />
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsTab onNotify={showToast} />
          )}

          {activeTab === 'messages' && (
            <MessagesTab onNotify={showToast} />
          )}

          {activeTab === 'admins' && (
            <AdminsTab onNotify={showToast} currentUser={user} />
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;


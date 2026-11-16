import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService, announcementService, authService } from '../services/api';
import QrCodeSvg from '../components/QrCodeSvg';
import '../styles/dashboard.css';

function Dashboard() {
  const { user, studentProfile, logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loadingContent, setLoadingContent] = useState(true);

  // Inscriptions de l'étudiant
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [registrationFeedback, setRegistrationFeedback] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);

  // État pour les paramètres du compte (changement de mot de passe)
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordGeneralError, setPasswordGeneralError] = useState('');

  const loadMyRegistrations = useCallback(async () => {
    if (user?.role === 'admin' || studentProfile?.membership_status !== 'approved') {
      return;
    }
    setLoadingRegistrations(true);
    try {
      const res = await eventService.getMyEvents();
      setMyRegistrations(res.data?.registrations || []);
    } catch (err) {
      console.error('Erreur chargement inscriptions:', err);
    } finally {
      setLoadingRegistrations(false);
    }
  }, [user?.role, studentProfile?.membership_status]);

  const handleCancelRegistration = async (eventId, eventTitle) => {
    if (!window.confirm(`Confirmez-vous l'annulation de votre inscription à « ${eventTitle} » ?`)) {
      return;
    }

    try {
      await eventService.cancelRegistration(eventId);
      setRegistrationFeedback({
        type: 'success',
        message: `Votre inscription à l'événement « ${eventTitle} » a bien été annulée.`,
      });
      loadMyRegistrations();
    } catch (err) {
      setRegistrationFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Erreur lors de l\'annulation de l\'inscription.',
      });
    } finally {
      setTimeout(() => setRegistrationFeedback(null), 6000);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (passwordGeneralError) setPasswordGeneralError('');
    if (passwordSuccess) setPasswordSuccess('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordGeneralError('');
    setPasswordSuccess('');

    if (passwordData.password.length < 8) {
      setPasswordErrors({ password: ['Le nouveau mot de passe doit contenir au moins 8 caractères.'] });
      return;
    }

    if (passwordData.password !== passwordData.password_confirmation) {
      setPasswordErrors({ password_confirmation: ['La confirmation ne correspond pas au nouveau mot de passe.'] });
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await authService.updatePassword(passwordData);
      setPasswordSuccess(response.data.message || 'Votre mot de passe a été modifié avec succès.');
      setPasswordData({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
    } catch (err) {
      if (err.response?.status === 422) {
        setPasswordErrors(err.response.data.errors || {});
        setPasswordGeneralError(err.response.data.message || 'Veuillez corriger les erreurs indiquées.');
      } else {
        setPasswordGeneralError(err.response?.data?.message || 'Une erreur est survenue lors de la modification.');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [eventsRes, announcementsRes] = await Promise.allSettled([
          eventService.getAll({ per_page: 3 }),
          announcementService.getAll({ per_page: 3 }),
        ]);

        if (eventsRes.status === 'fulfilled') {
          const evData = eventsRes.value.data.data || eventsRes.value.data;
          setEvents(Array.isArray(evData) ? evData.slice(0, 3) : []);
        }

        if (announcementsRes.status === 'fulfilled') {
          const anData = announcementsRes.value.data.data || announcementsRes.value.data;
          setAnnouncements(Array.isArray(anData) ? anData.slice(0, 3) : []);
        }
      } catch (err) {
        console.error('Erreur chargement données dashboard:', err);
      } finally {
        setLoadingContent(false);
      }
    };

    loadDashboardData();
    loadMyRegistrations();
  }, [loadMyRegistrations]);

  const getStatusInfo = () => {
    if (user?.role === 'admin') {
      return {
        label: 'Administrateur',
        badgeClass: 'approved',
        icon: '👑',
        title: 'Espace d’Administration EVENTAURA',
        desc: 'Connecté avec le compte officiel du bureau exécutif d’EVENTAURA. Vous disposez des droits complets sur la gestion des adhérents, des événements et des annonces.',
      };
    }

    switch (studentProfile?.membership_status) {
      case 'approved':
        return {
          label: 'Adhésion validée',
          badgeClass: 'approved',
          icon: '✅',
          title: 'Félicitations ! Vous êtes membre officiel d’EVENTAURA',
          desc: 'Votre demande d\'adhésion a été acceptée par le bureau exécutif de l\'ENS Casablanca. Vous pouvez participer activement à tous nos ateliers, sorties et projets.',
        };
      case 'rejected':
        return {
          label: 'Demande refusée',
          badgeClass: 'rejected',
          icon: '❌',
          title: 'Demande non retenue',
          desc: 'Votre candidature n\'a pas pu être retenue pour cette session. Pour toute question ou information complémentaire, contactez le bureau exécutif via la page contact.',
        };
      case 'pending':
      default:
        return {
          label: 'En attente d’examen',
          badgeClass: 'pending',
          icon: '⏳',
          title: 'Votre demande d\'adhésion est en cours de validation',
          desc: 'Votre dossier d\'adhésion a bien été reçu et est actuellement analysé par le bureau exécutif de l\'ENS Casablanca. Conformément aux règles de sécurité, l\'inscription aux événements sera débloquée dès l\'acceptation de votre demande par un administrateur.',
        };
    }
  };

  const statusInfo = getStatusInfo();
  const isAdmin = user?.role === 'admin';

  return (
    <div className="dashboard-page">
      {/* Banner de bienvenue */}
      <section className="dashboard-welcome">
        <div className="container">
          <div className="welcome-content">
            <div className="welcome-text">
              <h1>
                Bienvenue, <span className="gold">{user?.name}</span>
              </h1>
              <p>
                {isAdmin
                  ? 'Tableau de bord Administrateur • Bureau Exécutif EVENTAURA'
                  : 'Espace personnel étudiant • École Normale Supérieure de Casablanca'}
              </p>
            </div>
            <div className="welcome-actions">
              {isAdmin && (
                <Link to="/admin" className="btn btn-primary btn-sm">
                  🛡️ Panneau Admin →
                </Link>
              )}
              <span className={`status-badge ${statusInfo.badgeClass}`}>
                {statusInfo.icon} {statusInfo.label}
              </span>
              <button
                onClick={logout}
                className="btn btn-outline-white btn-sm"
                title="Se déconnecter de la session"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contenu principal */}
      <section className="dashboard-content">
        <div className="container">
          <div className="dashboard-grid">

            {/* Carte 1 : Statut / Rôle détaillé */}
            <div className="dashboard-card full-width">
              <div className="card-header">
                <h3>{isAdmin ? '🛡️ Droits & Rôle' : '📌 Statut de votre adhésion'}</h3>
                <span className={`status-badge ${statusInfo.badgeClass}`}>
                  {statusInfo.label}
                </span>
              </div>
              <div className="card-body">
                <div className="membership-status-display">
                  <div className={`membership-icon ${statusInfo.badgeClass}`}>
                    {statusInfo.icon}
                  </div>
                  <div className="membership-details">
                    <h4>{statusInfo.title}</h4>
                    <p>{statusInfo.desc}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte 2 : Profil */}
            <div className="dashboard-card">
              <div className="card-header">
                <h3>{isAdmin ? '💼 Compte Administrateur' : '🎓 Informations Étudiant'}</h3>
                <span className="card-header-badge">
                  {isAdmin ? 'Bureau ENS' : 'Profil ENS'}
                </span>
              </div>
              <div className="card-body">
                <div className="profile-info-grid">
                  <div className="profile-info-item">
                    <span className="profile-info-label">Nom complet</span>
                    <span className="profile-info-value">{user?.name || '—'}</span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">Email</span>
                    <span className="profile-info-value">{user?.email || '—'}</span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">
                      {isAdmin ? 'Identifiant Bureau' : 'N° Carte Étudiant'}
                    </span>
                    <span className="profile-info-value" style={{ color: 'var(--color-secondary-dark)' }}>
                      {isAdmin
                        ? 'ADMIN-EVA-2026'
                        : (studentProfile?.student_card_number || 'Non renseigné')}
                    </span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">
                      {isAdmin ? 'Entité' : 'Filière / Spécialité'}
                    </span>
                    <span className="profile-info-value">
                      {isAdmin ? 'Bureau Exécutif EVENTAURA' : (studentProfile?.specialty || 'Non renseignée')}
                    </span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">
                      {isAdmin ? 'Mandat' : "Année d'études"}
                    </span>
                    <span className="profile-info-value">
                      {isAdmin ? '2026 - 2027' : (studentProfile?.study_year || '—')}
                    </span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">Téléphone</span>
                    <span className="profile-info-value">
                      {studentProfile?.phone || (isAdmin ? '06 00 00 00 00' : 'Non renseigné')}
                    </span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">Rôle système</span>
                    <span className="profile-info-value" style={{ textTransform: 'capitalize' }}>
                      {isAdmin ? 'Administrateur Général' : 'Membre Étudiant'}
                    </span>
                  </div>

                  <div className="profile-info-item">
                    <span className="profile-info-label">Date d'inscription</span>
                    <span className="profile-info-value">
                      {user?.created_at
                        ? new Date(user.created_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '06 octobre 2025'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte 3 : Prochains Événements */}
            <div className="dashboard-card">
              <div className="card-header">
                <h3>📅 Prochains Événements</h3>
                <Link to="/events" className="card-header-badge" style={{ textDecoration: 'none' }}>
                  Voir tous →
                </Link>
              </div>
              <div className="card-body">
                {loadingContent ? (
                  <div className="dashboard-empty">Chargement des événements...</div>
                ) : events.length > 0 ? (
                  <div className="dashboard-list">
                    {events.map((ev) => (
                      <div key={ev.id} className="dashboard-list-item">
                        <div className="list-item-icon event">🎪</div>
                        <div className="list-item-content">
                          <h4>{ev.title}</h4>
                          <p>📍 {ev.location} • {ev.category}</p>
                        </div>
                        <div className="list-item-meta">
                          {ev.event_date
                            ? new Date(ev.event_date).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                              })
                            : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    Aucun événement programmé pour le moment.
                  </div>
                )}
              </div>
            </div>

            {/* Carte 3b : Mes Inscriptions aux Événements (Membres Étudiants) */}
            {!isAdmin && (
              <div className="dashboard-card">
                <div className="card-header">
                  <h3>🎟️ Mes Inscriptions aux Événements</h3>
                  <span className="card-header-badge">
                    {myRegistrations.length} inscrit(s)
                  </span>
                </div>
                <div className="card-body">
                  {registrationFeedback && (
                    <div
                      className={
                        registrationFeedback.type === 'success'
                          ? 'settings-alert-success'
                          : 'settings-alert-error'
                      }
                      style={{ marginBottom: 'var(--sp-md)' }}
                    >
                      <span>{registrationFeedback.type === 'success' ? '✅' : '⚠️'}</span>
                      <span>{registrationFeedback.message}</span>
                    </div>
                  )}

                  {studentProfile?.membership_status !== 'approved' ? (
                    <div className="dashboard-empty">
                      🔒 L'inscription aux événements est réservée exclusivement aux membres dont l'adhésion est approuvée.
                    </div>
                  ) : loadingRegistrations ? (
                    <div className="dashboard-empty">Chargement de vos inscriptions...</div>
                  ) : myRegistrations.length > 0 ? (
                    <div className="dashboard-list">
                      {myRegistrations.map((reg) => (
                        <div key={reg.id} className="dashboard-list-item">
                          <div className="list-item-icon event">🎫</div>
                          <div className="list-item-content">
                            <h4>{reg.event?.title || 'Événement'}</h4>
                            <p>
                              📍 {reg.event?.location || 'Lieu à confirmer'} •{' '}
                              {reg.event?.event_date
                                ? new Date(reg.event.event_date).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                  })
                                : 'Date à venir'}
                            </p>
                          </div>
                          <div className="list-item-meta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              {reg.attendance_status === 'present' ? (
                                <span className="status-badge approved" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                                  ✅ Présent
                                </span>
                              ) : reg.attendance_status === 'absent' ? (
                                <span className="status-badge rejected" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                                  ❌ Absent
                                </span>
                              ) : (
                                <span className="status-badge pending" style={{ fontSize: '0.7rem', padding: '3px 8px', background: 'rgba(184,149,96,0.12)', color: '#8c6b32', borderColor: 'rgba(184,149,96,0.3)' }}>
                                  🎟️ Inscrit
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedTicket(reg)}
                                className="btn btn-outline-gold btn-sm"
                                style={{ padding: '4px 10px', fontSize: '0.76rem', borderRadius: '4px' }}
                              >
                                🎟️ Billet & QR
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCancelRegistration(reg.event_id, reg.event?.title)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: 'var(--color-status-danger-text)',
                                  fontSize: '0.75rem',
                                  cursor: 'pointer',
                                  textDecoration: 'underline',
                                  padding: '4px',
                                }}
                              >
                                Annuler
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="dashboard-empty">
                      Vous n'êtes actuellement inscrit à aucun événement.{' '}
                      <Link to="/events" style={{ color: 'var(--color-accent)', fontWeight: 500 }}>
                        Découvrir les événements ouverts →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Carte 4 : Dernières Annonces */}
            <div className="dashboard-card full-width">
              <div className="card-header">
                <h3>📢 Dernières Annonces du Club</h3>
                <Link to="/news" className="card-header-badge" style={{ textDecoration: 'none' }}>
                  Voir toutes les actualités →
                </Link>
              </div>
              <div className="card-body">
                {loadingContent ? (
                  <div className="dashboard-empty">Chargement des annonces...</div>
                ) : announcements.length > 0 ? (
                  <div className="dashboard-list">
                    {announcements.map((ann) => (
                      <div key={ann.id} className="dashboard-list-item">
                        <div className="list-item-icon announcement">📣</div>
                        <div className="list-item-content">
                          <h4>{ann.title}</h4>
                          <p>{ann.content?.substring(0, 120)}...</p>
                        </div>
                        <div className="list-item-meta">
                          {ann.publication_date
                            ? new Date(ann.publication_date).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                              })
                            : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    Aucune annonce publiée pour le moment.
                  </div>
                )}
              </div>
            </div>

            {/* Carte 5 : Paramètres du compte — Sécurité & Mot de passe */}
            <div className="dashboard-card full-width">
              <div className="card-header">
                <h3>🔒 Paramètres du Compte • Sécurité</h3>
                <span className="card-header-badge">Espace Confidentiel</span>
              </div>
              <div className="card-body">
                <form className="account-settings-form" onSubmit={handlePasswordSubmit}>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', marginBottom: 'var(--sp-sm)' }}>
                    Pour sécuriser l'accès à votre espace étudiant, mettez à jour votre mot de passe régulièrement. Le nouveau mot de passe doit comporter au moins 8 caractères.
                  </p>

                  {passwordSuccess && (
                    <div className="settings-alert-success">
                      <span>✅</span>
                      <span>{passwordSuccess}</span>
                    </div>
                  )}

                  {passwordGeneralError && (
                    <div className="settings-alert-error">
                      <span>⚠️</span>
                      <span>{passwordGeneralError}</span>
                    </div>
                  )}

                  <div className="settings-input-grid">
                    <div className="settings-form-group full-width">
                      <label htmlFor="current_password">Mot de passe actuel *</label>
                      <input
                        type="password"
                        id="current_password"
                        name="current_password"
                        placeholder="Votre mot de passe actuel"
                        value={passwordData.current_password}
                        onChange={handlePasswordChange}
                        className={passwordErrors.current_password ? 'has-error' : ''}
                        required
                        autoComplete="current-password"
                      />
                      {passwordErrors.current_password && (
                        <span className="settings-error-text">{passwordErrors.current_password[0]}</span>
                      )}
                    </div>

                    <div className="settings-form-group">
                      <label htmlFor="password">Nouveau mot de passe *</label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        placeholder="Au moins 8 caractères"
                        value={passwordData.password}
                        onChange={handlePasswordChange}
                        className={passwordErrors.password ? 'has-error' : ''}
                        required
                        autoComplete="new-password"
                      />
                      {passwordErrors.password && (
                        <span className="settings-error-text">{passwordErrors.password[0]}</span>
                      )}
                    </div>

                    <div className="settings-form-group">
                      <label htmlFor="password_confirmation">Confirmer le nouveau mot de passe *</label>
                      <input
                        type="password"
                        id="password_confirmation"
                        name="password_confirmation"
                        placeholder="Répétez le nouveau mot de passe"
                        value={passwordData.password_confirmation}
                        onChange={handlePasswordChange}
                        className={passwordErrors.password_confirmation ? 'has-error' : ''}
                        required
                        autoComplete="new-password"
                      />
                      {passwordErrors.password_confirmation && (
                        <span className="settings-error-text">{passwordErrors.password_confirmation[0]}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? 'Mise à jour en cours...' : 'Modifier mon mot de passe'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Modal Billet & Pass QR Événement (Phase P3) */}
      {selectedTicket && (
        <div className="ticket-modal-backdrop" onClick={() => setSelectedTicket(null)}>
          <div className="ticket-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ticket-modal-header">
              <div className="ticket-brand">
                <span className="ticket-brand-badge">EVENTAURA • ENS CASABLANCA</span>
                <h3>Pass d’Accès Officiel</h3>
              </div>
              <button
                type="button"
                className="ticket-modal-close"
                onClick={() => setSelectedTicket(null)}
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <div className="ticket-modal-body">
              <div className="ticket-event-info">
                <span className="ticket-event-category">
                  {selectedTicket.event?.category || 'Événement Universitaire'}
                </span>
                <h4 className="ticket-event-title">{selectedTicket.event?.title}</h4>
                <div className="ticket-event-meta">
                  <p>
                    📅{' '}
                    <strong>
                      {selectedTicket.event?.event_date
                        ? new Date(selectedTicket.event.event_date).toLocaleDateString('fr-FR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : 'Date à venir'}
                    </strong>
                  </p>
                  <p>
                    ⏰{' '}
                    {selectedTicket.event?.event_date
                      ? new Date(selectedTicket.event.event_date).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '09:00'}
                  </p>
                  <p>📍 {selectedTicket.event?.location || 'Campus ENS Casablanca'}</p>
                </div>
              </div>

              <div className="ticket-qr-section">
                <div className="ticket-qr-box">
                  <QrCodeSvg
                    value={selectedTicket.qr_token || `EVA-REG-${selectedTicket.id}`}
                    size={170}
                  />
                  <div className="ticket-qr-token">
                    EVA-{selectedTicket.id.toString().padStart(4, '0')}-
                    {selectedTicket.qr_token ? selectedTicket.qr_token.substring(0, 8).toUpperCase() : 'PASS'}
                  </div>
                </div>

                <div className="ticket-student-info">
                  <div className="ticket-info-row">
                    <span className="ticket-label">Participant</span>
                    <span className="ticket-value">{user?.name}</span>
                  </div>
                  <div className="ticket-info-row">
                    <span className="ticket-label">N° Carte Étudiant</span>
                    <span className="ticket-value">
                      {studentProfile?.student_card_number || 'Non renseigné'}
                    </span>
                  </div>
                  <div className="ticket-info-row">
                    <span className="ticket-label">Filière</span>
                    <span className="ticket-value">
                      {studentProfile?.specialty || 'ENS Casablanca'}
                    </span>
                  </div>
                  <div className="ticket-info-row">
                    <span className="ticket-label">Émargement</span>
                    <span className="ticket-value">
                      {selectedTicket.attendance_status === 'present' ? (
                        <span className="status-badge approved" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                          ✅ Présence Confirmée
                        </span>
                      ) : selectedTicket.attendance_status === 'absent' ? (
                        <span className="status-badge rejected" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                          ❌ Absent
                        </span>
                      ) : (
                        <span className="status-badge pending" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                          ⏳ En attente de scan
                        </span>
                      )}
                    </span>
                  </div>
                  {selectedTicket.attended_at && (
                    <div className="ticket-info-row">
                      <span className="ticket-label">Heure de validation</span>
                      <span className="ticket-value" style={{ fontSize: '0.8rem', color: '#10b981' }}>
                        {new Date(selectedTicket.attended_at).toLocaleString('fr-FR')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="ticket-security-notice">
                <p>
                  🔒 <strong>Consignes d’accès :</strong> Ce billet électronique est strictement nominatif et confidentiel. Présentez ce QR Code sur votre smartphone ou imprimé à l’entrée de l’événement pour validation par le scanner officiel d’EVENTAURA.
                </p>
              </div>
            </div>

            <div className="ticket-modal-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => window.print()}
              >
                🖨️ Imprimer le pass
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedTicket(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

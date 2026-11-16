import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/api';
import { getImageUrl, PAST_EVENTS } from '../utils/constants';
import LightboxModal from '../components/events/LightboxModal';
import PageHeader from '../components/common/PageHeader';
import '../styles/events.css';

const DOMAIN_DEFAULTS = {
  Art: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
  Culture: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
  Sport: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  Social: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80',
};

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, studentProfile } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [activeLightbox, setActiveLightbox] = useState(null);

  const membershipStatus = studentProfile?.membership_status || user?.membership_status;
  const isAdmin = user?.role === 'admin';

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await eventService.getById(id);
      const evData = res.data?.event || res.data;
      setEvent(evData);
    } catch (err) {
      console.log('Chargement via les données locales ou fallback:', err.message);
      const localEvent = PAST_EVENTS.find((e) => String(e.id) === String(id));
      if (localEvent) {
        setEvent(localEvent);
      } else {
        setError("Impossible de charger les détails de cet événement.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  // Inscription à l'événement (vérification stricte de sécurité côté Laravel Backend)
  const handleRegister = async () => {
    if (!event) return;
    setActionLoading(true);
    setFeedback(null);

    try {
      const response = await eventService.register(event.id);
      setFeedback({
        type: 'success',
        message: response.data?.message || 'Inscription confirmée avec succès ! Retrouvez votre billet dans votre Espace Membre.',
      });
      setEvent((prev) => (prev ? {
        ...prev,
        is_registered: true,
        registered_count: (prev.registered_count || 0) + 1,
        places_left: prev.places_left !== undefined && prev.places_left !== null ? Math.max(0, prev.places_left - 1) : prev.places_left,
        is_full: prev.max_capacity && (prev.registered_count || 0) + 1 >= prev.max_capacity,
      } : prev));
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.detail || "Erreur lors de l'inscription.";
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
      setTimeout(() => setFeedback(null), 7000);
    }
  };

  // Annulation d'inscription
  const handleCancel = async () => {
    if (!event) return;
    if (!window.confirm("Confirmez-vous l'annulation de votre inscription à cet événement ?")) return;

    setActionLoading(true);
    setFeedback(null);

    try {
      const response = await eventService.cancelRegistration(event.id);
      setFeedback({
        type: 'success',
        message: response.data?.message || 'Votre inscription a bien été annulée.',
      });
      setEvent((prev) => (prev ? {
        ...prev,
        is_registered: false,
        registered_count: Math.max(0, (prev.registered_count || 1) - 1),
        places_left: prev.places_left !== undefined && prev.places_left !== null ? prev.places_left + 1 : prev.places_left,
        is_full: false,
      } : prev));
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || "Erreur lors de l'annulation.",
      });
    } finally {
      setActionLoading(false);
      setTimeout(() => setFeedback(null), 7000);
    }
  };

  if (loading) {
    return (
      <div className="events-page" style={{ padding: '120px 0', textAlign: 'center' }}>
        <div className="container">
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>
            Chargement des détails de l'événement...
          </p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="events-page" style={{ padding: '120px 0', textAlign: 'center' }}>
        <div className="container">
          <h2>Événement introuvable</h2>
          <p style={{ color: 'var(--color-text-muted)', margin: '16px 0 24px' }}>
            {error || "L'événement demandé n'existe pas ou n'est plus accessible."}
          </p>
          <Link to="/events" className="btn btn-primary">
            ← Retour à la liste des événements
          </Link>
        </div>
      </div>
    );
  }

  const domain = event.domain || event.category || 'Culture';
  const rawImage = event.image_url || event.image;
  const imageUrl = getImageUrl(rawImage, DOMAIN_DEFAULTS[domain] || DOMAIN_DEFAULTS.Culture);
  const galleryImages = event.gallery_images || [];
  const isRegistered = !!event.is_registered;
  const isFull = !!event.is_full;
  const placesLeft = event.places_left;

  return (
    <div className="events-page">
      <PageHeader
        title={event.title}
        subtitle={`${event.category || 'Événement'} • École Normale Supérieure de Casablanca`}
        breadcrumb="Détails Événement"
      />

      <section className="section" style={{ paddingTop: '2rem' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          {/* Bouton retour */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => navigate(-1)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: 0,
              }}
            >
              ← Retour aux événements
            </button>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div className={`events-feedback-banner ${feedback.type}`} style={{ marginBottom: '1.5rem' }}>
              <span>{feedback.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Carte principale de l'événement */}
          <article
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid var(--color-border)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {/* Image de couverture */}
            <div style={{ position: 'relative', height: '380px', width: '100%', overflow: 'hidden' }}>
              <img
                src={imageUrl}
                alt={event.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '16px',
                  left: '16px',
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span className="event-card-domain-badge">{domain}</span>
                {event.max_capacity && (
                  <span
                    className={`event-card-location-badge ${isFull ? 'full' : ''}`}
                    style={{
                      backgroundColor: isFull ? 'rgba(239, 68, 68, 0.9)' : 'rgba(23, 23, 23, 0.8)',
                      color: '#fff',
                      fontWeight: 600,
                    }}
                  >
                    {isFull ? '⛔ Complet' : `🎟️ ${placesLeft ?? event.max_capacity} place(s)`}
                  </span>
                )}
              </div>
            </div>

            {/* Corps des détails */}
            <div style={{ padding: '2.5rem' }}>
              {/* Métadonnées Date & Lieu */}
              <div
                style={{
                  display: 'flex',
                  gap: '24px',
                  flexWrap: 'wrap',
                  paddingBottom: '1.5rem',
                  borderBottom: '1px solid var(--color-border)',
                  marginBottom: '1.5rem',
                  fontSize: '0.95rem',
                  color: 'var(--color-text-muted)',
                }}
              >
                <div>
                  📅 <strong>Date :</strong>{' '}
                  {event.event_date
                    ? new Date(event.event_date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : event.date || 'Date à venir'}
                </div>
                <div>
                  📍 <strong>Lieu :</strong> {event.location || 'ENS Casablanca'}
                </div>
                {event.max_capacity && (
                  <div>
                    👥 <strong>Capacité :</strong> {event.registered_count || 0} / {event.max_capacity} inscrits
                  </div>
                )}
              </div>

              {/* Titre & Description */}
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '1rem', color: 'var(--color-text)' }}>
                {event.title}
              </h1>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-text)', whiteSpace: 'pre-line' }}>
                {event.description}
              </p>

              {/* Highlights */}
              {event.highlights && Array.isArray(event.highlights) && event.highlights.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '1.5rem' }}>
                  {event.highlights.map((h, i) => (
                    <span key={i} className="event-highlight-tag" style={{ fontSize: '0.82rem', padding: '5px 12px' }}>
                      {h}
                    </span>
                  ))}
                </div>
              )}

              {/* Galerie Photos */}
              {galleryImages.length > 0 && (
                <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', marginBottom: '1rem' }}>
                    🖼️ Galerie Photos de l'Événement ({galleryImages.length})
                  </h3>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                      gap: '12px',
                    }}
                  >
                    {galleryImages.map((img, idx) => (
                      <div
                        key={img.id || idx}
                        onClick={() =>
                          setActiveLightbox({
                            images: galleryImages,
                            index: idx,
                            title: event.title,
                          })
                        }
                        style={{
                          height: '100px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          border: '1px solid var(--color-border)',
                          transition: 'transform 0.2s',
                        }}
                        title="Agrandir la photo"
                      >
                        <img
                          src={img.image_url}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Barre d'Action & Inscription (4 ÉTATS CONFORMES AUX EXIGENCES) */}
              <div
                style={{
                  marginTop: '2.5rem',
                  paddingTop: '2rem',
                  borderTop: '2px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                    Participation
                  </span>
                  <div style={{ fontSize: '0.95rem', fontWeight: 500, marginTop: '2px' }}>
                    {!user
                      ? "Connectez-vous avec votre compte étudiant de l'ENS Casablanca"
                      : isAdmin
                      ? "Compte Administrateur (Bureau Exécutif)"
                      : membershipStatus === 'approved'
                      ? "Accès membre validé : réservation de place disponible"
                      : membershipStatus === 'pending'
                      ? "Votre demande d'adhésion est en cours d'examen"
                      : "Adhésion non retenue pour cette session"}
                  </div>
                </div>

                <div>
                  {!user ? (
                    /* 1. Non connecté : afficher « Se connecter » */
                    <Link to="/login" className="btn btn-primary">
                      🔒 Se connecter pour s'inscrire
                    </Link>
                  ) : isAdmin ? (
                    <div className="event-admin-pill">
                      🛡️ Événement géré par le Bureau
                    </div>
                  ) : membershipStatus === 'approved' ? (
                    /* 2. Approved : Participer ou Déjà inscrit */
                    isRegistered ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="event-registered-pill" style={{ padding: '8px 16px', fontSize: '0.88rem' }}>
                          ✅ Déjà inscrit(e)
                        </span>
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm"
                          onClick={handleCancel}
                          disabled={actionLoading}
                        >
                          {actionLoading ? 'Annulation...' : 'Annuler mon inscription'}
                        </button>
                      </div>
                    ) : isFull ? (
                      <div className="event-btn-disabled rejected" style={{ cursor: 'not-allowed' }}>
                        ⛔ Complet (Plus de places disponibles)
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleRegister}
                        disabled={actionLoading}
                      >
                        {actionLoading ? 'Inscription en cours...' : '🎟️ Participer à cet événement'}
                      </button>
                    )
                  ) : membershipStatus === 'pending' ? (
                    /* 3. Pending : afficher « Adhésion en attente de validation » */
                    <div className="event-btn-disabled pending">
                      ⏳ Adhésion en attente de validation
                    </div>
                  ) : membershipStatus === 'rejected' ? (
                    /* 4. Rejected : afficher « Adhésion refusée » */
                    <div className="event-btn-disabled rejected">
                      ❌ Adhésion refusée
                    </div>
                  ) : (
                    <div className="event-btn-disabled pending">
                      ⏳ Adhésion en attente de validation
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Visionneuse Lightbox */}
      {activeLightbox && (
        <LightboxModal
          images={activeLightbox.images}
          initialIndex={activeLightbox.index}
          eventTitle={activeLightbox.title}
          onClose={() => setActiveLightbox(null)}
        />
      )}
    </div>
  );
}

export default EventDetails;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../utils/constants';
import '../../styles/event-card.css';

const DOMAIN_DEFAULTS = {
  Art: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
  Culture: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
  Sport: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  Social: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=800&q=80',
};

function EventCard({
  event,
  onOpenGallery,
}) {
  const navigate = useNavigate();

  const domain = event.domain || event.category || 'Culture';
  const displayDate = event.date || (event.event_date
    ? new Date(event.event_date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '');

  const rawImage = event.image_url || event.image;
  const imageUrl = getImageUrl(rawImage, DOMAIN_DEFAULTS[domain] || DOMAIN_DEFAULTS.Culture);
  const isRegistered = !!event.is_registered;
  const isFull = !!event.is_full;
  const placesLeft = event.places_left;
  const maxCapacity = event.max_capacity;
  const galleryImages = event.gallery_images || [];

  // Navigation vers la page détaillée lors du clic sur la carte
  const handleCardClick = (e) => {
    // Si l'utilisateur a cliqué sur un bouton, un lien ou la galerie, ne pas interférer
    if (e.target.closest('button') || e.target.closest('.event-gallery-preview') || e.target.closest('a')) {
      return;
    }
    navigate(`/events/${event.id}`);
  };

  return (
    <article className="event-card clickable" onClick={handleCardClick}>
      <div className="event-card-media">
        <Link to={`/events/${event.id}`} style={{ display: 'block', textDecoration: 'none' }}>
          <img
            src={imageUrl}
            alt={event.title}
            className="event-card-img"
            loading="lazy"
          />
        </Link>
        <div className="event-card-tags">
          <span className="event-card-domain-badge">{domain}</span>
          {event.location && (
            <span className="event-card-location-badge">📍 {event.location}</span>
          )}
          {maxCapacity && (
            <span
              className={`event-card-location-badge ${isFull ? 'full' : ''}`}
              style={{
                backgroundColor: isFull ? 'rgba(239, 68, 68, 0.9)' : 'rgba(23, 23, 23, 0.8)',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              {isFull ? '⛔ Complet' : `🎟️ ${placesLeft ?? maxCapacity} place(s)`}
            </span>
          )}
        </div>
      </div>

      <div className="event-card-body">
        {displayDate && (
          <div className="event-card-meta">
            <span className="event-card-date-badge">{displayDate}</span>
          </div>
        )}

        <h3 className="event-card-title">
          <Link to={`/events/${event.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {event.title}
          </Link>
        </h3>
        <p className="event-card-description">{event.description}</p>

        {event.highlights && Array.isArray(event.highlights) && event.highlights.length > 0 && (
          <div className="event-card-highlights">
            {event.highlights.map((h, i) => (
              <span key={i} className="event-highlight-tag">{h}</span>
            ))}
          </div>
        )}

        {/* Aperçu de la Galerie Photos (Phase P3) */}
        {galleryImages.length > 0 && (
          <div className="event-gallery-preview" style={{ margin: '12px 0 6px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-accent)', fontWeight: 600 }}>
                🖼️ Galerie ({galleryImages.length} photo{galleryImages.length > 1 ? 's' : ''})
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGallery && onOpenGallery(event, 0);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-accent)',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Tout voir →
              </button>
            </div>
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
              {galleryImages.slice(0, 4).map((img, idx) => (
                <div
                  key={img.id || idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGallery && onOpenGallery(event, idx);
                  }}
                  style={{
                    width: '54px',
                    height: '42px',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    flexShrink: 0,
                    border: '1px solid var(--color-border)',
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
              {galleryImages.length > 4 && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGallery && onOpenGallery(event, 4);
                  }}
                  style={{
                    width: '54px',
                    height: '42px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(184, 149, 96, 0.12)',
                    color: 'var(--color-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                    border: '1px solid var(--color-accent-border)',
                  }}
                >
                  +{galleryImages.length - 4}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Footer : Redirection vers la page de détails */}
        <div className="event-card-actions">
          <div className="event-card-action-bar">
            {isRegistered && (
              <span className="event-registered-pill" title="Vous êtes inscrit(e) à cet événement">
                ✓ Déjà inscrit(e)
              </span>
            )}
            <Link
              to={`/events/${event.id}`}
              className="event-btn-details"
              onClick={(e) => e.stopPropagation()}
            >
              <span>Découvrir l'événement</span>
              <span className="btn-arrow">→</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default EventCard;

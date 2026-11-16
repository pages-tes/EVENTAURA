import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import EventCard from '../components/events/EventCard';
import LightboxModal from '../components/events/LightboxModal';
import { PAST_EVENTS } from '../utils/constants';
import { eventService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/events.css';

const FILTER_OPTIONS = ['Tous', 'Culture', 'Social', 'Sport', 'Art'];

function Events() {
  const { user, studentProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDomain = searchParams.get('domain') || 'Tous';

  const [selectedDomain, setSelectedDomain] = useState(initialDomain);
  const [events, setEvents] = useState(PAST_EVENTS);
  const [loading, setLoading] = useState(true);
  const [activeLightbox, setActiveLightbox] = useState(null);

  // Synchronisation du filtre avec l'URL
  useEffect(() => {
    const d = searchParams.get('domain');
    if (d && FILTER_OPTIONS.some((opt) => opt.toLowerCase() === d.toLowerCase())) {
      const match = FILTER_OPTIONS.find((opt) => opt.toLowerCase() === d.toLowerCase());
      setSelectedDomain(match);
    } else if (!d) {
      setSelectedDomain('Tous');
    }
  }, [searchParams]);

  const handleDomainFilter = (domain) => {
    setSelectedDomain(domain);
    if (domain === 'Tous') {
      searchParams.delete('domain');
    } else {
      searchParams.set('domain', domain);
    }
    setSearchParams(searchParams);
  };

  const fetchEvents = useCallback(async () => {
    try {
      const response = await eventService.getAll({ per_page: 20 });
      const list = response.data?.data || response.data;
      if (Array.isArray(list) && list.length > 0) {
        setEvents(list);
      }
    } catch (err) {
      console.log('Chargement via les données locales:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents =
    selectedDomain === 'Tous'
      ? events
      : events.filter((e) => {
          const cat = (e.domain || e.category || '').toLowerCase();
          const target = selectedDomain.toLowerCase();
          return cat.includes(target) || target.includes(cat);
        });

  const membershipStatus = studentProfile?.membership_status || user?.membership_status;

  return (
    <div className="events-page">
      <PageHeader
        title="Nos Événements & Réalisations"
        subtitle="Découvrez les projets phares, voyages, compétitions et actions solidaires qui composent notre parcours."
        breadcrumb="Événements"
      />

      <section className="section">
        <div className="container">

          {/* Bannière informative de statut d'adhésion */}
          {user && user.role !== 'admin' && (
            <div className={`events-membership-banner ${membershipStatus}`}>
              {membershipStatus === 'pending' && (
                <>
                  <div className="banner-icon">⏳</div>
                  <div className="banner-text">
                    <strong>Votre demande d'adhésion est en cours de validation</strong>
                    <p>
                      Conformément au règlement du club, l'inscription aux événements est réservée exclusivement aux étudiants dont l'adhésion a été acceptée par l'administration. Vos droits d'inscription seront débloqués automatiquement dès validation de votre dossier.
                    </p>
                  </div>
                </>
              )}

              {membershipStatus === 'rejected' && (
                <>
                  <div className="banner-icon">❌</div>
                  <div className="banner-text">
                    <strong>Demande d'adhésion non retenue</strong>
                    <p>
                      Votre demande d'adhésion n'a pas été validée pour cette session. L'inscription aux événements est réservée aux membres officiellement approuvés.
                    </p>
                  </div>
                </>
              )}

              {membershipStatus === 'approved' && (
                <>
                  <div className="banner-icon">🎓</div>
                  <div className="banner-text">
                    <strong>Membre Officiel EVENTAURA (Adhésion validée)</strong>
                    <p>
                      Vous avez accès à l'ensemble des événements du club. Cliquez sur « Découvrir l'événement » pour consulter le programme et réserver votre place.
                    </p>
                  </div>
                  <Link to="/dashboard" className="btn btn-outline-white btn-sm" style={{ whiteSpace: 'nowrap' }}>
                    Mes Inscriptions →
                  </Link>
                </>
              )}
            </div>
          )}

          <div className="section-header text-center">
            <span className="section-label">Parcours & Projets</span>
            <h2 className="section-title">Grandes Réalisations</h2>
            <p className="section-subtitle">
              Filtrez par domaine d'action pour explorer nos initiatives à l'ENS Casablanca.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="events-filter-bar">
            {FILTER_OPTIONS.map((domain) => (
              <button
                key={domain}
                className={`filter-btn ${selectedDomain === domain ? 'active' : ''}`}
                onClick={() => handleDomainFilter(domain)}
              >
                {domain}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 'var(--sp-3xl)', color: 'var(--color-text-muted)' }}>
              Chargement des événements...
            </div>
          ) : (
            <div className="events-grid-full">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  user={user}
                  studentProfile={studentProfile}
                  onOpenGallery={(ev, idx) =>
                    setActiveLightbox({
                      images: ev.gallery_images || [],
                      index: idx || 0,
                      title: ev.title,
                    })
                  }
                />
              ))}
            </div>
          )}

          {/* Banner */}
          <div className="events-upcoming-banner">
            <div className="banner-content">
              <h3>Envie de participer à notre prochaine aventure ?</h3>
              <p>
                Rejoignez les équipes d'organisation, partagez vos idées ou participez à nos prochaines 
                initiatives à l'ENS de Casablanca.
              </p>
              {!user ? (
                <Link to="/register" className="btn btn-primary">
                  Rejoindre le club
                </Link>
              ) : (
                <Link to="/contact" className="btn btn-primary">
                  Proposer une idée d'événement
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Galerie Photos (Phase P3) */}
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

export default Events;

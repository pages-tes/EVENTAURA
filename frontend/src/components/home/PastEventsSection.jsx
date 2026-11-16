import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PAST_EVENTS } from '../../utils/constants';
import EventCard from '../events/EventCard';
import { eventService } from '../../services/api';
import '../../styles/past-events.css';

function PastEventsSection() {
  const [events, setEvents] = useState(PAST_EVENTS.slice(0, 4));

  useEffect(() => {
    let isMounted = true;
    const fetchHomeEvents = async () => {
      try {
        const res = await eventService.getAll({ per_page: 4 });
        const list = res.data?.data || res.data;
        if (isMounted && Array.isArray(list) && list.length > 0) {
          setEvents(list.slice(0, 4));
        }
      } catch (err) {
        // En cas d'erreur de connexion, les données de PAST_EVENTS sont conservées
        console.log('Affichage des événements d\'accueil via le cache local.');
      }
    };

    fetchHomeEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="section past-events-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-label">Nos réalisations</span>
          <h2 className="section-title">Événements Précédents</h2>
          <p className="section-subtitle">
            Retour sur les moments forts qui ont marqué l'histoire d'EVENTAURA à l'ENS Casablanca.
          </p>
        </div>

        <div className="past-events-grid">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
            />
          ))}
        </div>

        <div className="past-events-cta text-center" style={{ marginTop: 'var(--sp-3xl)' }}>
          <Link to="/events" className="btn btn-outline-dark">
            Voir tous les événements →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PastEventsSection;

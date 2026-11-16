import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/upcoming-events.css';

function UpcomingEventsSection() {
  return (
    <section className="section upcoming-section">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Perspectives</span>
          <h2 className="section-title">Prochains Rendez-Vous</h2>
          <p className="section-subtitle">
            La programmation de la session 2026-2027 est en cours d'élaboration par le bureau exécutif.
          </p>
        </div>

        <div className="upcoming-content">
          <div className="upcoming-card">
            <div className="upcoming-icon">✨</div>
            <h3 className="upcoming-title">De grands temps forts se préparent</h3>
            <p className="upcoming-text">
              Conférences académiques, résidences artistiques, tournois inter-filières et voyages d'immersion culturelle : rejoignez dès maintenant l'organisation pour participer à la co-création des futurs projets.
            </p>

            <div className="upcoming-features">
              <div className="upcoming-feature">
                <div className="upcoming-feature-icon">🎨</div>
                <span className="upcoming-feature-text">Art</span>
              </div>
              <div className="upcoming-feature">
                <div className="upcoming-feature-icon">📚</div>
                <span className="upcoming-feature-text">Culture</span>
              </div>
              <div className="upcoming-feature">
                <div className="upcoming-feature-icon">⚽</div>
                <span className="upcoming-feature-text">Sport</span>
              </div>
              <div className="upcoming-feature">
                <div className="upcoming-feature-icon">🤝</div>
                <span className="upcoming-feature-text">Social</span>
              </div>
            </div>

            <Link to="/register" className="btn btn-primary btn-lg">
              Rejoindre le club pour participer
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default UpcomingEventsSection;

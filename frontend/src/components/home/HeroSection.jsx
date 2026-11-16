import React from 'react';
import { Link } from 'react-router-dom';
import { CLUB_INFO } from '../../utils/constants';
import '../../styles/hero.css';

function HeroSection() {
  return (
    <section className="hero-editorial">
      <div className="container hero-container">
        {/* Colonne Gauche — Composition Typographique & Identité */}
        <div className="hero-col-text">
          <div className="hero-institution-pill">
            <span className="institution-pill-dot"></span>
            <span>{CLUB_INFO.etablissement} • {CLUB_INFO.universite}</span>
          </div>

          <div className="hero-brand-lockup">
            <span className="hero-club-prefix">CLUB UNIVERSITAIRE OFFICIEL</span>
            <h2 className="hero-club-title">
              EVENT<span className="gold-text">AURA</span>
            </h2>
          </div>

          <h1 className="hero-main-statement">
            Là où chaque événement <br />
            <em className="hero-serif-italic">devient inoubliable.</em>
          </h1>

          {/* Signature officielle mise en exergue */}
          <blockquote className="hero-official-signature">
            « {CLUB_INFO.slogan} »
          </blockquote>

          <p className="hero-editorial-lead">
            Fédérer les talents, stimuler l'expression artistique et valoriser la vie étudiante
            au sein de l'École Normale Supérieure de Casablanca à travers des initiatives d'envergure.
          </p>

          <div className="hero-action-buttons">
            <Link to="/events" className="btn btn-gold-filled btn-lg">
              <span>Découvrir nos événements</span>
              <span className="btn-icon-arrow">→</span>
            </Link>
            <Link to="/register" className="btn btn-charcoal-outline btn-lg">
              <span>Rejoindre EVENTAURA</span>
            </Link>
          </div>

          {/* Baromètre / Métriques d'Impact Institutionnel */}
          <div className="hero-trust-metrics">
            <div className="metric-box">
              <span className="metric-number">04</span>
              <span className="metric-title">Domaines d'action</span>
              <span className="metric-detail">Art • Culture • Sport • Social</span>
            </div>
            <div className="metric-sep"></div>
            <div className="metric-box">
              <span className="metric-number">2025</span>
              <span className="metric-title">Fondation officielle</span>
              <span className="metric-detail">{CLUB_INFO.dateCreation}</span>
            </div>
            <div className="metric-sep"></div>
            <div className="metric-box">
              <span className="metric-number">EVA</span>
              <span className="metric-title">Campus ENS Casa</span>
              <span className="metric-detail">Mandat 2026–2027</span>
            </div>
          </div>
        </div>

        {/* Colonne Droite — Composition Photographique Immersive Asymétrique */}
        <div className="hero-col-visual">
          <div className="hero-visual-frame">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85"
              alt="Étudiants engagés dans la vie universitaire et événementielle"
              className="hero-main-img"
              loading="eager"
            />
            <div className="hero-glass-overlay">
              <div className="glass-badge-inner">
                <span className="glass-badge-kicker">COMMUNAUTÉ ÉTUDIANTE</span>
                <p className="glass-badge-quote">
                  L'excellence collective au service de l'émancipation académique et culturelle.
                </p>
                <div className="glass-badge-footer">
                  <span className="glass-badge-ens">École Normale Supérieure de Casablanca</span>
                </div>
              </div>
            </div>
          </div>

          {/* Image secondaire en incrustation élégante */}
          <div className="hero-sub-visual-card">
            <img
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80"
              alt="Événementiel universitaire d'envergure"
              className="sub-visual-img"
            />
            <div className="sub-visual-caption">
              <strong>Rayonnement 2026–2027</strong>
              <small>Rencontres • Débats • Solidarité</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;

import React from 'react';
import { Link } from 'react-router-dom';
import { CLUB_INFO } from '../../utils/constants';
import '../../styles/club-presentation.css';

function ClubPresentation() {
  return (
    <section className="section club-presentation" id="about-club">
      <div className="container">
        <div className="presentation-grid">
          {/* Visual Column — Composition asymétrique moderne avec cachet institutionnel */}
          <div className="presentation-media-col">
            <div className="presentation-photo-card">
              <img
                src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=85"
                alt="Amphithéâtre et excellence académique à l'ENS Casablanca"
                className="presentation-photo"
                loading="lazy"
              />
              <div className="presentation-floating-stamp">
                <span className="stamp-sigle">{CLUB_INFO.sigle}</span>
                <span className="stamp-text">DEPUIS OCT. 2025</span>
              </div>
            </div>

            <div className="presentation-quote-box">
              <span className="quote-accent-mark">“</span>
              <p className="quote-text">{CLUB_INFO.signature}</p>
              <div className="quote-author-line">
                <span>Bureau Exécutif EVENTAURA</span>
                <span className="quote-dot">•</span>
                <span>Session 2026–2027</span>
              </div>
            </div>
          </div>

          {/* Editorial Column — Texte & Piliers Fondateurs */}
          <div className="presentation-editorial-col">
            <div className="editorial-kicker-wrap">
              <span className="editorial-kicker">PRÉSENTATION DU CLUB</span>
              <span className="editorial-kicker-line"></span>
            </div>

            <h2 className="presentation-headline">
              Une dynamique d'excellence au service de la vie universitaire
            </h2>

            <p className="presentation-lead-text">
              Fondé le <strong>{CLUB_INFO.dateCreation}</strong> au sein de l'
              <strong>{CLUB_INFO.etablissement}</strong> — Université Hassan II de Casablanca,
              le club <strong>{CLUB_INFO.name} ({CLUB_INFO.sigle})</strong> fédère les énergies, les passions
              et les compétences des étudiants pour concevoir des événements d'envergure.
            </p>

            <p className="presentation-desc">
              Qu'il s'agisse de résidences créatives, de colloques académiques, de compétitions sportives
              ou de caravanes humanitaires, notre mission est de catalyser le potentiel de chaque membre
              en créant des espaces d'expression, d'émulation et de partage fraternel.
            </p>

            {/* Grille des 4 Piliers Fondateurs */}
            <div className="presentation-pillars-grid">
              <div className="pillar-item">
                <div className="pillar-top">
                  <span className="pillar-index">01</span>
                  <span className="pillar-title">Date de fondation</span>
                </div>
                <p className="pillar-detail">{CLUB_INFO.dateCreation} à Casablanca</p>
              </div>

              <div className="pillar-item">
                <div className="pillar-top">
                  <span className="pillar-index">02</span>
                  <span className="pillar-title">Tutelle & Campus</span>
                </div>
                <p className="pillar-detail">ENS Casablanca • Univ. Hassan II</p>
              </div>

              <div className="pillar-item">
                <div className="pillar-top">
                  <span className="pillar-index">03</span>
                  <span className="pillar-title">Axes d'action</span>
                </div>
                <p className="pillar-detail">Art, Culture, Sport et Solidarité</p>
              </div>

              <div className="pillar-item">
                <div className="pillar-top">
                  <span className="pillar-index">04</span>
                  <span className="pillar-title">Gouvernance</span>
                </div>
                <p className="pillar-detail">Bureau Exécutif élu • Mandat 2026–2027</p>
              </div>
            </div>

            <div className="presentation-cta-wrap">
              <Link to="/about" className="presentation-link-btn">
                <span>Découvrir l'histoire, la vision et le bureau du club</span>
                <span className="presentation-link-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClubPresentation;

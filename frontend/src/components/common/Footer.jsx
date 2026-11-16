import React from 'react';
import { Link } from 'react-router-dom';
import { CLUB_INFO, NAV_LINKS, DOMAINS } from '../../utils/constants';
import '../../styles/footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-editorial">
      <div className="footer-top-accent"></div>
      
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            
            {/* Col 1 : Identité & Affiliation Institutionnelle */}
            <div className="footer-col-brand">
              <Link to="/" className="footer-brand-logo">
                <span className="brand-monogram">{CLUB_INFO.sigle}</span>
                <span className="brand-name">
                  EVENT<span className="brand-gold">AURA</span>
                </span>
              </Link>

              <p className="footer-slogan">
                « {CLUB_INFO.signature} »
              </p>

              <div className="footer-affiliation-box">
                <span className="affiliation-label">Tutelle Académique</span>
                <strong className="affiliation-school">{CLUB_INFO.etablissement}</strong>
                <span className="affiliation-univ">{CLUB_INFO.universite}</span>
              </div>

              <div className="footer-mandate-badge">
                <span>Mandat Exécutif 2026–2027</span>
              </div>
            </div>

            {/* Col 2 : Navigation Rapide */}
            <div className="footer-col">
              <h4 className="footer-col-title">Navigation</h4>
              <ul className="footer-nav-list">
                {NAV_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="footer-link">
                      <span className="footer-link-bullet">›</span>
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/login" className="footer-link footer-link-member">
                    <span className="footer-link-bullet">★</span>
                    <span>Espace Membre</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3 : Domaines d'Action */}
            <div className="footer-col">
              <h4 className="footer-col-title">Nos Domaines</h4>
              <ul className="footer-domains-list">
                {DOMAINS.map((domain) => (
                  <li key={domain.id}>
                    <Link to={`/events?domain=${domain.name.split(' ')[0]}`} className="footer-domain-link">
                      <span className="domain-pill-icon">{domain.icon}</span>
                      <span className="domain-pill-label">{domain.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 : Coordonnées & Permanence */}
            <div className="footer-col">
              <h4 className="footer-col-title">Contact & Permanence</h4>
              
              <div className="footer-contact-items">
                {/* Email */}
                <div className="footer-contact-entry">
                  <span className="entry-icon">✉️</span>
                  <div>
                    <span className="entry-label">Courriel Officiel</span>
                    <a href={`mailto:${CLUB_INFO.email}`} className="entry-link">
                      {CLUB_INFO.email}
                    </a>
                  </div>
                </div>

                {/* Téléphones */}
                <div className="footer-contact-entry">
                  <span className="entry-icon">📞</span>
                  <div>
                    <span className="entry-label">Lignes Directes</span>
                    <div className="footer-phones-wrap">
                      {CLUB_INFO.phones.map((phone, idx) => (
                        <a key={idx} href={phone.tel} className="footer-phone-tag">
                          {phone.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Adresse */}
                <div className="footer-contact-entry">
                  <span className="entry-icon">📍</span>
                  <div>
                    <span className="entry-label">Localisation</span>
                    <span className="entry-text">{CLUB_INFO.adresse}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Barre Inférieure Légale */}
      <div className="footer-bottom-bar">
        <div className="container">
          <div className="footer-bottom-flex">
            <p className="footer-copy-text">
              © 2026–{currentYear} <strong>{CLUB_INFO.name}</strong> ({CLUB_INFO.sigle}). Tous droits réservés.
            </p>
            <div className="footer-bottom-badges">
              <span className="academic-seal">ENS Casablanca</span>
              <span className="seal-sep">•</span>
              <span className="academic-seal">Université Hassan II de Casablanca</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

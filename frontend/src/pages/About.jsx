import React from 'react';
import PageHeader from '../components/common/PageHeader';
import { CLUB_INFO, VALUES, EXECUTIVE_OFFICERS, ACTIVITY_POLES } from '../utils/constants';
import '../styles/about.css';

function About() {
  return (
    <div className="about-page">
      <PageHeader
        title="Le Club EVENTAURA"
        subtitle="Histoire, vision prospective et gouvernance de la première communauté événementielle de l'ENS Casablanca."
        breadcrumb="Le Club"
      />

      {/* Section 1 : Genèse & Présentation Officielle */}
      <section className="section about-intro-section">
        <div className="container">
          <div className="about-intro-grid">
            <div className="about-intro-text">
              <span className="editorial-badge">Genèse & Fondation</span>
              <h2 className="editorial-heading">
                Une impulsion née au cœur de l'ENS Casablanca
              </h2>
              <div className="editorial-divider"></div>
              
              <p className="editorial-lead">
                Fondé le <strong>{CLUB_INFO.dateCreation}</strong> par une assemblée d'étudiants passionnés, 
                <strong> {CLUB_INFO.name}</strong> ({CLUB_INFO.sigle}) s'est donné pour vocation de transformer 
                l'expérience universitaire au sein de l'<strong>{CLUB_INFO.etablissement}</strong> (Université Hassan II de Casablanca).
              </p>
              
              <p className="editorial-paragraph">
                Sous la devise intemporelle <em>« {CLUB_INFO.signature} »</em>, le club fédère 
                l'énergie, la curiosité et l'ambition de futures générations d'enseignants et de cadres. 
                Nous structurons nos initiatives autour de quatre piliers fondamentaux : 
                <strong> l'Art, la Culture, le Sport et la Solidarité sociale</strong>.
              </p>

              <div className="about-metrics-strip">
                <div className="about-metric-item">
                  <span className="about-metric-label">Fondation</span>
                  <span className="about-metric-val">{CLUB_INFO.dateCreation}</span>
                </div>
                <div className="about-metric-item">
                  <span className="about-metric-label">Sigle Officiel</span>
                  <span className="about-metric-val">{CLUB_INFO.sigle}</span>
                </div>
                <div className="about-metric-item">
                  <span className="about-metric-label">Établissement</span>
                  <span className="about-metric-val">ENS Casablanca</span>
                </div>
                <div className="about-metric-item">
                  <span className="about-metric-label">Affiliation</span>
                  <span className="about-metric-val">Univ. Hassan II</span>
                </div>
              </div>
            </div>

            <div className="about-intro-visual">
              <div className="about-visual-frame">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
                  alt="Étudiants de l'ENS Casablanca en action"
                  className="about-visual-img"
                  loading="lazy"
                />
                <div className="about-visual-overlay"></div>
                <div className="about-visual-badge">
                  <span className="badge-mandate">Mandat 2026–2027</span>
                  <span className="badge-club">{CLUB_INFO.name}</span>
                </div>
              </div>
              <div className="about-quote-card">
                <span className="quote-icon">“</span>
                <p className="quote-text">{CLUB_INFO.signature}</p>
                <span className="quote-author">Charte Fondatrice • 06 Octobre 2025</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 : Mission & Vision Stratégique */}
      <section className="section about-mv-section">
        <div className="container">
          <div className="section-header text-center">
            <span className="editorial-badge">Cap & Engagement</span>
            <h2 className="section-title">Notre Mission & Notre Vision</h2>
            <p className="section-subtitle">
              Une ambition affirmée pour façonner un écosystème étudiant inspirant, solidaire et formateur.
            </p>
          </div>

          <div className="about-mv-grid">
            <div className="about-mv-card">
              <div className="about-mv-icon-wrapper">
                <span className="mv-icon-symbol">🎯</span>
              </div>
              <span className="about-mv-tag">Orientation 01</span>
              <h3 className="about-mv-title">Notre Mission</h3>
              <p className="about-mv-desc">
                Concevoir, financer et exécuter des projets événementiels d'envergure qui subliment les talents 
                individuels et renforcent la cohésion étudiante. Nous offrons une tribune d'apprentissage actif en 
                management de projet, leadership civique, prise de parole publique et engagement humanitaire concret.
              </p>
              <ul className="about-mv-bullets">
                <li>Production d'événements culturels et compétitions sportives majeures</li>
                <li>Développement des compétences transversales et du réseau professionnel</li>
                <li>Actions de solidarité citoyenne à Casablanca et en milieu rural</li>
              </ul>
            </div>

            <div className="about-mv-card about-mv-card--highlight">
              <div className="about-mv-icon-wrapper">
                <span className="mv-icon-symbol">👁️</span>
              </div>
              <span className="about-mv-tag">Orientation 02</span>
              <h3 className="about-mv-title">Notre Vision</h3>
              <p className="about-mv-desc">
                S'imposer durablement comme le club universitaire de référence au sein de l'Université Hassan II 
                de Casablanca et un pôle d'attractivité associatif reconnu à l'échelle nationale pour son excellence 
                organisationnelle, sa rigueur éthique et son impact sociétal positif.
              </p>
              <ul className="about-mv-bullets">
                <li>Label d'excellence associative auprès des instances universitaires</li>
                <li>Partenariats pérennes avec les institutions culturelles et sportives</li>
                <li>Transmission intergénérationnelle et pérennité des acquis</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 : Valeurs Fondamentales */}
      <section className="section about-values-section">
        <div className="container">
          <div className="section-header text-center">
            <span className="editorial-badge">Éthique & Piliers</span>
            <h2 className="section-title">Nos Valeurs Fondamentales</h2>
            <p className="section-subtitle">
              Les principes qui guident chaque délibération, chaque projet et chaque prise de parole.
            </p>
          </div>

          <div className="about-values-grid">
            {VALUES.map((val, idx) => (
              <div key={idx} className="about-value-card">
                <div className="about-value-top">
                  <span className="about-value-num">0{idx + 1}</span>
                  <div className="about-value-icon">{val.icon}</div>
                </div>
                <h4 className="about-value-title">{val.title}</h4>
                <p className="about-value-desc">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4 : Bureau Exécutif 2026-2027 */}
      <section className="section about-governance-section">
        <div className="container">
          <div className="section-header text-center">
            <span className="editorial-badge">Gouvernance Officielle</span>
            <h2 className="section-title">Bureau Exécutif 2026–2027</h2>
            <p className="section-subtitle">
              L'équipe dirigeante élue pour coordonner la stratégie, veiller au respect des statuts et animer la vie du club.
            </p>
          </div>

          {/* Officiers Dirigeants (4 postes clés) */}
          <div className="board-officers-grid">
            {EXECUTIVE_OFFICERS.map((officer, index) => (
              <div key={index} className="officer-card">
                <div className="officer-card-accent"></div>
                <div className="officer-avatar-box">
                  <span className="officer-avatar-icon">{officer.icon}</span>
                </div>
                <span className="officer-role-label">{officer.role}</span>
                <h3 className="officer-name">{officer.name}</h3>
                <div className="officer-mandate-pill">{officer.mandate}</div>
                <span className="officer-entity">ENS Casablanca • UH2C</span>
              </div>
            ))}
          </div>

          {/* Responsables des Pôles Spécialisés */}
          <div className="poles-header-block">
            <span className="editorial-badge">Pôles d'Action Spécialisés</span>
            <h3 className="poles-heading">Commissions & Coordination de Projets</h3>
            <p className="poles-subheading">
              Les coordinateurs opérationnels qui mènent au quotidien les projets phares de chaque domaine.
            </p>
          </div>

          <div className="about-poles-grid">
            {ACTIVITY_POLES.map((pole, index) => (
              <div key={index} className="about-pole-card">
                <div className="pole-card-top">
                  <div className="pole-icon-box">{pole.icon}</div>
                  <div>
                    <h4 className="pole-name">{pole.pole}</h4>
                    <span className="pole-leads-count">
                      {pole.members.length} Responsable{pole.members.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <p className="pole-role-description">{pole.description}</p>
                
                <div className="pole-leads-wrapper">
                  <span className="pole-leads-label">Responsables nommés :</span>
                  <div className="pole-leads-list">
                    {pole.members.map((member, mIdx) => (
                      <div key={mIdx} className="pole-lead-item">
                        <span className="pole-lead-bullet">◆</span>
                        <strong className="pole-lead-name">{member}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Carte d'accréditation institutionnelle */}
          <div className="institutional-endorsement-card">
            <div className="endorsement-content">
              <span className="endorsement-tag">Cadre Universitaire Officiel</span>
              <h3 className="endorsement-title">
                Accrédité par l'École Normale Supérieure de Casablanca
              </h3>
              <p className="endorsement-text">
                EVENTAURA opère sous la tutelle de l'ENS Casablanca, institution constitutive de l'Université Hassan II. 
                Toutes nos manifestations respectent rigoureusement les directives administratives, 
                le calendrier universitaire et la charte de la vie étudiante.
              </p>
              <div className="endorsement-signatures">
                <div className="endorsement-sign-item">
                  <strong>Établissement de rattachement</strong>
                  <span>ENS Casablanca — Route d'El Jadida</span>
                </div>
                <div className="endorsement-sign-item">
                  <strong>Université de tutelle</strong>
                  <span>Université Hassan II de Casablanca</span>
                </div>
                <div className="endorsement-sign-item">
                  <strong>Contact permanent</strong>
                  <span>eventauraensiens@gmail.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;

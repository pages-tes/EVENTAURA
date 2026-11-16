import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/domains.css';

const DOMAIN_CARDS = [
  {
    id: 1,
    tag: '01',
    category: 'Art',
    name: 'Art & Créativité',
    subtitle: 'Arts plastiques, théâtre, photographie & design',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=85',
    description: 'Espace d\'expression libre et d\'expérimentation esthétique. Organisation d\'ateliers de peinture, expositions éphémères, représentations théâtrales et concours visuels.',
    highlights: ['Atelier Peinture', 'Scène Ouverte', 'Concours Photo'],
  },
  {
    id: 2,
    tag: '02',
    category: 'Culture',
    name: 'Culture & Expression Artistique',
    subtitle: 'Conférences, débats, littérature & patrimoine',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=85',
    description: 'Valorisation du patrimoine intellectuel et interculturel. Cycles de conférences, cafés littéraires, projections-débats et rencontres avec des figures académiques et culturelles.',
    highlights: ['AURA DAY', 'Café Littéraire', 'Ciné-Club ENS'],
  },
  {
    id: 3,
    tag: '03',
    category: 'Sport',
    name: 'Sport & Activités Physiques',
    subtitle: 'Tournois inter-filières, plein air & dépassement',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=85',
    description: 'Promotion du dépassement de soi, de la cohésion d\'équipe et du bien-être physique à travers des compétitions sportives universitaires et des sorties de plein air.',
    highlights: ['AURA GAME', 'Tournoi Football', 'Randonnée Atlas'],
  },
  {
    id: 4,
    tag: '04',
    category: 'Social',
    name: 'Action Sociale & Solidarité',
    subtitle: 'Bénévolat, caravanes citoyennes & entraide',
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=85',
    description: 'Incarner les valeurs de générosité et de responsabilité sociétale. Distribution de repas de Ftour lors du Ramadan, caravanes caritatives et actions de soutien aux communautés.',
    highlights: ['Distribution Ftour', 'Caravane Solidaire', 'Tutorat Citoyen'],
  },
];

function DomainsSection() {
  return (
    <section className="section domains-section" id="domaines">
      <div className="container">
        <div className="section-header-editorial">
          <div className="section-kicker">DOMAINES D'ACTION</div>
          <h2 className="section-title-editorial">
            Quatre Piliers au Cœur de Notre Engagement
          </h2>
          <p className="section-subtitle-editorial">
            Chaque pôle thématique incarne une facette de l'excellence étudiante à l'ENS Casablanca,
            offrant des projets concrets et un cadre d'épanouissement collectif.
          </p>
        </div>

        <div className="domains-grid">
          {DOMAIN_CARDS.map((domain) => (
            <div key={domain.id} className="domain-card-editorial">
              <div className="domain-media-wrap">
                <img
                  src={domain.image}
                  alt={domain.name}
                  className="domain-img"
                  loading="lazy"
                />
                <div className="domain-badge-number">{domain.tag}</div>
                <div className="domain-category-pill">{domain.category}</div>
              </div>

              <div className="domain-content-wrap">
                <h3 className="domain-card-name">{domain.name}</h3>
                <span className="domain-card-subtitle">{domain.subtitle}</span>
                <p className="domain-card-summary">{domain.description}</p>

                <div className="domain-card-tags">
                  {domain.highlights.map((h, i) => (
                    <span key={i} className="domain-micro-pill">
                      {h}
                    </span>
                  ))}
                </div>

                <div className="domain-action-footer">
                  <Link to={`/events?domain=${domain.category}`} className="domain-explore-link">
                    <span>Explorer les activités</span>
                    <span className="domain-arrow">→</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="domains-full-cta">
          <Link to="/domains" className="btn btn-charcoal-outline">
            Découvrir en détail nos 4 domaines d'action →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DomainsSection;

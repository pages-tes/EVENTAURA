import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import '../styles/domains.css';

const DOMAIN_DETAILS = [
  {
    id: 'art',
    category: 'Art',
    tag: 'Pôle 01',
    name: 'Art & Créativité',
    headline: 'Libérer l’imagination et sublimer la sensibilité esthétique',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85',
    description: `Le pôle Art & Créativité offre un espace privilégié d'émulation artistique sur le campus de l'ENS Casablanca. Il encourage chaque étudiant à explorer de nouveaux médiums d'expression visuelle, plastique et scénique, en valorisant l'audace et l'authenticité.`,
    missions: [
      'Ateliers pratiques de peinture, dessin, gravure et techniques mixtes',
      'Expositions éphémères et scénographies événementielles',
      'Concours photographiques valorisant le patrimoine et le regard étudiant',
      'Représentations théâtrales et performances de création libre',
    ],
    upcoming: 'Atelier de Peinture & Scène Ouverte',
  },
  {
    id: 'culture',
    category: 'Culture',
    tag: 'Pôle 02',
    name: 'Culture & Expression Artistique',
    headline: 'Éveiller l’esprit critique et célébrer la diversité culturelle',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=85',
    description: `Véritable carrefour intellectuel et citoyen, le pôle Culture promeut le dialogue, la lecture, le débat d'idées et l'ouverture interculturelle. Il tisse des liens profonds entre les exigences de la formation universitaire et les grands enjeux contemporains.`,
    missions: [
      'Organisation de l\'AURA DAY, journée festive et culturelle annuelle du club',
      'Cafés littéraires et cercles d\'échange autour d\'œuvres marquantes',
      'Ciné-club universitaire suivi de débats thématiques animés',
      'Colloques et rencontres avec des intellectuels, chercheurs et artistes',
    ],
    upcoming: 'AURA DAY — Journée d\'intégration & colloque',
  },
  {
    id: 'sport',
    category: 'Sport',
    tag: 'Pôle 03',
    name: 'Sport & Activités Physiques',
    headline: 'Cultiver l’effort, le fair-play et la cohésion d’équipe',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=85',
    description: `Le dynamisme physique et l'esprit sportif sont essentiels à l'équilibre académique. Ce pôle impulse une dynamique sportive stimulante à travers des tournois compétitifs inter-filières et des sorties nature propices au ressourcement.`,
    missions: [
      'Tournois AURA GAME : football, basketball, volley-ball et sports collectifs',
      'Olympiades inter-filières et challenges d\'athlétisme universitaire',
      'Voyages et randonnées en montagne (Moyen Atlas, Ifrane, Michlifen, Azrou)',
      'Sessions d\'initiation et ateliers de bien-être physique et mental',
    ],
    upcoming: 'AURA GAME & Voyage au Moyen Atlas',
  },
  {
    id: 'social',
    category: 'Social',
    tag: 'Pôle 04',
    name: 'Action Sociale & Solidarité',
    headline: 'Mettre l’énergie étudiante au service de l’intérêt général',
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=85',
    description: `Ancré dans les valeurs fondamentales de générosité, de fraternité et de civisme, le pôle Action Sociale déploie des projets humanitaires concrets à Casablanca et dans les régions périphériques afin d'apporter un soutien direct aux plus vulnérables.`,
    missions: [
      'Distribution de repas complets de Ftour durant le mois sacré de Ramadan',
      'Caravanes humanitaires d\'aide médicale et de vêtements en zones rurales',
      'Actions de soutien scolaire et de tutorat bénévole pour les écoliers',
      'Campagnes de sensibilisation écologique et de don du sang',
    ],
    upcoming: 'Action Solidaire : Distribution de Ftour & Caravane',
  },
];

function Domains() {
  return (
    <div className="domains-page">
      <PageHeader
        title="Nos Domaines d'Action"
        subtitle="Quatre pôles d'excellence structurant l'ensemble des initiatives événementielles, créatives et solidaires du club EVENTAURA."
        breadcrumb="Nos Domaines"
      />

      <section className="section" style={{ backgroundColor: '#FAF9F6', padding: '4rem 0 6rem' }}>
        <div className="container" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
            {DOMAIN_DETAILS.map((domain, index) => {
              const isEven = index % 2 === 1;

              return (
                <article
                  key={domain.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--color-border)',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
                    display: 'grid',
                    gridTemplateColumns: isEven ? '1.1fr 0.9fr' : '0.9fr 1.1fr',
                  }}
                >
                  <div
                    style={{
                      order: isEven ? 2 : 1,
                      position: 'relative',
                      minHeight: '340px',
                    }}
                  >
                    <img
                      src={domain.image}
                      alt={domain.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '20px',
                        left: '20px',
                        background: 'rgba(23, 23, 23, 0.85)',
                        color: 'var(--color-accent)',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        border: '1px solid rgba(184, 149, 96, 0.4)',
                      }}
                    >
                      {domain.tag}
                    </div>
                  </div>

                  <div
                    style={{
                      order: isEven ? 1 : 2,
                      padding: '2.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.74rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        fontWeight: 700,
                        color: 'var(--color-accent)',
                        marginBottom: '6px',
                      }}
                    >
                      {domain.category} • ENS CASABLANCA
                    </span>
                    <h2
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '2rem',
                        margin: '0 0 8px 0',
                        color: 'var(--color-text)',
                      }}
                    >
                      {domain.name}
                    </h2>
                    <p
                      style={{
                        fontStyle: 'italic',
                        color: '#666',
                        fontSize: '0.96rem',
                        marginBottom: '1rem',
                      }}
                    >
                      {domain.headline}
                    </p>
                    <p style={{ fontSize: '0.92rem', color: '#444', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                      {domain.description}
                    </p>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <strong style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text)' }}>
                        Actions & Missions Clés :
                      </strong>
                      <ul style={{ margin: '8px 0 0 16px', padding: 0, fontSize: '0.86rem', color: '#555', lineHeight: 1.6 }}>
                        {domain.missions.map((m, idx) => (
                          <li key={idx} style={{ marginBottom: '4px' }}>{m}</li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <Link
                        to={`/events?domain=${domain.category}`}
                        className="btn btn-gold-filled btn-sm"
                        style={{ padding: '8px 18px' }}
                      >
                        Voir les événements {domain.category} →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bandeau d'engagement */}
          <div
            style={{
              marginTop: '5rem',
              backgroundColor: '#171717',
              borderRadius: '20px',
              padding: '3rem 2.5rem',
              color: '#FAF9F6',
              textAlign: 'center',
              border: '1px solid var(--color-accent)',
              boxShadow: '0 16px 40px rgba(0,0,0,0.15)',
            }}
          >
            <span
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--color-accent)',
                fontWeight: 700,
                display: 'block',
                marginBottom: '8px',
              }}
            >
              ENGAGEMENT ÉTUDIANT 2026–2027
            </span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', margin: '0 0 1rem 0' }}>
              Vous souhaitez proposer un projet ou rejoindre un pôle ?
            </h3>
            <p style={{ maxWidth: '640px', margin: '0 auto 2rem', color: '#cccccc', lineHeight: 1.6 }}>
              Chaque adhérent d'EVENTAURA a la possibilité de s'investir activement dans l'organisation
              de nos rendez-vous, d'acquérir des compétences de gestion de projet et de faire rayonner l'ENS Casablanca.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-gold-filled">
                Rejoindre le club
              </Link>
              <Link to="/contact" className="btn btn-charcoal-outline" style={{ color: '#fff', borderColor: '#444' }}>
                Proposer une idée de projet
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Domains;


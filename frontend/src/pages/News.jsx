import React, { useState, useEffect } from 'react';
import PageHeader from '../components/common/PageHeader';
import { CLUB_INFO, getImageUrl } from '../utils/constants';
import { announcementService } from '../services/api';
import { Link } from 'react-router-dom';
import '../styles/news.css';

const DEFAULT_FEATURED = {
  id: 'featured-1',
  tag: 'COMMUNIQUÉ OFFICIEL',
  date: 'Session Universitaire 2026–2027',
  title: 'Ouverture des Inscriptions et Lancement de la Nouvelle Saison EVENTAURA',
  content: `Le Bureau Exécutif du club EVENTAURA a le plaisir d'annoncer l'ouverture officielle de la campagne d'adhésion pour l'année universitaire 2026–2027 à l'École Normale Supérieure de Casablanca.

Cette nouvelle session sera rythmée par la 2ème édition d'AURA DAY, des ateliers artistiques immersifs, le grand tournoi multisports AURA GAME et les caravanes de solidarité citoyenne. Tous les étudiants de l'ENS Casablanca sont invités à déposer leur demande d'adhésion en ligne afin de prendre part activement aux projets du club.`,
  image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85',
  author: 'Bureau Exécutif EVENTAURA',
};

function News() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await announcementService.getAll({ per_page: 20 });
        const list = response.data?.data || response.data;
        if (Array.isArray(list) && list.length > 0) {
          const formatted = list.map((item, index) => ({
            id: item.id,
            tag: index === 0 ? 'À la Une' : 'Communiqué',
            date: item.publication_date
              ? new Date(item.publication_date).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : 'Récent',
            title: item.title,
            content: item.content,
            image: item.image_url || (item.image ? getImageUrl(item.image) : null),
            author: 'Bureau Exécutif EVA',
          }));
          setAnnouncements(formatted);
        }
      } catch (err) {
        console.log('Chargement via données de secours:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  // Déterminer l'article à la Une (premier élément reçu ou article par défaut)
  const featured = announcements.length > 0 ? announcements[0] : DEFAULT_FEATURED;
  const regularNews = announcements.length > 1 ? announcements.slice(1) : [];

  return (
    <div className="news-page">
      <PageHeader
        title="Journal & Actualités Officielles"
        subtitle="Communiqués du bureau exécutif, annonces des grandes manifestations et chroniques de la vie étudiante à l'ENS Casablanca."
        breadcrumb="Actualités"
      />

      <section className="section" style={{ padding: '3.5rem 0 6rem' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
              Chargement des actualités en cours...
            </div>
          ) : (
            <>
              {/* ======================================================== */}
              {/* Grande Actualité « À la Une » (Featured Editorial)       */}
              {/* ======================================================== */}
              {featured && (
                <article className="news-featured-card">
                  <div className="news-featured-media">
                    <img
                      src={
                        featured.image ||
                        'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=85'
                      }
                      alt={featured.title}
                      className="news-featured-img"
                    />
                    <div className="news-featured-kicker">
                      <span className="featured-star">★</span>
                      <span>{featured.tag || 'À LA UNE'}</span>
                    </div>
                  </div>

                  <div className="news-featured-body">
                    <div className="news-meta-line">
                      <span className="news-date-pill">📅 {featured.date}</span>
                      <span className="news-author-pill">🏛️ {featured.author || 'Bureau Exécutif'}</span>
                    </div>

                    <h2 className="news-featured-title">{featured.title}</h2>

                    <p className="news-featured-excerpt">{featured.content}</p>

                    <div className="news-featured-footer">
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(featured)}
                        className="btn btn-gold-filled btn-sm"
                      >
                        <span>Lire le communiqué complet</span>
                        <span>→</span>
                      </button>
                      <Link to="/register" className="btn-link-subtle">
                        Rejoindre le club pour participer
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* ======================================================== */}
              {/* Grille Éditoriale des Autres Actualités                  */}
              {/* ======================================================== */}
              <div className="news-section-divider">
                <span className="divider-label">TOUS LES COMMUNIQUÉS & ANNONCES</span>
                <span className="divider-line"></span>
              </div>

              {regularNews.length > 0 ? (
                <div className="news-editorial-grid">
                  {regularNews.map((news) => (
                    <article key={news.id} className="news-grid-card">
                      <div className="news-card-thumbnail">
                        <img
                          src={
                            news.image ||
                            'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
                          }
                          alt={news.title}
                          loading="lazy"
                        />
                        <span className="news-card-tag">{news.tag}</span>
                      </div>

                      <div className="news-card-content">
                        <div className="news-card-date">📅 {news.date}</div>
                        <h3 className="news-card-heading">{news.title}</h3>
                        <p className="news-card-snippet">{news.content}</p>

                        <div className="news-card-bottom">
                          <button
                            type="button"
                            onClick={() => setSelectedArticle(news)}
                            className="news-read-more-btn"
                          >
                            <span>Lire l'article</span>
                            <span>→</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                /* Fallback élégant avec communiqués institutionnels */
                <div className="news-editorial-grid">
                  <article className="news-grid-card">
                    <div className="news-card-thumbnail">
                      <img
                        src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"
                        alt="Préparation AURA DAY"
                        loading="lazy"
                      />
                      <span className="news-card-tag">Événementiel</span>
                    </div>
                    <div className="news-card-content">
                      <div className="news-card-date">📅 Saison 2026–2027</div>
                      <h3 className="news-card-heading">
                        Préparation de la 2ème édition de « AURA DAY »
                      </h3>
                      <p className="news-card-snippet">
                        Après le retentissant succès de la première édition, les commissions événementielles
                        et artistiques préparent le grand retour de la journée d'intégration de l'ENS Casablanca.
                      </p>
                      <div className="news-card-bottom">
                        <Link to="/events" className="news-read-more-btn">
                          <span>Voir le programme</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </article>

                  <article className="news-grid-card">
                    <div className="news-card-thumbnail">
                      <img
                        src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=800&q=80"
                        alt="Action solidaire Ramadan"
                        loading="lazy"
                      />
                      <span className="news-card-tag">Solidarité</span>
                    </div>
                    <div className="news-card-content">
                      <div className="news-card-date">📅 Prochainement</div>
                      <h3 className="news-card-heading">
                        Lancement de la Caravane Solidaire & Distribution de Ftour
                      </h3>
                      <p className="news-card-snippet">
                        Fidèle aux valeurs de fraternité et de partage de l'ENS Casablanca, le club prépare
                        sa grande action de distribution de paniers de Ftour pour les étudiants et familles dans le besoin.
                      </p>
                      <div className="news-card-bottom">
                        <Link to="/about" className="news-read-more-btn">
                          <span>Découvrir nos valeurs</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </article>

                  <article className="news-grid-card">
                    <div className="news-card-thumbnail">
                      <img
                        src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80"
                        alt="Tournois sportifs AURA GAME"
                        loading="lazy"
                      />
                      <span className="news-card-tag">Sport</span>
                    </div>
                    <div className="news-card-content">
                      <div className="news-card-date">📅 Printemps 2027</div>
                      <h3 className="news-card-heading">
                        AURA GAME : Compétitions sportives inter-filières
                      </h3>
                      <p className="news-card-snippet">
                        Football, basketball et défis d'athlétisme : les inscriptions des équipes pour la
                        nouvelle saison des tournois sportifs universitaires ouvriront très prochainement.
                      </p>
                      <div className="news-card-bottom">
                        <Link to="/events" className="news-read-more-btn">
                          <span>Détails de l'événement</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ======================================================== */}
      {/* Modal de Lecture Confortable du Communiqué               */}
      {/* ======================================================== */}
      {selectedArticle && (
        <div
          className="article-reader-backdrop"
          onClick={() => setSelectedArticle(null)}
        >
          <div className="article-reader-modal" onClick={(e) => e.stopPropagation()}>
            <div className="article-reader-header">
              <span className="reader-kicker">COMMUNIQUÉ OFFICIEL • EVENTAURA</span>
              <button
                type="button"
                className="article-reader-close"
                onClick={() => setSelectedArticle(null)}
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <div className="article-reader-body">
              {selectedArticle.image && (
                <div className="reader-cover-wrap">
                  <img src={selectedArticle.image} alt={selectedArticle.title} />
                </div>
              )}

              <div className="reader-meta-row">
                <span>📅 {selectedArticle.date}</span>
                <span>🏛️ {selectedArticle.author || 'Bureau Exécutif EVA'}</span>
                <span>📍 ENS Casablanca</span>
              </div>

              <h2 className="reader-title">{selectedArticle.title}</h2>

              <div className="reader-content">
                {selectedArticle.content.split('\n\n').map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              <div className="reader-official-signoff">
                <div className="signoff-seal">EVA</div>
                <div>
                  <strong>Bureau Exécutif EVENTAURA</strong>
                  <p>École Normale Supérieure de Casablanca • Université Hassan II</p>
                  <small>« {CLUB_INFO.signature} »</small>
                </div>
              </div>
            </div>

            <div className="article-reader-footer">
              <button
                type="button"
                className="btn btn-charcoal-outline btn-sm"
                onClick={() => setSelectedArticle(null)}
              >
                Fermer la lecture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default News;

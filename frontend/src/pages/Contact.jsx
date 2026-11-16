import React, { useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import { CLUB_INFO } from '../utils/constants';
import { contactService } from '../services/api';
import '../styles/contact.css';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'Renseignement général',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await contactService.send({
        name: formData.name,
        email: formData.email,
        category: formData.category,
        subject: formData.subject,
        message: formData.message,
      });

      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        category: 'Renseignement général',
        subject: '',
        message: '',
      });
      setTimeout(() => setSubmitted(false), 7000);
    } catch (err) {
      if (err.response?.data?.errors) {
        const msgs = Object.values(err.response.data.errors).flat();
        setError(msgs.join(' '));
      } else {
        setError(
          err.response?.data?.message ||
            "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer ou utiliser nos coordonnées directes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <PageHeader
        title="Contactez EVENTAURA"
        subtitle="Une question sur nos activités, un projet de partenariat ou une demande d'adhésion ? Notre équipe est à votre écoute."
        breadcrumb="Contact"
      />

      <section className="section contact-section">
        <div className="container">
          <div className="contact-layout-grid">
            
            {/* Colonne Gauche : Coordonnées Officielles & Cadre */}
            <div className="contact-details-col">
              <span className="editorial-badge">Permanence & Échanges</span>
              <h2 className="contact-col-heading">Coordonnées Officielles</h2>
              <p className="contact-col-lead">
                Le secrétariat d'EVENTAURA assure une permanence dédiée aux étudiants, enseignants et partenaires 
                au sein du campus de l'École Normale Supérieure de Casablanca.
              </p>

              {/* 3 Cartes de Contact Rapide */}
              <div className="contact-cards-container">
                {/* 1. Email */}
                <div className="contact-pill-card">
                  <div className="contact-pill-icon-box">
                    <span>✉️</span>
                  </div>
                  <div className="contact-pill-text">
                    <span className="contact-pill-label">Adresse Électronique Officielle</span>
                    <a href={`mailto:${CLUB_INFO.email}`} className="contact-pill-value link-highlight">
                      {CLUB_INFO.email}
                    </a>
                  </div>
                </div>

                {/* 2. Téléphones */}
                <div className="contact-pill-card">
                  <div className="contact-pill-icon-box">
                    <span>📞</span>
                  </div>
                  <div className="contact-pill-text">
                    <span className="contact-pill-label">Lignes Téléphoniques Officielles</span>
                    <div className="contact-phones-row">
                      {CLUB_INFO.phones.map((phone, idx) => (
                        <a key={idx} href={phone.tel} className="contact-phone-badge">
                          <span className="phone-bullet">●</span> {phone.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. Campus & Adresse */}
                <div className="contact-pill-card">
                  <div className="contact-pill-icon-box">
                    <span>📍</span>
                  </div>
                  <div className="contact-pill-text">
                    <span className="contact-pill-label">Localisation Institutionnelle</span>
                    <strong className="contact-pill-value">
                      {CLUB_INFO.etablissement} — {CLUB_INFO.adresse}
                    </strong>
                    <span className="contact-pill-sub">{CLUB_INFO.universite}</span>
                  </div>
                </div>
              </div>

              {/* Encadré Boîte à Idées & Permanence */}
              <div className="contact-institutional-box">
                <div className="institutional-box-badge">💡 Boîte à Idées & Projets Étudiants</div>
                <h4>Vous portez une initiative ?</h4>
                <p>
                  Qu'il s'agisse d'un tournoi sportif inter-filières, d'un atelier artistique ou d'une caravane solidaire, 
                  notre bureau exécutif étudie chaque proposition avec la plus grande bienveillance.
                </p>
                <div className="institutional-meta">
                  <span>Permanence : Local Associatif ENS Casablanca</span>
                  <span>Réunion hebdomadaire : Chaque Mercredi après-midi</span>
                </div>
              </div>
            </div>

            {/* Colonne Droite : Formulaire Éditorial */}
            <div className="contact-form-col">
              <div className="contact-form-wrapper">
                <div className="contact-form-header">
                  <span className="form-legend-badge">Formulaire de Contact</span>
                  <h3 className="form-main-title">Transmettez votre message</h3>
                  <p className="form-main-desc">
                    Complétez les informations requises. Notre secrétaire général vous apportera une réponse sous 48 heures ouvrées.
                  </p>
                </div>

                {submitted && (
                  <div className="contact-brand-alert success">
                    <div className="alert-symbol">✓</div>
                    <div className="alert-body">
                      <strong>Message transmis avec succès !</strong>
                      <p>Votre message a été enregistré dans notre registre officiel. Un coordinateur d'EVENTAURA prendra contact avec vous rapidement.</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="contact-brand-alert error">
                    <div className="alert-symbol">⚠️</div>
                    <div className="alert-body">
                      <strong>Vérification requise :</strong>
                      <p>{error}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="editorial-contact-form">
                  <div className="form-grid-2">
                    <div className="editorial-form-group">
                      <label htmlFor="name" className="editorial-form-label">
                        Nom complet <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        placeholder="Ex: Sarah Benali"
                        value={formData.name}
                        onChange={handleChange}
                        className="editorial-form-input"
                      />
                    </div>

                    <div className="editorial-form-group">
                      <label htmlFor="email" className="editorial-form-label">
                        Adresse e-mail <span className="req">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        placeholder="Ex: sarah.benali@etu.ens.ac.ma"
                        value={formData.email}
                        onChange={handleChange}
                        className="editorial-form-input"
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="editorial-form-group">
                      <label htmlFor="category" className="editorial-form-label">
                        Objet de la démarche <span className="req">*</span>
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="editorial-form-select"
                      >
                        <option value="Renseignement général">Renseignement général</option>
                        <option value="Demande d'adhésion">Demande d'adhésion</option>
                        <option value="Partenariat & Sponsoring">Partenariat & Sponsoring</option>
                        <option value="Proposition de projet">Proposition de projet</option>
                        <option value="Presse & Médias">Presse & Médias</option>
                        <option value="Réclamation / Suggestion">Réclamation / Suggestion</option>
                      </select>
                    </div>

                    <div className="editorial-form-group">
                      <label htmlFor="subject" className="editorial-form-label">
                        Intitulé du sujet <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        required
                        placeholder="Ex: Candidature Pôle Communication"
                        value={formData.subject}
                        onChange={handleChange}
                        className="editorial-form-input"
                      />
                    </div>
                  </div>

                  <div className="editorial-form-group">
                    <label htmlFor="message" className="editorial-form-label">
                      Corps de votre message <span className="req">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows="6"
                      placeholder="Détaillez vos motivations, votre question ou votre proposition de collaboration avec le club EVENTAURA..."
                      value={formData.message}
                      onChange={handleChange}
                      className="editorial-form-textarea"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="editorial-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="submit-spinner">Transmission en cours...</span>
                    ) : (
                      <span className="submit-content">
                        Transmettre ma demande <span className="submit-arrow">→</span>
                      </span>
                    )}
                  </button>

                  <p className="form-privacy-note">
                    🔒 Vos données personnelles sont traitées conformément aux directives universitaires et restent strictement confidentielles.
                  </p>
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;

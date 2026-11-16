import React, { useState } from 'react';
import { CLUB_INFO } from '../../utils/constants';
import '../../styles/contact.css';

function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Intégration API à venir
    console.log('Form submitted:', formData);
    alert('Message envoyé ! (Fonctionnalité backend à venir)');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <section className="section contact-section">
      <div className="container">
        <h2 className="section-title">Contactez-nous</h2>
        <p className="section-subtitle">
          Une question ? Une idée ? N'hésitez pas à nous écrire !
        </p>
        <div className="contact-content">
          <div className="contact-info">
            <h3>Restons en contact</h3>
            <p>
              Vous souhaitez rejoindre {CLUB_INFO.name}, proposer un événement 
              ou simplement en savoir plus ? Contactez-nous !
            </p>
            <div className="contact-detail">
              <span className="contact-icon">📧</span>
              <span>{CLUB_INFO.email}</span>
            </div>
            <div className="contact-detail">
              <span className="contact-icon">🏫</span>
              <span>{CLUB_INFO.etablissement}</span>
            </div>
            <div className="contact-detail">
              <span className="contact-icon">🎓</span>
              <span>{CLUB_INFO.universite}</span>
            </div>
          </div>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Nom complet</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Votre nom"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="votre@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="subject">Sujet</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Sujet de votre message"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Votre message..."
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary form-submit">
              Envoyer le message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ContactSection;


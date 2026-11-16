import React from 'react';
import { CLUB_INFO } from '../../utils/constants';
import '../../styles/about.css';

function AboutSection() {
  return (
    <section className="section about-section">
      <div className="container">
        <h2 className="section-title">À propos de nous</h2>
        <p className="section-subtitle">
          Un club universitaire au service de la communauté étudiante
        </p>
        <div className="about-content">
          <div className="about-text">
            <h3>Qui sommes-nous ?</h3>
            <p>
              <strong>{CLUB_INFO.name}</strong> est un club universitaire fondé le{' '}
              {CLUB_INFO.dateCreation} au sein de l'{CLUB_INFO.etablissement},
              rattachée à l'{CLUB_INFO.universite}.
            </p>
            <p>
              Notre mission est de créer des événements mémorables qui rassemblent 
              les étudiants autour de l'Art, la Culture, le Sport et le Social.
            </p>
            <div className="about-info-list">
              <div className="about-info-item">
                <span className="info-icon">🏫</span>
                <div>
                  <span className="info-label">{CLUB_INFO.etablissement}</span>
                  <span className="info-value">{CLUB_INFO.universite}</span>
                </div>
              </div>
              <div className="about-info-item">
                <span className="info-icon">📅</span>
                <div>
                  <span className="info-label">Date de création</span>
                  <span className="info-value">{CLUB_INFO.dateCreation}</span>
                </div>
              </div>
              <div className="about-info-item">
                <span className="info-icon">📧</span>
                <div>
                  <span className="info-label">Email</span>
                  <span className="info-value">{CLUB_INFO.email}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="about-visual">
            <div className="about-card">
              <h3>{CLUB_INFO.name}</h3>
              <p>Art • Culture • Sport • Social</p>
              <p className="signature">« {CLUB_INFO.signature} »</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;


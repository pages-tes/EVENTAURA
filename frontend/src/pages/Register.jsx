import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CLUB_INFO } from '../utils/constants';
import '../styles/auth.css';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    student_card_number: '',
    specialty: '',
    study_year: '1ère année',
    phone: '',
    password: '',
    password_confirmation: '',
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
    if (generalError) setGeneralError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');

    // Validation côté client mot de passe
    if (formData.password !== formData.password_confirmation) {
      setErrors({ password_confirmation: ['Les mots de passe ne correspondent pas.'] });
      return;
    }

    if (formData.password.length < 8) {
      setErrors({ password: ['Le mot de passe doit contenir au moins 8 caractères.'] });
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        setGeneralError('Veuillez corriger les erreurs indiquées dans le formulaire.');
      } else {
        setGeneralError('Une erreur inattendue est survenue. Veuillez vérifier votre connexion et réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Branding */}
      <div className="auth-branding">
        <div className="auth-branding-content">
          <div className="auth-institution-pill">
            🎓 {CLUB_INFO.etablissement}
          </div>
          <div className="auth-branding-logo">
            EVENT<span>AURA</span>
          </div>
          <p className="auth-branding-signature">
            « {CLUB_INFO.signature} »
          </p>

          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 'var(--sp-xl)', lineHeight: 1.6 }}>
            Rejoignez la communauté étudiante de l'École Normale Supérieure de Casablanca. 
            Développez vos compétences, participez à des projets enrichissants et vivez une expérience universitaire mémorable.
          </p>

          <div className="auth-branding-features">
            <div className="auth-feature">
              <div className="auth-feature-icon">✨</div>
              <span>4 domaines : Art, Culture, Sport et Social</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">🎓</div>
              <span>Réservé aux étudiants de l'ENS Casablanca</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">🤝</div>
              <span>Des projets collaboratifs et solidaires</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">🏆</div>
              <span>Des événements d'envergure toute l'année</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Side */}
      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-mobile-logo">
            <Link to="/">EVENT<span>AURA</span></Link>
          </div>

          <div className="auth-form-header">
            <h2>Rejoindre le club</h2>
            <p>
              Déjà membre ? <Link to="/login">Se connecter</Link>
            </p>
          </div>

          {generalError && (
            <div className="auth-alert error">⚠️ {generalError}</div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Nom complet */}
            <div className="form-group">
              <label htmlFor="name">
                Nom complet <span className="required">*</span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                placeholder="Ex. Yassine El Amrani"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? 'has-error' : ''}
                required
              />
              {errors.name && <span className="field-error">{errors.name[0]}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">
                Adresse email <span className="required">*</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="etudiant@univh2c.ma"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'has-error' : ''}
                required
              />
              {errors.email && <span className="field-error">{errors.email[0]}</span>}
            </div>

            {/* Carte étudiant & Année */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="student_card_number">
                  N° Carte Étudiant <span className="required">*</span>
                </label>
                <input
                  id="student_card_number"
                  type="text"
                  name="student_card_number"
                  placeholder="Ex. ENS-2025-012"
                  value={formData.student_card_number}
                  onChange={handleChange}
                  className={errors.student_card_number ? 'has-error' : ''}
                  required
                />
                {errors.student_card_number && (
                  <span className="field-error">{errors.student_card_number[0]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="study_year">
                  Année d'études <span className="required">*</span>
                </label>
                <select
                  id="study_year"
                  name="study_year"
                  value={formData.study_year}
                  onChange={handleChange}
                  className={errors.study_year ? 'has-error' : ''}
                  required
                >
                  <option value="1ère année">1ère année</option>
                  <option value="2ème année">2ème année</option>
                  <option value="3ème année">3ème année</option>
                  <option value="Master 1">Master 1</option>
                  <option value="Master 2">Master 2</option>
                  <option value="Doctorat">Doctorat</option>
                </select>
                {errors.study_year && (
                  <span className="field-error">{errors.study_year[0]}</span>
                )}
              </div>
            </div>

            {/* Filière / Spécialité */}
            <div className="form-group">
              <label htmlFor="specialty">
                Filière / Spécialité <span className="required">*</span>
              </label>
              <input
                id="specialty"
                type="text"
                name="specialty"
                placeholder="Ex. Informatique, Mathématiques, SVT, Lettres..."
                value={formData.specialty}
                onChange={handleChange}
                className={errors.specialty ? 'has-error' : ''}
                required
              />
              {errors.specialty && (
                <span className="field-error">{errors.specialty[0]}</span>
              )}
            </div>

            {/* Téléphone */}
            <div className="form-group">
              <label htmlFor="phone">Numéro de téléphone</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="06 12 34 56 78"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? 'has-error' : ''}
              />
              {errors.phone && <span className="field-error">{errors.phone[0]}</span>}
            </div>

            {/* Mot de passe et confirmation */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">
                  Mot de passe <span className="required">*</span>
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="8 caractères min."
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'has-error' : ''}
                  required
                />
                {errors.password && (
                  <span className="field-error">{errors.password[0]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password_confirmation">
                  Confirmation <span className="required">*</span>
                </label>
                <input
                  id="password_confirmation"
                  type="password"
                  name="password_confirmation"
                  placeholder="Répétez le mot de passe"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  className={errors.password_confirmation ? 'has-error' : ''}
                  required
                />
                {errors.password_confirmation && (
                  <span className="field-error">{errors.password_confirmation[0]}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? 'Inscription en cours...' : "Créer mon compte étudiant"}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 'var(--sp-xl)' }}>
            <Link to="/" style={{ color: 'var(--color-gray-500)', fontSize: 'var(--fs-sm)' }}>
              ← Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;


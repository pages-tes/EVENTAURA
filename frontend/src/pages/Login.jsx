import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CLUB_INFO } from '../utils/constants';
import '../styles/auth.css';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(formData);
      if (result?.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Adresse email ou mot de passe incorrect.');
      } else if (err.response?.status === 429) {
        const retryAfter = err.response.data?.retry_after;
        setError(
          err.response.data?.message ||
          `Trop de tentatives de connexion infructueuses. Veuillez patienter ${retryAfter ? retryAfter + ' seconde(s)' : 'un instant'} pour des raisons de sécurité.`
        );
      } else if (err.response?.status === 422) {
        const msgs = err.response.data.errors;
        const firstMsg = msgs ? Object.values(msgs)[0][0] : 'Données de connexion invalides.';
        setError(firstMsg);
      } else if (err.response?.status === 419) {
        setError('Session expirée. Veuillez actualiser la page et réessayer.');
      } else if (!err.response) {
        setError('Impossible de joindre le serveur. Vérifiez que Laravel est lancé sur http://127.0.0.1:8000.');
      } else {
        setError(err.response?.data?.message || err.message || 'Une erreur inattendue est survenue. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left — Editorial Branding */}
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
          <div className="auth-branding-features">
            <div className="auth-feature">
              <div className="auth-feature-icon">🔒</div>
              <span>Portail officiel et sécurisé des membres</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">📊</div>
              <span>Suivi en temps réel de votre statut d'adhésion</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">📅</div>
              <span>Accès exclusif aux événements et colloques</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">🏛️</div>
              <span>Réseau d'excellence ENS Casablanca</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-mobile-logo">
            <Link to="/">EVENT<span>AURA</span></Link>
          </div>

          <div className="auth-form-header">
            <h2>Espace Membres</h2>
            <p>
              Connectez-vous à votre compte ou <Link to="/register">rejoignez le club</Link>.
            </p>
          </div>

          {error && (
            <div className="auth-alert error">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Adresse email institutionnelle ou personnelle <span className="required">*</span></label>
              <input
                type="email"
                name="email"
                placeholder="nom.etudiant@ens-casa.ma"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label>Mot de passe <span className="required">*</span></label>
              <input
                type="password"
                name="password"
                placeholder="Votre mot de passe"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? 'Connexion en cours...' : 'Accéder à mon espace'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 'var(--sp-xl)' }}>
            <Link to="/" style={{ color: 'var(--color-text-muted)', fontSize: 'var(--fs-xs)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ← Retour au site institutionnel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

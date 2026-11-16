import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 'var(--sp-3xl) var(--sp-xl)',
      backgroundColor: 'var(--color-light)',
    }}>
      <div style={{
        fontFamily: 'var(--font-secondary)',
        fontSize: '7rem',
        fontWeight: 800,
        color: 'var(--color-secondary)',
        lineHeight: 1,
        marginBottom: 'var(--sp-md)',
      }}>
        404
      </div>
      <h2 style={{
        fontSize: 'var(--fs-2xl)',
        marginBottom: 'var(--sp-sm)',
        color: 'var(--color-primary)',
        fontFamily: 'var(--font-primary)',
        fontWeight: 700,
      }}>
        Page Introuvable
      </h2>
      <p style={{
        color: 'var(--color-gray-500)',
        marginBottom: 'var(--sp-xl)',
        maxWidth: '460px',
      }}>
        La page demandée n'existe pas ou a été déplacée. Revenez sur le portail officiel EVENTAURA.
      </p>
      <Link to="/" className="btn btn-primary">
        ← Retour à l'accueil
      </Link>
    </div>
  );
}

export default NotFound;

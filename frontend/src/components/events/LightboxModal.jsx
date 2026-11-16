import React, { useState, useEffect, useCallback } from 'react';

export default function LightboxModal({ images = [], initialIndex = 0, eventTitle = '', onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const total = images.length;

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  if (!images || total === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(10, 10, 10, 0.92)',
        backdropFilter: 'blur(8px)',
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      {/* Barre supérieure */}
      <div
        style={{
          width: '100%',
          maxWidth: '1200px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#FAF9F6',
          paddingBottom: '12px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <span
            style={{
              fontSize: '0.72rem',
              color: 'var(--color-accent)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              fontWeight: 600,
            }}
          >
            Galerie Photos • EVENTAURA
          </span>
          <h3 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontFamily: 'var(--font-heading)', color: '#fff' }}>
            {eventTitle}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span
            style={{
              fontSize: '0.9rem',
              color: 'rgba(255, 255, 255, 0.7)',
              fontWeight: 500,
              fontFamily: 'monospace',
            }}
          >
            {currentIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              border: 'none',
              color: '#fff',
              fontSize: '1.4rem',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Conteneur Image principale avec boutons de navigation */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '1100px',
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '10px 0',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {total > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            style={{
              position: 'absolute',
              left: '12px',
              zIndex: 10,
              background: 'rgba(20, 20, 20, 0.7)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              fontSize: '1.3rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
            title="Photo précédente (Flèche gauche)"
          >
            ‹
          </button>
        )}

        <img
          src={currentImage?.image_url}
          alt={currentImage?.caption || eventTitle}
          style={{
            maxWidth: '100%',
            maxHeight: '75vh',
            objectFit: 'contain',
            borderRadius: '10px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            transition: 'opacity 0.2s ease',
          }}
        />

        {total > 1 && (
          <button
            type="button"
            onClick={handleNext}
            style={{
              position: 'absolute',
              right: '12px',
              zIndex: 10,
              background: 'rgba(20, 20, 20, 0.7)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              fontSize: '1.3rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
            title="Photo suivante (Flèche droite)"
          >
            ›
          </button>
        )}
      </div>

      {/* Barre miniature en bas */}
      {total > 1 && (
        <div
          style={{
            width: '100%',
            maxWidth: '1000px',
            display: 'flex',
            gap: '10px',
            justifyContent: 'center',
            overflowX: 'auto',
            padding: '10px 0 6px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              style={{
                width: '64px',
                height: '48px',
                borderRadius: '6px',
                overflow: 'hidden',
                border: idx === currentIndex ? '2px solid var(--color-accent)' : '2px solid transparent',
                opacity: idx === currentIndex ? 1 : 0.5,
                cursor: 'pointer',
                padding: 0,
                background: 'none',
                flexShrink: 0,
                transition: 'all 0.2s',
              }}
            >
              <img
                src={img.image_url}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


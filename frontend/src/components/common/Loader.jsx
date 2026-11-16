import React from 'react';
import '../../styles/loader.css';

function Loader() {
  return (
    <div className="loader-container">
      <div className="loader-spinner"></div>
      <p className="loader-text">Chargement...</p>
    </div>
  );
}

export default Loader;


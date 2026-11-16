import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/page-header.css';

function PageHeader({ title, subtitle, breadcrumb }) {
  return (
    <section className="page-header">
      <div className="page-header-overlay"></div>
      <div className="page-header-content container">
        <div className="page-header-breadcrumb">
          <Link to="/">Accueil</Link>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">{breadcrumb || title}</span>
        </div>
        <h1 className="page-header-title">{title}</h1>
        {subtitle && <p className="page-header-subtitle">{subtitle}</p>}
      </div>
      <div className="page-header-decoration"></div>
    </section>
  );
}

export default PageHeader;


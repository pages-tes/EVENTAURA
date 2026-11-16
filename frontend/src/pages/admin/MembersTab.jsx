import React, { useState, useEffect, useCallback } from 'react';
import { adminService } from '../../services/api';

function MembersTab({ onNotify }) {
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Filtres & Recherche
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');

  // Exportation Excel / CSV
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Modal consultation de profil
  const [selectedMember, setSelectedMember] = useState(null);

  // Charger les membres
  const loadMembers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: 10,
        search: search.trim() || undefined,
        membership_status: statusFilter !== 'all' ? statusFilter : undefined,
        specialty: specialtyFilter !== 'all' ? specialtyFilter : undefined,
      };

      const response = await adminService.getMembers(params);
      const data = response.data;
      setMembers(data.data || []);
      setPagination({
        current_page: data.current_page || 1,
        last_page: data.last_page || 1,
        total: data.total || 0,
      });
    } catch (err) {
      console.error('Erreur chargement membres:', err);
      onNotify('Erreur lors du chargement des membres.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, specialtyFilter, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMembers(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [loadMembers]);

  // Changer statut d'un membre (accepter / refuser)
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await adminService.updateMemberStatus(id, newStatus);
      const actionLabel = newStatus === 'approved' ? 'acceptée' : 'refusée';
      onNotify(`Demande d'adhésion ${actionLabel} avec succès.`, 'success');
      loadMembers(pagination.current_page);
      if (selectedMember && selectedMember.id === id) {
        setSelectedMember(prev => ({ ...prev, membership_status: newStatus }));
      }
    } catch (err) {
      onNotify('Impossible de mettre à jour le statut.', 'error');
    }
  };

  // Supprimer un membre
  const handleDeleteMember = async (id, name) => {
    if (!window.confirm(`Confirmez-vous la suppression de l'adhérent ${name} ? Cette action est irréversible.`)) {
      return;
    }

    try {
      await adminService.deleteMember(id);
      onNotify(`Membre ${name} supprimé avec succès.`, 'success');
      if (selectedMember && selectedMember.id === id) setSelectedMember(null);
      loadMembers(pagination.current_page);
    } catch (err) {
      onNotify('Erreur lors de la suppression.', 'error');
    }
  };

  // Exportation des membres vers Excel (.xlsx) ou CSV (.csv)
  const handleExport = async (format) => {
    setShowExportMenu(false);
    setExporting(true);
    onNotify(`Préparation de l'exportation ${format.toUpperCase()} en cours...`, 'info');

    try {
      const params = {
        search: search.trim() || undefined,
        membership_status: statusFilter !== 'all' ? statusFilter : undefined,
        specialty: specialtyFilter !== 'all' ? specialtyFilter : undefined,
      };

      const response = await adminService.exportMembers(params, format);

      // Création d'un lien de téléchargement automatique pour le blob
      const blob = new Blob([response.data], {
        type:
          format === 'xlsx'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'text/csv;charset=utf-8;',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const today = new Date().toISOString().split('T')[0];
      link.setAttribute('download', `adherents_eventaura_${today}.${format}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      onNotify(`Exportation ${format.toUpperCase()} téléchargée avec succès.`, 'success');
    } catch (err) {
      console.error('Erreur export membres:', err);
      onNotify(`Échec de l'exportation des membres en ${format.toUpperCase()}.`, 'error');
    } finally {
      setExporting(false);
    }
  };

  // Liste unique des spécialités pour le filtre
  const availableSpecialties = [
    'Informatique',
    'Mathématiques',
    'Physique-Chimie',
    'Sciences de la Vie et de la Terre',
    'Lettres Françaises',
    'Lettres Arabes',
    'Anglais',
    'Sciences de l\'Éducation',
  ];

  return (
    <div>
      {/* Barre d'outils & Filtres */}
      <div className="admin-table-wrapper">
        <div className="admin-table-toolbar">
          <div className="admin-table-filters">
            {/* Recherche */}
            <input
              type="text"
              className="admin-search-input"
              placeholder="🔍 Nom, email ou N° carte..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {/* Filtre Statut */}
            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">⏳ En attente</option>
              <option value="approved">✅ Validé</option>
              <option value="rejected">❌ Refusé</option>
            </select>

            {/* Filtre Spécialité */}
            <select
              className="admin-select"
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
            >
              <option value="all">Toutes les spécialités</option>
              {availableSpecialties.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
            <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-gray-600)', fontWeight: 600 }}>
              {pagination.total} adhérent(s) trouvé(s)
            </span>

            {/* Menu d'Exportation des membres */}
            <div className="admin-export-container">
              <button
                type="button"
                className="admin-btn-export"
                onClick={() => setShowExportMenu(!showExportMenu)}
                disabled={exporting || pagination.total === 0}
                title="Exporter la liste des membres"
              >
                <span>📥</span> {exporting ? 'Exportation...' : 'Exporter les membres ▾'}
              </button>

              {showExportMenu && (
                <div className="admin-export-dropdown">
                  <div className="admin-export-dropdown-header">
                    Format d'exportation
                  </div>
                  <button
                    type="button"
                    className="admin-export-item"
                    onClick={() => handleExport('xlsx')}
                  >
                    <span className="export-icon">📊</span>
                    <div className="export-text">
                      <strong>Classeur Excel (.xlsx)</strong>
                      <small>Tableau stylisé aux couleurs du club</small>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="admin-export-item"
                    onClick={() => handleExport('csv')}
                  >
                    <span className="export-icon">📄</span>
                    <div className="export-text">
                      <strong>Fichier CSV (.csv)</strong>
                      <small>Encodage UTF-8 avec BOM pour Excel</small>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tableau des Membres */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Étudiant (Nom & Email)</th>
                <th>N° Carte ENS</th>
                <th>Filière / Spécialité</th>
                <th>Année</th>
                <th>Date d'inscription</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    <p>Chargement des membres...</p>
                  </td>
                </tr>
              ) : members.length > 0 ? (
                members.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="admin-avatar" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
                          {member.user?.name ? member.user.name.charAt(0).toUpperCase() : 'E'}
                        </div>
                        <div>
                          <strong>{member.user?.name || 'Étudiant'}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                            {member.user?.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code style={{ background: 'var(--color-light)', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                        {member.student_card_number}
                      </code>
                    </td>
                    <td>{member.specialty}</td>
                    <td>{member.study_year}</td>
                    <td>
                      {member.created_at
                        ? new Date(member.created_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td>
                      <span className={`admin-badge ${member.membership_status}`}>
                        {member.membership_status === 'approved'
                          ? '✅ Validé'
                          : member.membership_status === 'rejected'
                          ? '❌ Refusé'
                          : '⏳ En attente'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                        {/* Bouton Consulter Profil */}
                        <button
                          type="button"
                          className="admin-action-btn btn-view"
                          title="Consulter le profil complet"
                          onClick={() => setSelectedMember(member)}
                        >
                          👁️ Voir
                        </button>

                        {/* Bouton Accepter */}
                        {member.membership_status !== 'approved' && (
                          <button
                            type="button"
                            className="admin-action-btn btn-approve"
                            title="Accepter l'adhésion"
                            onClick={() => handleUpdateStatus(member.id, 'approved')}
                          >
                            ✓ Valider
                          </button>
                        )}

                        {/* Bouton Refuser */}
                        {member.membership_status !== 'rejected' && (
                          <button
                            type="button"
                            className="admin-action-btn btn-reject"
                            title="Refuser la demande"
                            onClick={() => handleUpdateStatus(member.id, 'rejected')}
                          >
                            ✕ Refuser
                          </button>
                        )}

                        {/* Bouton Supprimer */}
                        <button
                          type="button"
                          className="admin-action-btn btn-delete"
                          title="Supprimer ce membre"
                          onClick={() => handleDeleteMember(member.id, member.user?.name)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    <div className="admin-empty-icon">👥</div>
                    <p>Aucun étudiant ne correspond aux critères de recherche.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="admin-pagination">
            <span>
              Page {pagination.current_page} sur {pagination.last_page} ({pagination.total} résultats)
            </span>
            <div className="admin-pagination-controls">
              <button
                className="admin-page-btn"
                disabled={pagination.current_page <= 1}
                onClick={() => loadMembers(pagination.current_page - 1)}
              >
                ← Précédent
              </button>
              {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`admin-page-btn ${p === pagination.current_page ? 'active' : ''}`}
                  onClick={() => loadMembers(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="admin-page-btn"
                disabled={pagination.current_page >= pagination.last_page}
                onClick={() => loadMembers(pagination.current_page + 1)}
              >
                Suivant →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Consultation Profil */}
      {selectedMember && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedMember(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>🎓 Profil Étudiant — {selectedMember.user?.name}</h3>
              <button className="admin-modal-close" onClick={() => setSelectedMember(null)}>
                ×
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <span className="admin-detail-label">Nom complet</span>
                  <span className="admin-detail-val">{selectedMember.user?.name}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Email universitaire</span>
                  <span className="admin-detail-val">{selectedMember.user?.email}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">N° Carte Étudiant ENS</span>
                  <span className="admin-detail-val" style={{ color: 'var(--color-secondary-dark)' }}>
                    {selectedMember.student_card_number}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Filière / Spécialité</span>
                  <span className="admin-detail-val">{selectedMember.specialty}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Année d'études</span>
                  <span className="admin-detail-val">{selectedMember.study_year}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Numéro de téléphone</span>
                  <span className="admin-detail-val">{selectedMember.phone || 'Non renseigné'}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Date d'inscription</span>
                  <span className="admin-detail-val">
                    {new Date(selectedMember.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Statut d'adhésion</span>
                  <span className={`admin-badge ${selectedMember.membership_status}`}>
                    {selectedMember.membership_status === 'approved'
                      ? '✅ Validé'
                      : selectedMember.membership_status === 'rejected'
                      ? '❌ Refusé'
                      : '⏳ En attente'}
                  </span>
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-action-btn btn-reject"
                onClick={() => handleUpdateStatus(selectedMember.id, 'rejected')}
              >
                ✕ Refuser
              </button>
              <button
                type="button"
                className="admin-action-btn btn-approve"
                onClick={() => handleUpdateStatus(selectedMember.id, 'approved')}
              >
                ✓ Valider l'adhésion
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setSelectedMember(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MembersTab;


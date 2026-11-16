import React, { useState, useEffect, useCallback } from 'react';
import { adminService } from '../../services/api';

function AdminsTab({ onNotify, currentUser }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Modal Création / Édition
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Modal Réinitialisation MDP
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordTargetAdmin, setPasswordTargetAdmin] = useState(null);
  const [passwordData, setPasswordData] = useState({ password: '', password_confirmation: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const initialFormState = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    admin_level: 'admin',
  };

  const [formData, setFormData] = useState(initialFormState);

  // Charger la liste des administrateurs
  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        admin_level: levelFilter !== 'all' ? levelFilter : undefined,
      };

      const response = await adminService.getAdministrators(params);
      setAdmins(response.data.admins || []);
      setIsSuperAdmin(!!response.data.is_super_admin);
    } catch (err) {
      console.error('Erreur chargement administrateurs:', err);
      onNotify('Erreur lors du chargement des administrateurs.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, levelFilter, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAdmins();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadAdmins]);

  // Ouvrir modal création
  const handleOpenCreate = () => {
    setEditingAdmin(null);
    setFormData(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Ouvrir modal édition
  const handleOpenEdit = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      name: admin.name || '',
      email: admin.email || '',
      admin_level: admin.admin_level || 'admin',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Ouvrir modal réinitialisation de mot de passe
  const handleOpenPasswordReset = (admin) => {
    setPasswordTargetAdmin(admin);
    setPasswordData({ password: '', password_confirmation: '' });
    setPasswordErrors({});
    setIsPasswordModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Soumission Création ou Édition
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setSubmitting(true);

    try {
      if (editingAdmin) {
        await adminService.updateAdministrator(editingAdmin.id, {
          name: formData.name,
          email: formData.email,
          admin_level: formData.admin_level,
        });
        onNotify('Informations de l\'administrateur mises à jour.', 'success');
      } else {
        await adminService.createAdministrator(formData);
        onNotify('Nouvel administrateur créé avec succès.', 'success');
      }
      setIsModalOpen(false);
      loadAdmins();
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
        onNotify(err.response.data.message || 'Vérifiez les données saisies.', 'error');
      } else if (err.response?.status === 403) {
        onNotify('Action interdite : privilèges insuffisants.', 'error');
      } else {
        onNotify('Une erreur est survenue lors de l\'enregistrement.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Soumission réinitialisation mot de passe
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordSubmitting(true);

    try {
      await adminService.resetAdminPassword(passwordTargetAdmin.id, passwordData);
      onNotify(`Mot de passe réinitialisé pour « ${passwordTargetAdmin.name} ».`, 'success');
      setIsPasswordModalOpen(false);
    } catch (err) {
      if (err.response?.status === 422) {
        setPasswordErrors(err.response.data.errors || {});
        onNotify('Le mot de passe ne respecte pas les critères.', 'error');
      } else {
        onNotify(err.response?.data?.message || 'Erreur lors de la réinitialisation.', 'error');
      }
    } finally {
      setPasswordSubmitting(false);
    }
  };

  // Suppression d'un administrateur
  const handleDelete = async (admin) => {
    if (admin.id === currentUser?.id) {
      onNotify('Vous ne pouvez pas supprimer votre propre compte.', 'error');
      return;
    }

    if (!window.confirm(`Confirmez-vous la suppression du compte administrateur « ${admin.name} » (${admin.email}) ? Cette action est irréversible.`)) {
      return;
    }

    try {
      await adminService.deleteAdministrator(admin.id);
      onNotify(`Administrateur « ${admin.name} » supprimé avec succès.`, 'success');
      loadAdmins();
    } catch (err) {
      onNotify(err.response?.data?.message || 'Impossible de supprimer cet administrateur.', 'error');
    }
  };

  return (
    <div>
      {/* Barre d'outils & Filtres */}
      <div className="admin-table-wrapper">
        <div className="admin-table-toolbar">
          <div className="admin-table-filters">
            <input
              type="text"
              className="admin-search-input"
              placeholder="🔍 Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="admin-select"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="all">Tous les niveaux d'accès</option>
              <option value="super_admin">👑 Super Administrateurs</option>
              <option value="admin">🛡️ Administrateurs</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
            <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-gray-600)', fontWeight: 600 }}>
              {admins.length} administrateur(s)
            </span>

            {isSuperAdmin && (
              <button
                type="button"
                className="admin-btn-primary"
                onClick={handleOpenCreate}
              >
                <span>➕</span> Nouvel Administrateur
              </button>
            )}
          </div>
        </div>

        {/* Tableau des Administrateurs */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Administrateur</th>
                <th>Email institutionnel / officiel</th>
                <th>Niveau d'accès & Rôle</th>
                <th>Date d'attribution</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="admin-empty">
                    <p>Chargement des comptes administrateurs...</p>
                  </td>
                </tr>
              ) : admins.length > 0 ? (
                admins.map((admin) => {
                  const isCurrent = admin.id === currentUser?.id;
                  const isSuper = admin.admin_level === 'super_admin';

                  return (
                    <tr key={admin.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div
                            className="admin-avatar"
                            style={{
                              backgroundColor: isSuper ? 'var(--color-accent)' : 'var(--color-primary)',
                              color: '#ffffff',
                              width: '36px',
                              height: '36px',
                              fontSize: '0.82rem',
                            }}
                          >
                            {admin.name ? admin.name.charAt(0).toUpperCase() : 'A'}
                          </div>
                          <div>
                            <strong>{admin.name}</strong>
                            {isCurrent && (
                              <span
                                style={{
                                  marginLeft: '8px',
                                  fontSize: '0.68rem',
                                  backgroundColor: 'var(--color-accent-subtle)',
                                  color: 'var(--color-accent)',
                                  padding: '2px 8px',
                                  borderRadius: 'var(--radius-full)',
                                  fontWeight: 600,
                                }}
                              >
                                Vous
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <a
                          href={`mailto:${admin.email}`}
                          style={{ color: 'var(--color-text)', textDecoration: 'none' }}
                        >
                          {admin.email}
                        </a>
                      </td>
                      <td>
                        <span className={`admin-level-badge ${isSuper ? 'super-admin' : 'standard-admin'}`}>
                          {isSuper ? '👑 Super Admin' : '🛡️ Admin Club'}
                        </span>
                      </td>
                      <td>
                        {admin.created_at
                          ? new Date(admin.created_at).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '06 oct. 2025'}
                      </td>
                      <td>
                        <div className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                          {isSuperAdmin ? (
                            <>
                              <button
                                type="button"
                                className="admin-action-btn btn-edit"
                                title="Modifier les informations et le niveau"
                                onClick={() => handleOpenEdit(admin)}
                              >
                                ✏️ Modifier
                              </button>

                              <button
                                type="button"
                                className="admin-action-btn"
                                style={{
                                  backgroundColor: 'var(--color-surface-subtle)',
                                  color: 'var(--color-text)',
                                  borderColor: 'var(--color-border)',
                                }}
                                title="Réinitialiser le mot de passe"
                                onClick={() => handleOpenPasswordReset(admin)}
                              >
                                🔑 MDP
                              </button>

                              <button
                                type="button"
                                className="admin-action-btn btn-delete"
                                title={isCurrent ? 'Impossible de supprimer votre propre compte' : 'Supprimer cet administrateur'}
                                disabled={isCurrent}
                                onClick={() => handleDelete(admin)}
                                style={isCurrent ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                              >
                                🗑️
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>
                              Lecture seule
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="admin-empty">
                    <p>Aucun administrateur trouvé avec ces filtres.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Créer / Modifier Administrateur */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="admin-modal-header">
              <h3>
                {editingAdmin ? '✏️ Modifier l\'Administrateur' : '➕ Ajouter un Administrateur'}
              </h3>
              <button className="admin-modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Nom complet *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Ex: Prénom Nom"
                    value={formData.name}
                    onChange={handleChange}
                  />
                  {formErrors.name && <span className="field-error">{formErrors.name[0]}</span>}
                </div>

                <div className="admin-form-group">
                  <label>Adresse e-mail institutionnelle ou officielle *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="nom.prenom@eventaura.ma ou @ens-casa.ma"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {formErrors.email && <span className="field-error">{formErrors.email[0]}</span>}
                </div>

                <div className="admin-form-group">
                  <label>Niveau d'administration *</label>
                  <select
                    name="admin_level"
                    value={formData.admin_level}
                    onChange={handleChange}
                    required
                  >
                    <option value="admin">🛡️ Administrateur (Gestion adhérents, événements, annonces, messages)</option>
                    <option value="super_admin">👑 Super Administrateur (Accès total + gestion des administrateurs)</option>
                  </select>
                  {formErrors.admin_level && <span className="field-error">{formErrors.admin_level[0]}</span>}
                </div>

                {!editingAdmin && (
                  <div className="admin-form-row">
                    <div className="admin-form-group">
                      <label>Mot de passe temporaire *</label>
                      <input
                        type="password"
                        name="password"
                        required
                        placeholder="Au moins 8 caractères"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                      />
                      {formErrors.password && <span className="field-error">{formErrors.password[0]}</span>}
                    </div>

                    <div className="admin-form-group">
                      <label>Confirmer le mot de passe *</label>
                      <input
                        type="password"
                        name="password_confirmation"
                        required
                        placeholder="Répétez le mot de passe"
                        value={formData.password_confirmation}
                        onChange={handleChange}
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Enregistrement...' : editingAdmin ? 'Enregistrer les modifications' : 'Créer l\'administrateur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Réinitialiser Mot de passe */}
      {isPasswordModalOpen && passwordTargetAdmin && (
        <div className="admin-modal-backdrop" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="admin-modal-header">
              <h3>🔑 Réinitialiser le mot de passe</h3>
              <button className="admin-modal-close" onClick={() => setIsPasswordModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="admin-form">
              <div className="admin-modal-body">
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: 'var(--sp-md)' }}>
                  Vous êtes sur le point de définir un nouveau mot de passe pour l'administrateur{' '}
                  <strong>{passwordTargetAdmin.name}</strong> ({passwordTargetAdmin.email}).
                  Toutes ses sessions actives seront déconnectées pour des raisons de sécurité.
                </p>

                <div className="admin-form-group">
                  <label>Nouveau mot de passe *</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Au moins 8 caractères"
                    value={passwordData.password}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                  />
                  {passwordErrors.password && (
                    <span className="field-error">{passwordErrors.password[0]}</span>
                  )}
                </div>

                <div className="admin-form-group">
                  <label>Confirmer le nouveau mot de passe *</label>
                  <input
                    type="password"
                    name="password_confirmation"
                    required
                    placeholder="Répétez le nouveau mot de passe"
                    value={passwordData.password_confirmation}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                  />
                  {passwordErrors.password_confirmation && (
                    <span className="field-error">{passwordErrors.password_confirmation[0]}</span>
                  )}
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => setIsPasswordModalOpen(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={passwordSubmitting}
                >
                  {passwordSubmitting ? 'Réinitialisation...' : 'Valider le mot de passe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminsTab;


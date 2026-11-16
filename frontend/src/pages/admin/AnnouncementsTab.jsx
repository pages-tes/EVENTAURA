import React, { useState, useEffect, useCallback, useRef } from 'react';
import { adminService } from '../../services/api';
import { getImageUrl } from '../../utils/constants';

function AnnouncementsTab({ onNotify }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal création / modification
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Téléversement d'image
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageValidationError, setImageValidationError] = useState('');
  const fileInputRef = useRef(null);

  const initialForm = {
    title: '',
    content: '',
    status: 'published',
    publication_date: new Date().toISOString().split('T')[0],
    image: '',
  };

  const [formData, setFormData] = useState(initialForm);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      };

      const response = await adminService.getAnnouncements(params);
      setAnnouncements(response.data.data || response.data || []);
    } catch (err) {
      console.error('Erreur chargement annonces:', err);
      onNotify('Erreur lors du chargement des annonces.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAnnouncements();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadAnnouncements]);

  const handleOpenCreate = () => {
    setEditingAnnouncement(null);
    setFormData(initialForm);
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    setImageValidationError('');
    setUploadMode('file');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingAnnouncement(item);
    setFormData({
      title: item.title || '',
      content: item.content || '',
      status: item.status || 'published',
      publication_date: item.publication_date ? item.publication_date.split('T')[0] : '',
      image: item.image || '',
    });
    setImageFile(null);
    setRemoveImage(false);
    setImageValidationError('');

    if (item.image) {
      const isExternalUrl = item.image.startsWith('http://') || item.image.startsWith('https://');
      setImagePreview(item.image_url || getImageUrl(item.image));
      setUploadMode(isExternalUrl ? 'url' : 'file');
    } else {
      setImagePreview(null);
      setUploadMode('file');
    }

    setFormErrors({});
    setIsModalOpen(true);
  };

  // Gestion de la sélection du fichier local
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    setImageValidationError('');

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setImageValidationError('Format non supporté. Veuillez choisir un fichier JPG, PNG ou WEBP.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageValidationError('Le fichier est trop volumineux (maximum 2 Mo).');
      return;
    }

    setImageFile(file);
    setRemoveImage(false);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
    setFormData(prev => ({ ...prev, image: '' }));
    setImageValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setImageValidationError('');
    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('content', formData.content);
      data.append('status', formData.status);
      if (formData.publication_date) {
        data.append('publication_date', formData.publication_date);
      }

      if (imageFile) {
        data.append('image', imageFile);
      } else if (removeImage) {
        data.append('remove_image', '1');
      } else if (uploadMode === 'url' && formData.image) {
        data.append('image', formData.image);
      }

      if (editingAnnouncement) {
        data.append('_method', 'PUT');
        await adminService.updateAnnouncement(editingAnnouncement.id, data);
        onNotify('Annonce mise à jour avec succès.', 'success');
      } else {
        await adminService.createAnnouncement(data);
        onNotify('Annonce publiée avec succès.', 'success');
      }
      setIsModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
        if (err.response.data.errors?.image) {
          setImageValidationError(err.response.data.errors.image[0]);
        }
        onNotify('Veuillez remplir correctement les champs.', 'error');
      } else {
        onNotify('Erreur lors de l\'enregistrement de l\'annonce.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Supprimer l'annonce « ${title} » ?`)) return;

    try {
      await adminService.deleteAnnouncement(id);
      onNotify('Annonce supprimée avec succès.', 'success');
      loadAnnouncements();
    } catch (err) {
      onNotify('Erreur lors de la suppression.', 'error');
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
              placeholder="🔍 Titre ou contenu de l'annonce..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="published">🟢 Publiées</option>
              <option value="draft">🟡 Brouillons</option>
              <option value="archived">⚪ Archivées</option>
            </select>
          </div>

          <button
            type="button"
            className="admin-btn-primary"
            onClick={handleOpenCreate}
          >
            <span>➕</span> Rédiger une Annonce
          </button>
        </div>

        {/* Tableau */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Annonce</th>
                <th>Date de publication</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="admin-empty">
                    <p>Chargement des annonces...</p>
                  </td>
                </tr>
              ) : announcements.length > 0 ? (
                announcements.map((item) => {
                  const itemImgUrl = item.image_url || (item.image ? getImageUrl(item.image) : null);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {itemImgUrl ? (
                            <img
                              src={itemImgUrl}
                              alt={item.title}
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                flexShrink: 0,
                                border: '1px solid var(--color-border)',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(20, 37, 58, 0.08)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                flexShrink: 0,
                              }}
                            >
                              📣
                            </div>
                          )}
                          <div>
                            <strong>{item.title}</strong>
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--color-gray-500)',
                                maxWidth: '420px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {item.content}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {item.publication_date
                          ? new Date(item.publication_date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        <span className={`admin-badge ${item.status}`}>
                          {item.status === 'published' ? '🟢 Publiée' : item.status === 'draft' ? '🟡 Brouillon' : '⚪ Archivée'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-action-btn btn-edit"
                            onClick={() => handleOpenEdit(item)}
                          >
                            ✏️ Modifier
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn btn-delete"
                            onClick={() => handleDelete(item.id, item.title)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="admin-empty">
                    <div className="admin-empty-icon">📢</div>
                    <p>Aucune annonce enregistrée.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Créer / Modifier Annonce */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="admin-modal-header">
              <h3>{editingAnnouncement ? '✏️ Modifier l\'Annonce' : '➕ Rédiger une Annonce Officielle'}</h3>
              <button className="admin-modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Titre de l'annonce *</label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="Ex: Ouverture des candidatures pour les commissions"
                    value={formData.title}
                    onChange={handleChange}
                  />
                  {formErrors.title && <span className="field-error">{formErrors.title[0]}</span>}
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Statut de publication</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="published">🟢 Publiée (Visible immédiatement)</option>
                      <option value="draft">🟡 Brouillon (Non visible)</option>
                      <option value="archived">⚪ Archivée</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label>Date de publication</label>
                    <input
                      type="date"
                      name="publication_date"
                      value={formData.publication_date}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Section Image : Téléversement local ou URL */}
                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ margin: 0 }}>Illustration / Visuel de l'annonce</label>
                    <div className="admin-upload-mode-toggle">
                      <button
                        type="button"
                        className={`toggle-btn ${uploadMode === 'file' ? 'active' : ''}`}
                        onClick={() => setUploadMode('file')}
                      >
                        📁 Fichier local
                      </button>
                      <button
                        type="button"
                        className={`toggle-btn ${uploadMode === 'url' ? 'active' : ''}`}
                        onClick={() => setUploadMode('url')}
                      >
                        🌐 URL web
                      </button>
                    </div>
                  </div>

                  {uploadMode === 'file' ? (
                    <div className="admin-image-upload-box">
                      {imagePreview ? (
                        <div className="admin-image-preview-card">
                          <img src={imagePreview} alt="Aperçu annonce" className="admin-preview-thumbnail" />
                          <div className="admin-preview-info">
                            <strong>{imageFile ? imageFile.name : 'Image actuelle'}</strong>
                            <small>
                              {imageFile ? `${(imageFile.size / 1024).toFixed(1)} Ko` : 'Stockée sur le serveur'}
                            </small>
                            <div className="admin-preview-actions">
                              <button
                                type="button"
                                className="admin-btn-action-small"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                🔄 Remplacer
                              </button>
                              <button
                                type="button"
                                className="admin-btn-action-small danger"
                                onClick={handleRemoveImage}
                              >
                                🗑️ Supprimer
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="admin-dropzone"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <span className="dropzone-icon">📷</span>
                          <p className="dropzone-text">
                            <strong>Cliquez pour choisir une image</strong> depuis votre ordinateur
                          </p>
                          <span className="dropzone-hint">
                            Formats acceptés : JPG, JPEG, PNG, WEBP (Max : 2 Mo)
                          </span>
                        </div>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                      />
                    </div>
                  ) : (
                    <div>
                      <input
                        type="url"
                        name="image"
                        placeholder="https://... (optionnel)"
                        value={formData.image}
                        onChange={handleChange}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '4px', display: 'block' }}>
                        Optionnel. Visible dans le journal officiel du club.
                      </span>
                    </div>
                  )}

                  {imageValidationError && (
                    <span className="field-error" style={{ display: 'block', marginTop: '6px' }}>
                      ⚠️ {imageValidationError}
                    </span>
                  )}
                  {formErrors.image && <span className="field-error">{formErrors.image[0]}</span>}
                </div>

                <div className="admin-form-group">
                  <label>Contenu du communiqué *</label>
                  <textarea
                    name="content"
                    required
                    rows="6"
                    placeholder="Texte officiel de l'annonce destiné aux étudiants..."
                    value={formData.content}
                    onChange={handleChange}
                  ></textarea>
                  {formErrors.content && <span className="field-error">{formErrors.content[0]}</span>}
                </div>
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
                  {submitting ? 'Enregistrement...' : editingAnnouncement ? 'Enregistrer les modifications' : 'Publier l\'annonce'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnnouncementsTab;

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { adminService } from '../../services/api';
import { getImageUrl } from '../../utils/constants';

function EventsTab({ onNotify }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal création / édition
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Téléversement d'image principale
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageValidationError, setImageValidationError] = useState('');
  const fileInputRef = useRef(null);

  // Galerie photos multiples (Phase P3)
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGallery, setExistingGallery] = useState([]);
  const [deletingGalleryImageId, setDeletingGalleryImageId] = useState(null);
  const galleryInputRef = useRef(null);

  // Modal Participants & Présences (Phase P3)
  const [participantsEvent, setParticipantsEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [participantsStats, setParticipantsStats] = useState(null);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [participantSearch, setParticipantSearch] = useState('');
  const [participantAttendanceFilter, setParticipantAttendanceFilter] = useState('all');
  const [activeParticipantsTab, setActiveParticipantsTab] = useState('list'); // 'list' | 'qr'
  const [qrInputToken, setQrInputToken] = useState('');
  const [qrFeedback, setQrFeedback] = useState(null);
  const [qrSubmitting, setQrSubmitting] = useState(false);

  const initialFormState = {
    title: '',
    description: '',
    category: 'Culture',
    location: 'ENS Casablanca',
    event_date: new Date().toISOString().split('T')[0],
    max_capacity: '',
    image: '',
    status: 'published',
  };

  const [formData, setFormData] = useState(initialFormState);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      };

      const response = await adminService.getEvents(params);
      setEvents(response.data.data || response.data || []);
    } catch (err) {
      console.error('Erreur chargement événements:', err);
      onNotify('Erreur lors du chargement des événements.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  // Ouvrir modal pour création
  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData(initialFormState);
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(false);
    setImageValidationError('');
    setUploadMode('file');
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setExistingGallery([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Ouvrir modal pour édition
  const handleOpenEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'Culture',
      location: event.location || '',
      event_date: event.event_date ? event.event_date.split('T')[0] : '',
      max_capacity: event.max_capacity !== null && event.max_capacity !== undefined ? event.max_capacity : '',
      image: event.image || '',
      status: event.status || 'published',
    });
    setImageFile(null);
    setRemoveImage(false);
    setImageValidationError('');

    // Déterminer le mode d'image principale existant
    if (event.image) {
      const isExternalUrl = event.image.startsWith('http://') || event.image.startsWith('https://');
      setImagePreview(event.image_url || getImageUrl(event.image));
      setUploadMode(isExternalUrl ? 'url' : 'file');
    } else {
      setImagePreview(null);
      setUploadMode('file');
    }

    // Galerie photos existante
    setExistingGallery(event.gallery_images || []);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Gestion de la sélection du fichier d'image principale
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

  // Supprimer / Réinitialiser l'image principale
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
    setFormData((prev) => ({ ...prev, image: '' }));
    setImageValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Gestion de la sélection de photos de galerie multiples
  const handleGalleryFilesSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const validFiles = [];
    const newPreviews = [];

    for (const f of files) {
      if (!allowedTypes.includes(f.type)) {
        onNotify(`Format ignoré pour ${f.name} (seuls JPG, PNG, WEBP sont acceptés).`, 'error');
        continue;
      }
      if (f.size > 2 * 1024 * 1024) {
        onNotify(`Fichier ignoré pour ${f.name} : dépasse la taille maximale de 2 Mo.`, 'error');
        continue;
      }
      validFiles.push(f);
      newPreviews.push({
        url: URL.createObjectURL(f),
        name: f.name,
        size: (f.size / 1024).toFixed(0) + ' Ko',
      });
    }

    setGalleryFiles((prev) => [...prev, ...validFiles]);
    setGalleryPreviews((prev) => [...prev, ...newPreviews]);
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  // Retirer une photo de la sélection nouvelle avant upload
  const handleRemoveSelectedGalleryFile = (index) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Supprimer définitivement une photo existante de la galerie
  const handleDeleteExistingGalleryImage = async (imageId) => {
    if (!editingEvent) return;
    if (!window.confirm('Confirmez-vous la suppression de cette photo de la galerie ?')) return;

    setDeletingGalleryImageId(imageId);
    try {
      await adminService.deleteGalleryImage(editingEvent.id, imageId);
      setExistingGallery((prev) => prev.filter((img) => img.id !== imageId));
      onNotify('Photo supprimée de la galerie.', 'success');
      loadEvents();
    } catch (err) {
      onNotify('Erreur lors de la suppression de la photo.', 'error');
    } finally {
      setDeletingGalleryImageId(null);
    }
  };

  // Gérer changements formulaire texte
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Soumission (Création ou Mise à jour avec support Multipart / FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setImageValidationError('');
    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('location', formData.location);
      data.append('event_date', formData.event_date);
      data.append('status', formData.status);

      if (formData.max_capacity !== '' && formData.max_capacity !== null) {
        data.append('max_capacity', formData.max_capacity);
      } else {
        data.append('max_capacity', '');
      }

      if (imageFile) {
        data.append('image', imageFile);
      } else if (removeImage) {
        data.append('remove_image', '1');
      } else if (uploadMode === 'url' && formData.image) {
        data.append('image', formData.image);
      }

      // Ajout des fichiers de la galerie
      if (galleryFiles.length > 0) {
        for (const file of galleryFiles) {
          data.append('gallery_files[]', file);
        }
      }

      if (editingEvent) {
        data.append('_method', 'PUT');
        await adminService.updateEvent(editingEvent.id, data);
        onNotify('Événement mis à jour avec succès.', 'success');
      } else {
        await adminService.createEvent(data);
        onNotify('Événement créé avec succès.', 'success');
      }
      setIsModalOpen(false);
      loadEvents();
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
        if (err.response.data.errors?.image) {
          setImageValidationError(err.response.data.errors.image[0]);
        }
        onNotify('Veuillez corriger les champs requis.', 'error');
      } else {
        onNotify("Une erreur est survenue lors de l'enregistrement.", 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer un événement
  const handleDelete = async (id, title) => {
    if (
      !window.confirm(
        `Confirmez-vous la suppression de l'événement « ${title} » ? Cette action est irréversible.`
      )
    ) {
      return;
    }

    try {
      await adminService.deleteEvent(id);
      onNotify('Événement supprimé avec succès.', 'success');
      loadEvents();
    } catch (err) {
      onNotify('Erreur lors de la suppression.', 'error');
    }
  };

  // Basculer statut Publication
  const handleToggleStatus = async (event) => {
    const nextStatus = event.status === 'published' ? 'draft' : 'published';
    const actionWord = nextStatus === 'published' ? 'publié' : 'dépublié';

    try {
      await adminService.updateEvent(event.id, {
        status: nextStatus,
      });
      onNotify(`Événement ${actionWord} avec succès.`, 'success');
      loadEvents();
    } catch (err) {
      onNotify('Impossible de changer le statut.', 'error');
    }
  };

  // ==========================================
  // Gestion des Participants & Présences (Phase P3)
  // ==========================================
  const loadParticipantsData = useCallback(
    async (eventId, currentSearch = participantSearch, currentFilter = participantAttendanceFilter) => {
      setLoadingParticipants(true);
      try {
        const params = {
          search: currentSearch.trim() || undefined,
          attendance_status: currentFilter !== 'all' ? currentFilter : undefined,
        };
        const res = await adminService.getEventParticipants(eventId, params);
        setParticipants(res.data?.participants || []);
        setParticipantsStats(res.data?.statistics || null);
        if (res.data?.event) {
          setParticipantsEvent((prev) => (prev ? { ...prev, ...res.data.event } : res.data.event));
        }
      } catch (err) {
        console.error('Erreur chargement participants:', err);
        onNotify('Erreur lors du chargement des participants.', 'error');
      } finally {
        setLoadingParticipants(false);
      }
    },
    [participantSearch, participantAttendanceFilter, onNotify]
  );

  const handleOpenParticipants = (event) => {
    setParticipantsEvent(event);
    setParticipants([]);
    setParticipantsStats(null);
    setParticipantSearch('');
    setParticipantAttendanceFilter('all');
    setActiveParticipantsTab('list');
    setQrInputToken('');
    setQrFeedback(null);
    loadParticipantsData(event.id, '', 'all');
  };

  // Mise à jour manuelle de présence
  const handleUpdateAttendance = async (regId, status) => {
    if (!participantsEvent) return;
    try {
      await adminService.updateAttendance(participantsEvent.id, regId, {
        attendance_status: status,
      });
      onNotify(
        status === 'present'
          ? 'Présence confirmée avec succès.'
          : status === 'absent'
          ? 'Participant marqué absent.'
          : 'Statut de présence réinitialisé.',
        'success'
      );
      loadParticipantsData(participantsEvent.id);
      loadEvents();
    } catch (err) {
      onNotify(err.response?.data?.message || 'Erreur lors de la mise à jour de présence.', 'error');
    }
  };

  // Annulation administrative de l'inscription
  const handleCancelParticipant = async (regId, studentName) => {
    if (!participantsEvent) return;
    if (!window.confirm(`Confirmez-vous la désinscription de ${studentName} de cet événement ?`)) {
      return;
    }
    try {
      await adminService.cancelParticipant(participantsEvent.id, regId);
      onNotify(`L'inscription de ${studentName} a été annulée.`, 'success');
      loadParticipantsData(participantsEvent.id);
      loadEvents();
    } catch (err) {
      onNotify("Erreur lors de l'annulation du participant.", 'error');
    }
  };

  // Pointage par QR Code
  const handleQrCheckinSubmit = async (e) => {
    e?.preventDefault();
    if (!participantsEvent || !qrInputToken.trim()) return;

    setQrSubmitting(true);
    setQrFeedback(null);

    try {
      const res = await adminService.checkinQr(participantsEvent.id, {
        qr_token: qrInputToken.trim(),
      });
      setQrFeedback({
        success: true,
        message: res.data?.message || 'Billet validé avec succès !',
        student: res.data?.student,
        checked_in_at: res.data?.checked_in_at,
      });
      setQrInputToken('');
      loadParticipantsData(participantsEvent.id);
      loadEvents();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      setQrFeedback({
        success: false,
        already_used: status === 409,
        unapproved: status === 403,
        message: data?.message || 'Billet invalide ou erreur de pointage.',
        student: data?.student,
      });
    } finally {
      setQrSubmitting(false);
    }
  };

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
              placeholder="🔍 Titre, lieu ou description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {/* Filtre Domaine */}
            <select
              className="admin-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Tous les domaines</option>
              <option value="Culture">📚 Culture</option>
              <option value="Art">🎨 Art</option>
              <option value="Sport">⚽ Sport</option>
              <option value="Social">🤝 Social</option>
            </select>

            {/* Filtre Statut */}
            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="published">🟢 Publiés</option>
              <option value="draft">🟡 Brouillons</option>
              <option value="cancelled">🔴 Annulés</option>
            </select>
          </div>

          <button type="button" className="admin-btn-primary" onClick={handleOpenCreate}>
            <span>➕</span> Nouvel Événement
          </button>
        </div>

        {/* Tableau des Événements */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Événement</th>
                <th>Domaine</th>
                <th>Date</th>
                <th>Capacité & Inscrits</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    <p>Chargement des événements...</p>
                  </td>
                </tr>
              ) : events.length > 0 ? (
                events.map((ev) => {
                  const evImgUrl = ev.image_url || (ev.image ? getImageUrl(ev.image) : null);
                  const isFull = ev.is_full;
                  const galleryCount = ev.gallery_images?.length || 0;

                  return (
                    <tr key={ev.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {evImgUrl ? (
                            <img
                              src={evImgUrl}
                              alt={ev.title}
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                flexShrink: 0,
                                border: '1px solid var(--color-border)',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(216, 183, 122, 0.15)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                flexShrink: 0,
                              }}
                            >
                              {ev.category === 'Art'
                                ? '🎨'
                                : ev.category === 'Sport'
                                ? '⚽'
                                : ev.category === 'Social'
                                ? '🤝'
                                : '📚'}
                            </div>
                          )}
                          <div>
                            <strong>{ev.title}</strong>
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--color-gray-500)',
                                maxWidth: '260px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              📍 {ev.location}
                              {galleryCount > 0 && ` • 🖼️ ${galleryCount} photo(s)`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className="admin-badge"
                          style={{
                            backgroundColor: 'var(--color-light)',
                            color: 'var(--color-primary)',
                          }}
                        >
                          {ev.category}
                        </span>
                      </td>
                      <td>
                        <strong>
                          {ev.event_date
                            ? new Date(ev.event_date).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span
                            className="admin-badge"
                            style={{
                              backgroundColor: isFull ? 'rgba(239, 68, 68, 0.12)' : 'rgba(184, 149, 96, 0.12)',
                              color: isFull ? '#dc2626' : '#8c6833',
                              fontWeight: 600,
                            }}
                          >
                            👥 {ev.registered_count || 0} / {ev.max_capacity ? ev.max_capacity : '∞'}
                          </span>
                          {ev.max_capacity && (
                            <small style={{ fontSize: '0.7rem', color: isFull ? '#dc2626' : 'var(--color-text-muted)' }}>
                              {isFull ? '⛔ Complet' : `${ev.places_left ?? (ev.max_capacity - (ev.registered_count || 0))} place(s) dispo.`}
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`admin-badge ${ev.status}`}>
                          {ev.status === 'published'
                            ? '🟢 Publié'
                            : ev.status === 'draft'
                            ? '🟡 Brouillon'
                            : '🔴 Annulé'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions" style={{ justifyContent: 'flex-end', gap: '6px' }}>
                          {/* Bouton Participants & Présences */}
                          <button
                            type="button"
                            className="admin-action-btn btn-view"
                            title="Gérer les inscriptions et pointer les présences"
                            style={{
                              backgroundColor: 'rgba(184, 149, 96, 0.12)',
                              borderColor: 'var(--color-accent-border)',
                              color: '#8c6833',
                              fontWeight: 600,
                            }}
                            onClick={() => handleOpenParticipants(ev)}
                          >
                            👥 Présences ({ev.registered_count || 0})
                          </button>

                          {/* Publier / Dépublier */}
                          <button
                            type="button"
                            className="admin-action-btn"
                            title={
                              ev.status === 'published'
                                ? 'Passer en brouillon'
                                : 'Publier sur le site'
                            }
                            onClick={() => handleToggleStatus(ev)}
                          >
                            {ev.status === 'published' ? '🔒' : '🚀'}
                          </button>

                          {/* Modifier */}
                          <button
                            type="button"
                            className="admin-action-btn btn-edit"
                            title="Modifier l'événement et la galerie"
                            onClick={() => handleOpenEdit(ev)}
                          >
                            ✏️
                          </button>

                          {/* Supprimer */}
                          <button
                            type="button"
                            className="admin-action-btn btn-delete"
                            title="Supprimer définitivement"
                            onClick={() => handleDelete(ev.id, ev.title)}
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
                  <td colSpan="6" className="admin-empty">
                    <p>Aucun événement ne correspond à vos critères.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================== */}
      {/* Modal Créer / Modifier Événement (avec Galerie Multi-photos) */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '720px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
          >
            <div className="admin-modal-header">
              <h3>{editingEvent ? "✏️ Modifier l'Événement" : '➕ Nouvel Événement EVENTAURA'}</h3>
              <button className="admin-modal-close" onClick={() => setIsModalOpen(false)}>
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="admin-form"
              style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}
            >
              <div className="admin-modal-body" style={{ overflowY: 'auto' }}>
                {/* Titre */}
                <div className="admin-form-group">
                  <label>Titre de l'événement *</label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="Ex: AURA DAY — Journée d'intégration"
                    value={formData.title}
                    onChange={handleChange}
                  />
                  {formErrors.title && <span className="field-error">{formErrors.title[0]}</span>}
                </div>

                {/* Catégorie & Statut */}
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Domaine / Catégorie *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="Culture">📚 Culture</option>
                      <option value="Art">🎨 Art</option>
                      <option value="Sport">⚽ Sport</option>
                      <option value="Social">🤝 Social</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label>Statut de publication</label>
                    <select name="status" value={formData.status} onChange={handleChange}>
                      <option value="published">🟢 Publié (Visible sur le site)</option>
                      <option value="draft">🟡 Brouillon (Interne)</option>
                      <option value="cancelled">🔴 Annulé</option>
                    </select>
                  </div>
                </div>

                {/* Date, Lieu & Capacité */}
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Date de l'événement *</label>
                    <input
                      type="date"
                      name="event_date"
                      required
                      value={formData.event_date}
                      onChange={handleChange}
                    />
                    {formErrors.event_date && (
                      <span className="field-error">{formErrors.event_date[0]}</span>
                    )}
                  </div>

                  <div className="admin-form-group">
                    <label>Lieu *</label>
                    <input
                      type="text"
                      name="location"
                      required
                      placeholder="Ex: Amphithéâtre ENS Casablanca"
                      value={formData.location}
                      onChange={handleChange}
                    />
                    {formErrors.location && (
                      <span className="field-error">{formErrors.location[0]}</span>
                    )}
                  </div>
                </div>

                {/* Capacité maximale (Phase P3) */}
                <div className="admin-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label>Capacité d'accueil maximale (places)</label>
                    <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                      Laisser vide pour illimité
                    </small>
                  </div>
                  <input
                    type="number"
                    name="max_capacity"
                    min="1"
                    step="1"
                    placeholder="Ex: 50 (illimité si vide)"
                    value={formData.max_capacity}
                    onChange={handleChange}
                  />
                  {formErrors.max_capacity && (
                    <span className="field-error">{formErrors.max_capacity[0]}</span>
                  )}
                </div>

                {/* Section Image Principale */}
                <div className="admin-form-group">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px',
                    }}
                  >
                    <label style={{ margin: 0 }}>Image principale de couverture</label>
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
                          <img
                            src={imagePreview}
                            alt="Aperçu événement"
                            className="admin-preview-thumbnail"
                          />
                          <div className="admin-preview-info">
                            <strong>{imageFile ? imageFile.name : 'Image actuelle'}</strong>
                            <small>
                              {imageFile
                                ? `${(imageFile.size / 1024).toFixed(1)} Ko`
                                : 'Stockée sur le serveur'}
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
                            <strong>Cliquez pour choisir une image de couverture</strong>
                          </p>
                          <span className="dropzone-hint">
                            Formats : JPG, PNG, WEBP (Max : 2 Mo)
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
                        placeholder="https://images.unsplash.com/... (optionnel)"
                        value={formData.image}
                        onChange={handleChange}
                      />
                    </div>
                  )}

                  {imageValidationError && (
                    <span className="field-error" style={{ display: 'block', marginTop: '6px' }}>
                      ⚠️ {imageValidationError}
                    </span>
                  )}
                  {formErrors.image && <span className="field-error">{formErrors.image[0]}</span>}
                </div>

                {/* Section Galerie Photos Multiples (Phase P3) */}
                <div className="admin-form-group" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div>
                      <label style={{ margin: 0, fontWeight: 600 }}>🖼️ Galerie Photos Multiples</label>
                      <small style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>
                        Ajoutez plusieurs photos d'ambiance ou souvenirs (JPG, PNG, WEBP • Max 2 Mo/fichier)
                      </small>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-action-small"
                      onClick={() => galleryInputRef.current?.click()}
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      ➕ Ajouter des photos
                    </button>
                    <input
                      ref={galleryInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      style={{ display: 'none' }}
                      onChange={handleGalleryFilesSelect}
                    />
                  </div>

                  {/* Photos existantes de la galerie */}
                  {existingGallery.length > 0 && (
                    <div style={{ marginBottom: '14px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                        Photos déjà enregistrées ({existingGallery.length})
                      </span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '10px', marginTop: '6px' }}>
                        {existingGallery.map((img) => (
                          <div
                            key={img.id}
                            style={{
                              position: 'relative',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              border: '1px solid var(--color-border)',
                              height: '75px',
                            }}
                          >
                            <img
                              src={img.image_url}
                              alt="Galerie"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteExistingGalleryImage(img.id)}
                              disabled={deletingGalleryImageId === img.id}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                backgroundColor: 'rgba(239, 68, 68, 0.85)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '50%',
                                width: '22px',
                                height: '22px',
                                fontSize: '0.7rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              title="Supprimer cette photo"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Nouvelles photos prêtes à être téléversées */}
                  {galleryPreviews.length > 0 && (
                    <div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-accent)', textTransform: 'uppercase' }}>
                        Nouvelles photos à envoyer ({galleryPreviews.length})
                      </span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '10px', marginTop: '6px' }}>
                        {galleryPreviews.map((prev, idx) => (
                          <div
                            key={idx}
                            style={{
                              position: 'relative',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              border: '1px dashed var(--color-accent)',
                              height: '75px',
                            }}
                          >
                            <img
                              src={prev.url}
                              alt={prev.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveSelectedGalleryFile(idx)}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                backgroundColor: 'rgba(23, 23, 23, 0.75)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '50%',
                                width: '22px',
                                height: '22px',
                                fontSize: '0.7rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              title="Retirer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {existingGallery.length === 0 && galleryPreviews.length === 0 && (
                    <div
                      style={{
                        padding: '16px',
                        border: '1px dashed var(--color-border)',
                        borderRadius: '8px',
                        textAlign: 'center',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                      }}
                      onClick={() => galleryInputRef.current?.click()}
                    >
                      📷 Aucune photo supplémentaire sélectionnée. Cliquez pour ajouter des photos.
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="admin-form-group">
                  <label>Description détaillée *</label>
                  <textarea
                    name="description"
                    required
                    placeholder="Présentation de l'événement, programme, objectifs et inscriptions..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                  ></textarea>
                  {formErrors.description && (
                    <span className="field-error">{formErrors.description[0]}</span>
                  )}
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
                <button type="submit" className="admin-btn-primary" disabled={submitting}>
                  {submitting
                    ? 'Enregistrement en cours...'
                    : editingEvent
                    ? 'Enregistrer les modifications'
                    : "Créer l'événement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* Modal Participants & Émargement QR Code (Phase P3)       */}
      {/* ======================================================== */}
      {participantsEvent && (
        <div className="admin-modal-backdrop" onClick={() => setParticipantsEvent(null)}>
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '960px',
              width: '95%',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Entête Modal */}
            <div className="admin-modal-header" style={{ alignItems: 'flex-start' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontWeight: 600,
                    color: 'var(--color-accent)',
                  }}
                >
                  Contrôle d’Accès & Émargement Officiel
                </span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '1.4rem' }}>
                  👥 {participantsEvent.title}
                </h3>
                <small style={{ color: 'var(--color-text-muted)' }}>
                  📍 {participantsEvent.location} • 📅{' '}
                  {participantsEvent.event_date
                    ? new Date(participantsEvent.event_date).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : ''}
                </small>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setParticipantsEvent(null)}
              >
                ×
              </button>
            </div>

            {/* Statistiques en temps réel */}
            {participantsStats && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '12px',
                  padding: '16px 24px',
                  backgroundColor: 'var(--color-surface-subtle)',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                    Total Inscrits
                  </span>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text)' }}>
                    {participantsStats.total_registered}
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#10b981', textTransform: 'uppercase', fontWeight: 600 }}>
                    Présents Confirmés
                  </span>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#10b981' }}>
                    {participantsStats.total_present}
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#ef4444', textTransform: 'uppercase', fontWeight: 600 }}>
                    Absents
                  </span>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#ef4444' }}>
                    {participantsStats.total_absent}
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-accent)', textTransform: 'uppercase', fontWeight: 600 }}>
                    Taux de Présence
                  </span>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                    {participantsStats.attendance_rate}%
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                    Capacité
                  </span>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-text)' }}>
                    {participantsStats.total_registered} / {participantsEvent.max_capacity || '∞'}
                  </div>
                </div>
              </div>
            )}

            {/* Onglets internes : Liste d'émargement VS Scanner QR Code */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                padding: '12px 24px',
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
            >
              <button
                type="button"
                className={`admin-action-btn ${activeParticipantsTab === 'list' ? 'btn-view' : ''}`}
                style={{
                  fontWeight: activeParticipantsTab === 'list' ? 600 : 400,
                  backgroundColor: activeParticipantsTab === 'list' ? 'rgba(184, 149, 96, 0.15)' : 'transparent',
                  borderColor: activeParticipantsTab === 'list' ? 'var(--color-accent-border)' : 'var(--color-border)',
                  color: activeParticipantsTab === 'list' ? '#8c6833' : 'var(--color-text)',
                }}
                onClick={() => setActiveParticipantsTab('list')}
              >
                📋 Liste d'Émargement ({participants.length})
              </button>

              <button
                type="button"
                className={`admin-action-btn ${activeParticipantsTab === 'qr' ? 'btn-view' : ''}`}
                style={{
                  fontWeight: activeParticipantsTab === 'qr' ? 600 : 400,
                  backgroundColor: activeParticipantsTab === 'qr' ? 'rgba(184, 149, 96, 0.15)' : 'transparent',
                  borderColor: activeParticipantsTab === 'qr' ? 'var(--color-accent-border)' : 'var(--color-border)',
                  color: activeParticipantsTab === 'qr' ? '#8c6833' : 'var(--color-text)',
                }}
                onClick={() => setActiveParticipantsTab('qr')}
              >
                📷 Pointage & Scanner QR Code
              </button>
            </div>

            {/* Corps Modal */}
            <div className="admin-modal-body" style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
              {activeParticipantsTab === 'list' ? (
                <div>
                  {/* Filtres de la liste */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      flexWrap: 'wrap',
                      marginBottom: '16px',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="text"
                      className="admin-search-input"
                      style={{ flex: 1, minWidth: '220px' }}
                      placeholder="🔍 Rechercher par nom, n° carte ou filière..."
                      value={participantSearch}
                      onChange={(e) => {
                        setParticipantSearch(e.target.value);
                        loadParticipantsData(participantsEvent.id, e.target.value, participantAttendanceFilter);
                      }}
                    />

                    <select
                      className="admin-select"
                      value={participantAttendanceFilter}
                      onChange={(e) => {
                        setParticipantAttendanceFilter(e.target.value);
                        loadParticipantsData(participantsEvent.id, participantSearch, e.target.value);
                      }}
                    >
                      <option value="all">Tous les états de présence</option>
                      <option value="registered">⏳ Non pointé / En attente</option>
                      <option value="present">✅ Présents</option>
                      <option value="absent">❌ Absents</option>
                    </select>
                  </div>

                  {/* Tableau des participants */}
                  {loadingParticipants ? (
                    <div style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-muted)' }}>
                      Chargement des participants...
                    </div>
                  ) : participants.length > 0 ? (
                    <div className="admin-table-container">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Étudiant Participant</th>
                            <th>N° Carte / Filière</th>
                            <th>Date d'inscription</th>
                            <th>Présence</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {participants.map((reg) => {
                            const student = reg.user;
                            const profile = student?.studentProfile;
                            const isPresent = reg.attendance_status === 'present';
                            const isAbsent = reg.attendance_status === 'absent';

                            return (
                              <tr key={reg.id}>
                                <td>
                                  <div>
                                    <strong>{student?.name || 'Étudiant'}</strong>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                      {student?.email}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div style={{ fontSize: '0.85rem' }}>
                                    <strong>{profile?.student_card_number || '—'}</strong>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                      {profile?.specialty || 'ENS Casablanca'}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ fontSize: '0.82rem' }}>
                                    {reg.registered_at
                                      ? new Date(reg.registered_at).toLocaleDateString('fr-FR', {
                                          day: 'numeric',
                                          month: 'short',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })
                                      : '—'}
                                  </span>
                                </td>
                                <td>
                                  {isPresent ? (
                                    <span
                                      className="admin-badge"
                                      style={{
                                        backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                        color: '#059669',
                                        fontWeight: 600,
                                      }}
                                    >
                                      ✅ Présent
                                      {reg.attended_at && (
                                        <small style={{ display: 'block', fontSize: '0.65rem' }}>
                                          {new Date(reg.attended_at).toLocaleTimeString('fr-FR', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                          })}
                                          {reg.checkin_method === 'qr' ? ' (QR)' : ''}
                                        </small>
                                      )}
                                    </span>
                                  ) : isAbsent ? (
                                    <span
                                      className="admin-badge"
                                      style={{
                                        backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                        color: '#dc2626',
                                        fontWeight: 600,
                                      }}
                                    >
                                      ❌ Absent
                                    </span>
                                  ) : (
                                    <span
                                      className="admin-badge"
                                      style={{
                                        backgroundColor: 'rgba(184, 149, 96, 0.1)',
                                        color: '#8c6833',
                                      }}
                                    >
                                      ⏳ En attente
                                    </span>
                                  )}
                                </td>
                                <td>
                                  <div
                                    className="admin-actions"
                                    style={{ justifyContent: 'flex-end', gap: '4px' }}
                                  >
                                    {!isPresent ? (
                                      <button
                                        type="button"
                                        className="admin-action-btn"
                                        style={{
                                          color: '#059669',
                                          borderColor: 'rgba(16, 185, 129, 0.3)',
                                          fontSize: '0.75rem',
                                          padding: '4px 8px',
                                        }}
                                        onClick={() => handleUpdateAttendance(reg.id, 'present')}
                                        title="Marquer présent"
                                      >
                                        ✅ Présent
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="admin-action-btn"
                                        style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                                        onClick={() => handleUpdateAttendance(reg.id, 'registered')}
                                        title="Annuler le pointage"
                                      >
                                        🔄 Réinit
                                      </button>
                                    )}

                                    {!isAbsent && (
                                      <button
                                        type="button"
                                        className="admin-action-btn"
                                        style={{
                                          color: '#dc2626',
                                          borderColor: 'rgba(239, 68, 68, 0.3)',
                                          fontSize: '0.75rem',
                                          padding: '4px 8px',
                                        }}
                                        onClick={() => handleUpdateAttendance(reg.id, 'absent')}
                                        title="Marquer absent"
                                      >
                                        ❌ Absent
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      className="admin-action-btn btn-delete"
                                      style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                                      onClick={() => handleCancelParticipant(reg.id, student?.name)}
                                      title="Désinscrire ce participant"
                                    >
                                      🚫
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-text-muted)' }}>
                      Aucun participant inscrit correspondant aux critères.
                    </div>
                  )}
                </div>
              ) : (
                /* Onglet Scanner & Pointage QR Code */
                <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div
                    style={{
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '12px',
                      padding: '24px',
                      boxShadow: 'var(--shadow-xs)',
                    }}
                  >
                    <h4 style={{ margin: '0 0 8px 0', fontFamily: 'var(--font-heading)', fontSize: '1.2rem' }}>
                      📷 Scanner ou Saisie du Pass Billet
                    </h4>
                    <p style={{ margin: '0 0 16px 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                      Scannez le QR Code de l'étudiant avec votre douchette / lecteur optique, ou collez le token sécurisé ci-dessous :
                    </p>

                    <form onSubmit={handleQrCheckinSubmit} style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="text"
                        className="admin-search-input"
                        style={{ flex: 1, fontFamily: 'monospace', fontSize: '0.92rem' }}
                        placeholder="Ex: 4a2b9c8d... (ou scan douchette)"
                        value={qrInputToken}
                        onChange={(e) => setQrInputToken(e.target.value)}
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="admin-btn-primary"
                        disabled={qrSubmitting || !qrInputToken.trim()}
                        style={{ padding: '8px 18px' }}
                      >
                        {qrSubmitting ? 'Validation...' : 'Valider'}
                      </button>
                    </form>
                  </div>

                  {/* Résultat du scan */}
                  {qrFeedback && (
                    <div
                      style={{
                        padding: '18px 22px',
                        borderRadius: '12px',
                        border: qrFeedback.success
                          ? '1px solid #10b981'
                          : qrFeedback.already_used
                          ? '1px solid #f59e0b'
                          : '1px solid #ef4444',
                        backgroundColor: qrFeedback.success
                          ? 'rgba(16, 185, 129, 0.08)'
                          : qrFeedback.already_used
                          ? 'rgba(245, 158, 11, 0.08)'
                          : 'rgba(239, 68, 68, 0.08)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '1.4rem' }}>
                          {qrFeedback.success ? '✅' : qrFeedback.already_used ? '⚠️' : '❌'}
                        </span>
                        <div>
                          <strong
                            style={{
                              fontSize: '1.05rem',
                              color: qrFeedback.success
                                ? '#059669'
                                : qrFeedback.already_used
                                ? '#d97706'
                                : '#dc2626',
                            }}
                          >
                            {qrFeedback.success
                              ? 'Accès Autorisé • Présence Validée'
                              : qrFeedback.already_used
                              ? 'Billet Déjà Validé (Double Scan Détecté)'
                              : 'Accès Refusé'}
                          </strong>
                          <div style={{ fontSize: '0.86rem', color: 'var(--color-text)', marginTop: '2px' }}>
                            {qrFeedback.message}
                          </div>
                        </div>
                      </div>

                      {qrFeedback.student && (
                        <div
                          style={{
                            marginTop: '12px',
                            paddingTop: '10px',
                            borderTop: '1px dashed var(--color-border)',
                            fontSize: '0.85rem',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '8px',
                          }}
                        >
                          <div>
                            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>Étudiant :</span>
                            <div><strong>{qrFeedback.student.name || qrFeedback.student}</strong></div>
                          </div>
                          {qrFeedback.student.student_card_number && (
                            <div>
                              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>N° Carte :</span>
                              <div>{qrFeedback.student.student_card_number}</div>
                            </div>
                          )}
                          {qrFeedback.student.specialty && (
                            <div>
                              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>Filière :</span>
                              <div>{qrFeedback.student.specialty}</div>
                            </div>
                          )}
                          {qrFeedback.checked_in_at && (
                            <div>
                              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>Horodatage :</span>
                              <div>{new Date(qrFeedback.checked_in_at).toLocaleTimeString('fr-FR')}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Consignes du pointage */}
                  <div
                    style={{
                      background: 'rgba(184, 149, 96, 0.08)',
                      borderLeft: '3px solid var(--color-accent)',
                      padding: '14px 18px',
                      borderRadius: '6px',
                      fontSize: '0.82rem',
                      color: 'var(--color-text-muted)',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>💡 Sécurité anti-fraude active :</strong>
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                      <li>Chaque QR code contient un jeton cryptographique aléatoire de 64 caractères.</li>
                      <li>Le serveur vérifie instantanément que l'adhésion de l'étudiant est validée (Approved).</li>
                      <li>Tout deuxième scan est bloqué avec alerte d'antériorité et affichage du responsable.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setParticipantsEvent(null)}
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

export default EventsTab;

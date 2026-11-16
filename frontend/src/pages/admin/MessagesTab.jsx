import React, { useState, useEffect, useCallback } from 'react';
import { adminService } from '../../services/api';

function MessagesTab({ onNotify }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal lecture de message
  const [readingMessage, setReadingMessage] = useState(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
      };

      const response = await adminService.getMessages(params);
      setMessages(response.data.data || response.data || []);
    } catch (err) {
      console.error('Erreur chargement messages:', err);
      onNotify('Erreur lors du chargement des messages.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMessages();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadMessages]);

  // Changer le statut d'un message
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await adminService.updateMessageStatus(id, newStatus);
      const statusLabels = {
        new: 'Nouveau',
        in_progress: 'En cours',
        resolved: 'Traité',
      };
      onNotify(`Statut changé à « ${statusLabels[newStatus]} ».`, 'success');
      loadMessages();
      if (readingMessage && readingMessage.id === id) {
        setReadingMessage(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      onNotify('Erreur lors de la mise à jour du statut.', 'error');
    }
  };

  // Supprimer un message
  const handleDelete = async (id, senderName) => {
    if (!window.confirm(`Confirmez-vous la suppression du message de « ${senderName} » ?`)) return;

    try {
      await adminService.deleteMessage(id);
      onNotify('Message supprimé.', 'success');
      if (readingMessage && readingMessage.id === id) setReadingMessage(null);
      loadMessages();
    } catch (err) {
      onNotify('Erreur lors de la suppression.', 'error');
    }
  };

  return (
    <div>
      <div className="admin-table-wrapper">
        <div className="admin-table-toolbar">
          <div className="admin-table-filters">
            <input
              type="text"
              className="admin-search-input"
              placeholder="🔍 Recherche par nom, email, sujet..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="admin-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="new">🔵 Nouveau</option>
              <option value="in_progress">🟡 En cours</option>
              <option value="resolved">🟢 Traité</option>
            </select>

            <select
              className="admin-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Toutes les catégories</option>
              <option value="Question">Question</option>
              <option value="Suggestion">Suggestion</option>
              <option value="Réclamation">Réclamation</option>
              <option value="Demande d'information">Demande d'information</option>
              <option value="Signalement d'un problème">Signalement d'un problème</option>
            </select>
          </div>

          <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-gray-600)', fontWeight: 600 }}>
            {messages.length} message(s)
          </span>
        </div>

        {/* Tableau des Messages */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Expéditeur</th>
                <th>Catégorie</th>
                <th>Sujet</th>
                <th>Date de réception</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    <p>Chargement des messages...</p>
                  </td>
                </tr>
              ) : messages.length > 0 ? (
                messages.map((msg) => (
                  <tr key={msg.id}>
                    <td>
                      <div>
                        <strong>{msg.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                          {msg.email}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: 'rgba(184, 149, 96, 0.12)',
                          color: 'var(--color-primary)',
                          border: '1px solid rgba(184, 149, 96, 0.25)',
                        }}
                      >
                        {msg.category || 'Général'}
                      </span>
                    </td>
                    <td>
                      <div
                        style={{
                          fontWeight: msg.status === 'new' ? 700 : 500,
                          color: msg.status === 'new' ? 'var(--color-primary)' : 'inherit',
                          maxWidth: '300px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {msg.subject}
                      </div>
                    </td>
                    <td>
                      {msg.created_at
                        ? new Date(msg.created_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td>
                      <select
                        value={msg.status}
                        onChange={(e) => handleUpdateStatus(msg.id, e.target.value)}
                        className={`admin-badge ${msg.status}`}
                        style={{ cursor: 'pointer', border: 'none', outline: 'none' }}
                      >
                        <option value="new">🔵 Nouveau</option>
                        <option value="in_progress">🟡 En cours</option>
                        <option value="resolved">🟢 Traité</option>
                      </select>
                    </td>
                    <td>
                      <div className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-action-btn btn-view"
                          onClick={() => setReadingMessage(msg)}
                        >
                          📖 Lire
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn btn-delete"
                          onClick={() => handleDelete(msg.id, msg.name)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    <div className="admin-empty-icon">📬</div>
                    <p>Aucun message reçu pour le moment.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Consultation Message */}
      {readingMessage && (
        <div className="admin-modal-backdrop" onClick={() => setReadingMessage(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>📬 Message de {readingMessage.name}</h3>
              <button className="admin-modal-close" onClick={() => setReadingMessage(null)}>×</button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid" style={{ marginBottom: '20px' }}>
                <div className="admin-detail-item">
                  <span className="admin-detail-label">Expéditeur</span>
                  <span className="admin-detail-val">{readingMessage.name}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Email de réponse</span>
                  <span className="admin-detail-val">
                    <a href={`mailto:${readingMessage.email}`} style={{ color: 'var(--color-secondary-dark)' }}>
                      {readingMessage.email} ↗
                    </a>
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Catégorie</span>
                  <span className="admin-detail-val" style={{ fontWeight: 600, color: 'var(--color-secondary-dark)' }}>
                    🏷️ {readingMessage.category || 'Non spécifiée'}
                  </span>
                </div>

                <div className="admin-detail-item full-width">
                  <span className="admin-detail-label">Sujet de la demande</span>
                  <span className="admin-detail-val" style={{ fontSize: 'var(--fs-base)', color: 'var(--color-primary)' }}>
                    {readingMessage.subject}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Date de réception</span>
                  <span className="admin-detail-val">
                    {new Date(readingMessage.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-label">Statut du traitement</span>
                  <div>
                    <select
                      value={readingMessage.status}
                      onChange={(e) => handleUpdateStatus(readingMessage.id, e.target.value)}
                      className={`admin-badge ${readingMessage.status}`}
                      style={{ cursor: 'pointer', padding: '6px 12px' }}
                    >
                      <option value="new">🔵 Nouveau</option>
                      <option value="in_progress">🟡 En cours</option>
                      <option value="resolved">🟢 Traité</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Contenu du message */}
              <div style={{ marginTop: '16px' }}>
                <span className="admin-detail-label" style={{ display: 'block', marginBottom: '8px' }}>
                  Contenu du message
                </span>
                <div className="admin-message-bubble">
                  {readingMessage.message}
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <a
                href={`mailto:${readingMessage.email}?subject=Re: ${encodeURIComponent(readingMessage.subject)}`}
                className="admin-btn-primary"
                style={{ textDecoration: 'none' }}
              >
                ✉️ Répondre par Email
              </a>
              <button
                type="button"
                className="admin-action-btn"
                onClick={() => setReadingMessage(null)}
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

export default MessagesTab;


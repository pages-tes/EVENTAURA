import React from 'react';

function OverviewTab({ stats, onNavigateTab }) {
  if (!stats) {
    return (
      <div className="admin-empty">
        <div className="admin-empty-icon">⏳</div>
        <p>Chargement des données statistiques...</p>
      </div>
    );
  }

  const { members, events, announcements, messages, recent_members, recent_messages } = stats;

  // Calcul max pour les barres graphiques
  const maxSpecialty = Math.max(...(members?.by_specialty?.map(s => s.count) || [1]), 1);
  const maxCategory = Math.max(...(events?.by_category?.map(c => c.count) || [1]), 1);

  return (
    <div>
      {/* 1. Cartes Statistiques Principales */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card stat-approved" onClick={() => onNavigateTab('members')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon members">✅</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{members?.approved ?? 0}</span>
            <span className="admin-stat-label">Adhérents validés</span>
          </div>
        </div>

        <div className="admin-stat-card stat-pending" onClick={() => onNavigateTab('members')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon pending">⏳</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{members?.pending ?? 0}</span>
            <span className="admin-stat-label">Demandes en attente</span>
          </div>
        </div>

        <div className="admin-stat-card stat-rejected" onClick={() => onNavigateTab('members')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon rejected">❌</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{members?.rejected ?? 0}</span>
            <span className="admin-stat-label">Demandes refusées</span>
          </div>
        </div>

        <div className="admin-stat-card stat-events" onClick={() => onNavigateTab('events')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon events">🎪</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{events?.total ?? 0}</span>
            <span className="admin-stat-label">Total Événements</span>
          </div>
        </div>

        <div className="admin-stat-card stat-events" onClick={() => onNavigateTab('announcements')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon events" style={{ backgroundColor: 'rgba(91, 140, 141, 0.15)' }}>📢</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{announcements?.published ?? announcements?.total ?? 0}</span>
            <span className="admin-stat-label">Annonces publiées</span>
          </div>
        </div>

        <div className="admin-stat-card stat-messages" onClick={() => onNavigateTab('messages')} style={{ cursor: 'pointer' }}>
          <div className="admin-stat-icon messages">📬</div>
          <div className="admin-stat-details">
            <span className="admin-stat-value">{messages?.total ?? 0}</span>
            <span className="admin-stat-label">Messages reçus</span>
          </div>
        </div>
      </div>

      {/* 2. Graphiques de répartition */}
      <div className="admin-analytics-grid">
        {/* Graphique 1 : Spécialités des étudiants */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>📊 Répartition des Adhérents par Filière</h3>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-gray-500)' }}>
              Total : {members?.total ?? 0}
            </span>
          </div>
          <div className="admin-card-body">
            {members?.by_specialty && members.by_specialty.length > 0 ? (
              <div className="admin-chart-list">
                {members.by_specialty.map((item, idx) => (
                  <div key={idx} className="admin-chart-item">
                    <div className="admin-chart-item-header">
                      <span className="admin-chart-item-label">{item.specialty || 'Non précisé'}</span>
                      <span className="admin-chart-item-count">{item.count} étudiant(s)</span>
                    </div>
                    <div className="admin-chart-bar-bg">
                      <div
                        className="admin-chart-bar-fill"
                        style={{ width: `${Math.round((item.count / maxSpecialty) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-empty">Aucune donnée disponible</div>
            )}
          </div>
        </div>

        {/* Graphique 2 : Événements par catégorie */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>🎨 Événements par Domaine d'Action</h3>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-gray-500)' }}>
              {events?.published ?? 0} publié(s)
            </span>
          </div>
          <div className="admin-card-body">
            {events?.by_category && events.by_category.length > 0 ? (
              <div className="admin-chart-list">
                {events.by_category.map((cat, idx) => (
                  <div key={idx} className="admin-chart-item">
                    <div className="admin-chart-item-header">
                      <span className="admin-chart-item-label">
                        {cat.category === 'Art' ? '🎨' : cat.category === 'Sport' ? '⚽' : cat.category === 'Social' ? '🤝' : '📚'} {cat.category}
                      </span>
                      <span className="admin-chart-item-count">{cat.count} événement(s)</span>
                    </div>
                    <div className="admin-chart-bar-bg">
                      <div
                        className="admin-chart-bar-fill blue"
                        style={{ width: `${Math.round((cat.count / maxCategory) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-empty">Aucun événement enregistré</div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Dernières inscriptions & Derniers messages */}
      <div className="admin-analytics-grid">
        {/* Dernières Inscriptions */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>🎓 Dernières Inscriptions Reçues</h3>
            <button
              onClick={() => onNavigateTab('members')}
              className="admin-action-btn btn-view"
            >
              Gérer les membres →
            </button>
          </div>
          <div className="admin-card-body" style={{ padding: 0 }}>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Carte</th>
                    <th>Filière</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recent_members && recent_members.length > 0 ? (
                    recent_members.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.user?.name || '—'}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                            {m.user?.email}
                          </div>
                        </td>
                        <td><code>{m.student_card_number}</code></td>
                        <td>{m.specialty}</td>
                        <td>
                          <span className={`admin-badge ${m.membership_status}`}>
                            {m.membership_status === 'approved' ? 'Validé' : m.membership_status === 'rejected' ? 'Refusé' : 'En attente'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="admin-empty">Aucune inscription pour le moment</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Derniers Messages */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>📬 Derniers Messages de Contact</h3>
            <button
              onClick={() => onNavigateTab('messages')}
              className="admin-action-btn btn-view"
            >
              Voir la boîte →
            </button>
          </div>
          <div className="admin-card-body" style={{ padding: 0 }}>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Expéditeur</th>
                    <th>Sujet</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recent_messages && recent_messages.length > 0 ? (
                    recent_messages.map((msg) => (
                      <tr key={msg.id}>
                        <td>
                          <strong>{msg.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                            {msg.email}
                          </div>
                        </td>
                        <td>
                          <div style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {msg.subject}
                          </div>
                        </td>
                        <td>
                          <span className={`admin-badge ${msg.status}`}>
                            {msg.status === 'new' ? 'Nouveau' : msg.status === 'in_progress' ? 'En cours' : 'Traité'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="admin-empty">Aucun message reçu</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;

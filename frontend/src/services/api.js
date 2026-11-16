/**
 * EVENTAURA — API Service
 * ========================
 * Configuration Axios avec intercepteur de token Sanctum.
 */
import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur : injecte automatiquement le token Bearer si présent
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eventaura_token');
  if (token) {
    if (config.headers?.set) {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Intercepteur réponse : gère les 401 (token expiré/invalide)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const token = localStorage.getItem('eventaura_token');
      const requestUrl = error.config?.url || '';
      // Ne déconnecter que si l'utilisateur avait une session active et qu'une ressource protégée a refusé le token
      if (token && !requestUrl.includes('/login')) {
        localStorage.removeItem('eventaura_token');
        localStorage.removeItem('eventaura_user');
        localStorage.removeItem('eventaura_profile');
        const path = window.location.pathname;
        if (path !== '/login' && path !== '/register') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// Services Auth
// ==========================================
export const authService = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  getProfile: () => api.get('/profile'),
  updatePassword: (data) => api.put('/profile/password', data),
};

// ==========================================
// Services Événements Publics & Inscriptions Membres
// ==========================================
export const eventService = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  register: (id) => api.post(`/events/${id}/register`),
  cancelRegistration: (id) => api.delete(`/events/${id}/register`),
  getMyEvents: () => api.get('/my-events'),
};

// ==========================================
// Services Annonces Publiques
// ==========================================
export const announcementService = {
  getAll: (params) => api.get('/announcements', { params }),
  getById: (id) => api.get(`/announcements/${id}`),
};

// ==========================================
// Services Contact
// ==========================================
export const contactService = {
  send: (data) => api.post('/contact', data),
};

// ==========================================
// Services Profil Étudiant
// ==========================================
export const studentProfileService = {
  update: (data) => api.put('/profile/student', data),
};

// ==========================================
// Services Administration (Admin uniquement)
// ==========================================
export const adminService = {
  // Stats
  getStats: () => api.get('/admin/stats'),

  // Gestion des membres
  getMembers: (params) => api.get('/admin/members', { params }),
  getMember: (id) => api.get(`/admin/members/${id}`),
  updateMemberStatus: (id, status) => api.put(`/admin/members/${id}/status`, { membership_status: status }),
  deleteMember: (id) => api.delete(`/admin/members/${id}`),
  exportMembers: (params = {}, format = 'xlsx') =>
    api.get('/admin/export/members', {
      params: { ...params, format },
      responseType: 'blob',
    }),

  // Gestion des événements
  getEvents: (params) => api.get('/admin/events', { params }),
  createEvent: (data) => {
    const isFormData = data instanceof FormData;
    return api.post('/admin/events', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
  },
  updateEvent: (id, data) => {
    const isFormData = data instanceof FormData;
    if (isFormData) {
      if (!data.has('_method')) data.append('_method', 'PUT');
      return api.post(`/admin/events/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.put(`/admin/events/${id}`, data);
  },
  deleteEvent: (id) => api.delete(`/admin/events/${id}`),

  // Gestion des Participants & Présences aux Événements (Phase P3)
  getEventParticipants: (eventId, params) => api.get(`/admin/events/${eventId}/participants`, { params }),
  updateAttendance: (eventId, registrationId, data) =>
    api.put(`/admin/events/${eventId}/participants/${registrationId}/attendance`, data),
  checkinQr: (eventId, data) => api.post(`/admin/events/${eventId}/checkin-qr`, data),
  cancelParticipant: (eventId, registrationId) =>
    api.delete(`/admin/events/${eventId}/participants/${registrationId}`),
  deleteGalleryImage: (eventId, imageId) => api.delete(`/admin/events/${eventId}/gallery/${imageId}`),

  // Gestion des annonces
  getAnnouncements: (params) => api.get('/admin/announcements', { params }),
  createAnnouncement: (data) => {
    const isFormData = data instanceof FormData;
    return api.post('/admin/announcements', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
  },
  updateAnnouncement: (id, data) => {
    const isFormData = data instanceof FormData;
    if (isFormData) {
      if (!data.has('_method')) data.append('_method', 'PUT');
      return api.post(`/admin/announcements/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.put(`/admin/announcements/${id}`, data);
  },
  deleteAnnouncement: (id) => api.delete(`/admin/announcements/${id}`),

  // Gestion des messages
  getMessages: (params) => api.get('/admin/contact-messages', { params }),
  getMessage: (id) => api.get(`/admin/contact-messages/${id}`),
  updateMessageStatus: (id, status) => api.put(`/admin/contact-messages/${id}`, { status }),
  deleteMessage: (id) => api.delete(`/admin/contact-messages/${id}`),

  // Gestion des Administrateurs & Rôles
  getAdministrators: (params) => api.get('/admin/administrators', { params }),
  createAdministrator: (data) => api.post('/admin/administrators', data),
  updateAdministrator: (id, data) => api.put(`/admin/administrators/${id}`, data),
  resetAdminPassword: (id, data) => api.put(`/admin/administrators/${id}/reset-password`, data),
  deleteAdministrator: (id) => api.delete(`/admin/administrators/${id}`),
};

export default api;

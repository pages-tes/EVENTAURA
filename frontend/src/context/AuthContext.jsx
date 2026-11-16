import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      const token = localStorage.getItem('eventaura_token');
      if (token) {
        await authService.logout();
      }
    } catch (error) {
      // Ignorer les erreurs de logout (token déjà expiré)
    } finally {
      localStorage.removeItem('eventaura_token');
      localStorage.removeItem('eventaura_user');
      localStorage.removeItem('eventaura_profile');
      setUser(null);
      setStudentProfile(null);
      setLoading(false);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    const token = localStorage.getItem('eventaura_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getProfile();
      const { user: userData, student_profile } = response.data;

      // Rattacher membership_status directement sur l'objet user si disponible
      const enrichedUser = userData
        ? {
            ...userData,
            membership_status: student_profile?.membership_status || userData.membership_status,
          }
        : null;

      setUser(enrichedUser);
      setStudentProfile(student_profile || null);

      if (enrichedUser) {
        localStorage.setItem('eventaura_user', JSON.stringify(enrichedUser));
      }
      if (student_profile) {
        localStorage.setItem('eventaura_profile', JSON.stringify(student_profile));
      } else {
        localStorage.removeItem('eventaura_profile');
      }
    } catch (error) {
      console.warn('Erreur synchronisation profil:', error.message);
      // Nettoyage UNIQUEMENT si le token est rejeté par Sanctum (401 Unauthorized)
      if (error.response && error.response.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  // Charger l'utilisateur et le profil depuis le localStorage dès le montage
  useEffect(() => {
    const token = localStorage.getItem('eventaura_token');
    const storedUser = localStorage.getItem('eventaura_user');
    const storedProfile = localStorage.getItem('eventaura_profile');

    if (token) {
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error('Erreur lecture eventaura_user:', e);
        }
      }
      if (storedProfile) {
        try {
          setStudentProfile(JSON.parse(storedProfile));
        } catch (e) {
          console.error('Erreur lecture eventaura_profile:', e);
        }
      }
      // Synchroniser avec le backend Sanctum
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    const { user: userData, student_profile, token } = response.data;

    // Stockage immédiat des données
    localStorage.setItem('eventaura_token', token);

    const enrichedUser = userData
      ? {
          ...userData,
          membership_status: student_profile?.membership_status || userData.membership_status,
        }
      : userData;

    localStorage.setItem('eventaura_user', JSON.stringify(enrichedUser));
    if (student_profile) {
      localStorage.setItem('eventaura_profile', JSON.stringify(student_profile));
    }

    setUser(enrichedUser);
    setStudentProfile(student_profile || null);
    setLoading(false);

    // Synchronisation d'arrière-plan pour rafraîchir d'éventuels états
    fetchProfile();

    return response.data;
  };

  const register = async (formData) => {
    const response = await authService.register(formData);
    const { user: userData, student_profile, token } = response.data;

    localStorage.setItem('eventaura_token', token);

    const enrichedUser = userData
      ? {
          ...userData,
          membership_status: student_profile?.membership_status || 'pending',
        }
      : userData;

    localStorage.setItem('eventaura_user', JSON.stringify(enrichedUser));
    if (student_profile) {
      localStorage.setItem('eventaura_profile', JSON.stringify(student_profile));
    }

    setUser(enrichedUser);
    setStudentProfile(student_profile || null);
    setLoading(false);

    fetchProfile();

    return response.data;
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  const value = {
    user,
    studentProfile,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    fetchProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}

export default AuthContext;

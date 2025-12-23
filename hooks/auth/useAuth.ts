'use client';

import { useState, useEffect, useCallback } from 'react';
import authService from '@/lib/services/auth.service';
import { LoginDto, RegisterDto } from '@/lib/dtos/auth';
import { AuthResponse, User } from '@/lib/interfaces';

interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
  login: (credentials: LoginDto) => Promise<AuthResponse>;
  register: (userData: RegisterDto) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<AuthResponse>;
  getProfile: () => Promise<User>;
  clearError: () => void;
}

/**
 * Hook personnalisé pour gérer l'authentification
 * @returns Objet contenant l'état d'authentification et les méthodes
 */
export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Initialiser l'état depuis localStorage au montage et récupérer le profil
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = authService.getUser();
        const authenticated = authService.isAuthenticated();
        const token = authService.getAuthToken();

        // Log pour déboguer
        console.log('Initialisation auth:', {
          hasUser: !!storedUser,
          authenticated,
          hasToken: !!token,
          tokenLength: token?.length,
        });

        setUser(storedUser);
        setIsAuthenticated(authenticated);

        // Si l'utilisateur est authentifié, récupérer le profil complet depuis le backend
        if (authenticated && token) {
          try {
            const userProfile = await authService.getProfile();
            setUser(userProfile);
          } catch (profileError) {
            // Si la récupération du profil échoue, utiliser les données stockées
            console.warn('Impossible de récupérer le profil utilisateur:', profileError);
            // Ne pas déconnecter l'utilisateur si le profil ne peut pas être récupéré
            // mais vérifier si c'est une erreur 401 (token invalide)
            if (profileError instanceof Error && profileError.message.includes('401')) {
              console.error('Token invalide ou expiré, déconnexion...');
              setUser(null);
              setIsAuthenticated(false);
              authService.logout();
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Erreur d\'initialisation'));
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Écouter les changements de localStorage (pour synchroniser entre onglets)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'authToken' || e.key === 'user') {
        initAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  /**
   * Connexion
   */
  const login = useCallback(async (credentials: LoginDto): Promise<AuthResponse> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(credentials);
      setUser(response.user ?? null);
      setIsAuthenticated(true);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur lors de la connexion');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Inscription
   */
  const register = useCallback(async (userData: RegisterDto): Promise<AuthResponse> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.register(userData);
      setUser(response.user ?? null);
      setIsAuthenticated(true);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur lors de l\'inscription');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Déconnexion
   */
  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur lors de la déconnexion');
      setError(error);
      // Déconnecter quand même même en cas d'erreur
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Rafraîchir le token
   */
  const refreshToken = useCallback(async (): Promise<AuthResponse> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.refreshToken();
      setUser(response.user ?? null);
      setIsAuthenticated(true);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur lors du rafraîchissement du token');
      setError(error);
      // Si le refresh échoue, déconnecter
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Récupérer le profil
   */
  const getProfile = useCallback(async (): Promise<User> => {
    setIsLoading(true);
    setError(null);

    try {
      const userProfile = await authService.getProfile();
      setUser(userProfile);
      setIsAuthenticated(true);
      return userProfile;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur lors de la récupération du profil');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Effacer l'erreur
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshToken,
    getProfile,
    clearError,
  };
};


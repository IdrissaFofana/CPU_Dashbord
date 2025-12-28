import { axiosRealInstance } from '@/lib/axios.instance';
import { AuthResponse, User, BackendAuthResponse, BackendRefreshResponse, Admin } from '@/lib/interfaces';
import { LoginDto } from '@/lib/dtos/auth';
import { AuthEndpoint } from '@/lib/endpoint';

// Helper pour extraire les données de la réponse (gère la double imbrication)
const extractAuthData = (responseData: any): { access_token: string; refresh_token: string; expires_in: number; token_type: string; admin?: Admin } => {
  // Structure double imbrication: { success: true, data: { success: true, data: {...} } }
  if (responseData?.data?.data?.access_token) {
    return responseData.data.data;
  }
  // Structure simple: { success: true, data: {...} }
  if (responseData?.data?.access_token) {
    return responseData.data;
  }
  // Structure directe: {...}
  if (responseData?.access_token) {
    return responseData;
  }
  throw new Error('Structure de réponse invalide');
};

const authService = {
  async login(credentials: LoginDto): Promise<AuthResponse> {
    const response = await axiosRealInstance.post<BackendAuthResponse>(AuthEndpoint.login, credentials);
    
    // Extraire les données en gérant la double imbrication
    let backendData;
    try {
      backendData = extractAuthData(response.data);
    } catch (error) {
      console.error('Réponse invalide du serveur:', response.data);
      throw new Error('Réponse invalide du serveur');
    }

    if (!backendData.access_token || !backendData.admin) {
      console.error('Données manquantes dans la réponse:', backendData);
      throw new Error('Réponse invalide du serveur');
    }

    const { access_token, refresh_token, expires_in, token_type, admin } = backendData;
    
    // Convertir l'admin en User pour la compatibilité
    const user: User = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      status: admin.status,
      created_at: admin.created_at,
      updated_at: admin.updated_at,
      deleted_at: admin.deleted_at,
    };
    
    // Stocker le token et l'utilisateur
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', access_token);
      if (refresh_token) {
        localStorage.setItem('refreshToken', refresh_token);
      }
      localStorage.setItem('user', JSON.stringify(user));
    }
    
    return {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
      tokenType: token_type,
      user,
      admin,
    };
  },

  async getProfile(): Promise<User> {
    const response = await axiosRealInstance.get<{ success: boolean; data: { success: boolean; data: Admin } }>(AuthEndpoint.profile);
    
    // Structure de réponse: { success: true, data: { success: true, data: Admin } }
    // ou directement: { success: true, data: Admin }
    const admin = response.data?.data?.data || response.data?.data;
    
    if (!admin || !admin.id) {
      console.error('Réponse invalide du serveur pour le profil:', response.data);
      throw new Error('Réponse invalide du serveur');
    }
    
    // Convertir l'admin en User pour la compatibilité
    const user: User = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      status: admin.status,
      created_at: admin.created_at,
      updated_at: admin.updated_at,
      deleted_at: admin.deleted_at,
    };
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
    }
    
    return user;
  },

  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
    if (!refreshToken) {
      throw new Error('Aucun refresh token disponible');
    }
    
    const response = await axiosRealInstance.post<any>(AuthEndpoint.refresh, {
      refresh_token: refreshToken,
    });
    
    // Extraire les données en gérant les différentes structures possibles
    let backendData;
    try {
      backendData = extractAuthData(response.data);
    } catch (error) {
      console.error('Réponse invalide du serveur pour refresh:', response.data);
      throw new Error('Réponse invalide du serveur');
    }

    const { access_token, refresh_token, expires_in, token_type } = backendData;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', access_token);
      if (refresh_token) {
        localStorage.setItem('refreshToken', refresh_token);
      }
    }
    
    return {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
      tokenType: token_type,
    };
  },

  async logout(): Promise<void> {
    try {
      // Appeler l'endpoint de logout du backend
      await axiosRealInstance.post(AuthEndpoint.logout);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Continuer quand même à nettoyer le localStorage
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    }
  },

  getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('authToken');
  },

  getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  },
};

export default authService;


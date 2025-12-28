export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string; // Pour correspondre au backend qui utilise "name"
  role?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string; // Format du backend
  updated_at?: string; // Format du backend
  deleted_at?: string | null;
}

// Interface pour l'admin retourné par le backend
export interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// Structure de réponse du backend pour le login (double imbrication)
// { success: true, data: { success: true, data: { access_token, ... } } }
export interface BackendAuthResponse {
  success: boolean;
  data: {
    success: boolean;
    data: {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      token_type: string;
      admin: Admin; // Obligatoire pour le login
    };
  };
}

// Structure alternative pour refresh (peut être simple ou double)
export interface BackendRefreshResponse {
  success: boolean;
  data: {
    success?: boolean;
    data?: {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      token_type: string;
    };
    // Ou directement les données si pas de double imbrication
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
  };
}

// Interface simplifiée pour l'utilisation dans l'application
export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType?: string;
  user?: User;
  admin?: Admin;
}


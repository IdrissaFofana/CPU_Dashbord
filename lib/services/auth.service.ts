import axiosInstance from '@/lib/axios.instance';
import { AuthResponse, User } from '@/lib/interfaces';
import { LoginDto, RegisterDto } from '@/lib/dtos/auth';

const authService = {
  async login(credentials: LoginDto): Promise<AuthResponse> {
    const response = await axiosInstance.post<{ data: AuthResponse }>('/auth/login', credentials);
    const authData = response.data.data;
    
    // Stocker le token et l'utilisateur
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', authData.accessToken);
      if (authData.refreshToken) {
        localStorage.setItem('refreshToken', authData.refreshToken);
      }
      if (authData.user) {
        localStorage.setItem('user', JSON.stringify(authData.user));
      }
    }
    
    return authData;
  },

  async register(userData: RegisterDto): Promise<AuthResponse> {
    const response = await axiosInstance.post<{ data: AuthResponse }>('/auth/register', userData);
    const authData = response.data.data;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', authData.accessToken);
      if (authData.refreshToken) {
        localStorage.setItem('refreshToken', authData.refreshToken);
      }
      if (authData.user) {
        localStorage.setItem('user', JSON.stringify(authData.user));
      }
    }
    
    return authData;
  },

  async getProfile(): Promise<User> {
    const response = await axiosInstance.get<{ data: User }>('/auth/profile');
    const user = response.data.data;
    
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
    
    const response = await axiosInstance.post<{ data: AuthResponse }>('/auth/refresh', { refreshToken });
    const authData = response.data.data;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', authData.accessToken);
      if (authData.refreshToken) {
        localStorage.setItem('refreshToken', authData.refreshToken);
      }
      if (authData.user) {
        localStorage.setItem('user', JSON.stringify(authData.user));
      }
    }
    
    return authData;
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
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


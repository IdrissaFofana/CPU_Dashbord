import axios, { AxiosInstance, AxiosRequestConfig, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Configuration de l'URL de base
// Utiliser l'URL de l'API réelle par défaut
// Peut être surchargée via NEXT_PUBLIC_API_URL
const getBaseUrl = () => {
  // Si NEXT_PUBLIC_API_URL est défini, l'utiliser (priorité absolue)
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // URL par défaut de l'API CPU-PME
  return 'https://api.cpupme.com';
};

const BASE_URL = getBaseUrl();

// Log en développement pour déboguer
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  console.log('[Axios Real] Base URL configurée:', BASE_URL);
}

// Création de l'instance axios pour l'API réelle
const axiosRealInstance: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // 30 secondes (augmenté pour éviter les timeouts)
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Intercepteur pour les requêtes (ajout du token d'authentification si disponible)
axiosRealInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Log en développement pour déboguer
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            const fullUrl = `${config.baseURL || BASE_URL}${config.url || ''}`;
            console.log('[Axios Real] Requête:', config.method?.toUpperCase(), fullUrl);
        }

        // Récupérer le token depuis le localStorage
        // Le service auth stocke le token avec la clé 'authToken'
        const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

        if (token && config.headers) {
            // Vérifier que le token n'est pas vide et qu'il a le bon format
            const trimmedToken = token.trim();
            if (trimmedToken) {
                config.headers.Authorization = `Bearer ${trimmedToken}`;
            } else {
                console.warn('Token vide dans localStorage pour la requête:', config.url);
            }
        } else if (typeof window !== 'undefined' && config.url && !config.url.includes('/auth/admin/login') && !config.url.includes('/auth/verify-token')) {
            // Log pour déboguer si le token n'est pas trouvé (sauf pour les routes publiques)
            console.warn('Token non trouvé dans localStorage pour la requête:', config.url);
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour les réponses (gestion des erreurs)
axiosRealInstance.interceptors.response.use(
    (response: any) => {
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Si l'erreur est 401 (Non autorisé) et qu'on n'a pas déjà tenté de rafraîchir le token
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Tenter de rafraîchir le token
                const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

                if (refreshToken) {
                    // Utiliser axios directement pour éviter la boucle avec l'intercepteur
                    const response = await axios.post(`${BASE_URL}/api/auth/refresh`, {
                        refresh_token: refreshToken,
                    });

                    // Extraire les données en gérant les différentes structures possibles
                    let responseData: { access_token: string; refresh_token?: string };
                    // Structure double imbrication: { success: true, data: { success: true, data: {...} } }
                    if (response.data?.data?.data?.access_token) {
                      responseData = response.data.data.data;
                    }
                    // Structure simple: { success: true, data: {...} }
                    else if (response.data?.data?.access_token) {
                      responseData = response.data.data;
                    }
                    // Structure directe: {...}
                    else if (response.data?.access_token) {
                      responseData = response.data;
                    } else {
                      throw new Error('Structure de réponse invalide pour refresh');
                    }
                    
                    const accessToken = responseData.access_token;
                    const newRefreshToken = responseData.refresh_token;

                    if (accessToken && typeof window !== 'undefined') {
                        localStorage.setItem('authToken', accessToken);
                        
                        // Mettre à jour le refresh token si fourni
                        if (newRefreshToken) {
                            localStorage.setItem('refreshToken', newRefreshToken);
                        }

                        // Réessayer la requête originale avec le nouveau token
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                        }

                        return axiosRealInstance(originalRequest);
                    }
                }
            } catch (refreshError) {
                // Si le rafraîchissement échoue, rediriger vers la page de connexion
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        // Gestion des autres erreurs
        if (error.response) {
            // Erreur avec réponse du serveur
            const status = error.response.status;
            const message = (error.response.data as any)?.message || error.message;

            switch (status) {
                case 400:
                    console.error('Erreur de requête:', message);
                    break;
                case 403:
                    console.error('Accès interdit:', message);
                    break;
                case 404:
                    console.error('Ressource non trouvée:', message);
                    break;
                case 500:
                    console.error('Erreur serveur:', message);
                    break;
                default:
                    console.error('Erreur inconnue:', message);
            }
        } else if (error.request) {
            // Requête envoyée mais pas de réponse
            const requestUrl = originalRequest?.url || error.config?.url || 'URL inconnue';
            const fullUrl = originalRequest ? `${BASE_URL}${requestUrl}` : requestUrl;
            const method = originalRequest?.method || error.config?.method || 'UNKNOWN';
            
            console.error('❌ Pas de réponse du serveur', {
                method: method.toUpperCase(),
                url: fullUrl,
                baseURL: BASE_URL,
                isMSWEnabled: process.env.NODE_ENV === 'development',
                isDevelopment: process.env.NODE_ENV === 'development',
            });
            
            // Vérifier si MSW devrait intercepter cette requête
            if (process.env.NODE_ENV === 'development' && fullUrl.includes('/api')) {
              console.warn('💡 Vérifiez que MSW est démarré et que le handler correspond à:', method.toUpperCase(), requestUrl);
            }
            
            console.error('Détails de l\'erreur:', {
                message: error.message,
                code: error.code,
                timeout: error.code === 'ECONNABORTED' ? 'Timeout atteint' : 'Autre erreur',
            });
        } else {
            // Erreur lors de la configuration de la requête
            console.error('Erreur de configuration:', error.message);
        }

        return Promise.reject(error);
    }
);

export default axiosRealInstance;

/**
 * Méthodes helper pour faciliter les appels API
 * Toutes les méthodes incluent une gestion d'erreur avec try-catch
 */
export const Methods = {
    /**
     * Méthode GET - Récupérer des données
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param config - Configuration optionnelle de la requête
     */
    GetMethod: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        try {
            const response = await axiosRealInstance.get<T>(url, config);
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode POST - Créer une nouvelle ressource
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param data - Données à envoyer
     * @param config - Configuration optionnelle de la requête
     */
    PostMethod: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        try {
            const response = await axiosRealInstance.post<T>(url, data, config);
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode PUT - Mettre à jour complètement une ressource
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param data - Données à envoyer
     * @param config - Configuration optionnelle de la requête
     */
    PutMethod: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        try {
            const response = await axiosRealInstance.put<T>(url, data, config);
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode PATCH - Mettre à jour partiellement une ressource
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param data - Données à envoyer
     * @param config - Configuration optionnelle de la requête
     */
    PatchMethod: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        try {
            const response = await axiosRealInstance.patch<T>(url, data, config);
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode DELETE - Supprimer une ressource
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param config - Configuration optionnelle de la requête
     */
    DeleteMethod: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        try {
            const response = await axiosRealInstance.delete<T>(url, config);
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode POST avec upload de fichier (FormData)
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param formData - FormData contenant les fichiers et données
     * @param config - Configuration optionnelle de la requête
     */
    PostFormDataMethod: async <T = any>(
        url: string,
        formData: FormData,
        config?: AxiosRequestConfig
    ): Promise<T> => {
        try {
            const response = await axiosRealInstance.post<T>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers,
                },
            });
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode PUT avec upload de fichier (FormData)
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param formData - FormData contenant les fichiers et données
     * @param config - Configuration optionnelle de la requête
     */
    PutFormDataMethod: async <T = any>(
        url: string,
        formData: FormData,
        config?: AxiosRequestConfig
    ): Promise<T> => {
        try {
            const response = await axiosRealInstance.put<T>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers,
                },
            });
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },

    /**
     * Méthode PATCH avec upload de fichier (FormData)
     * @param url - URL de l'endpoint (sans le baseURL)
     * @param formData - FormData contenant les fichiers et données
     * @param config - Configuration optionnelle de la requête
     */
    PatchFormDataMethod: async <T = any>(
        url: string,
        formData: FormData,
        config?: AxiosRequestConfig
    ): Promise<T> => {
        try {
            const response = await axiosRealInstance.patch<T>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers,
                },
            });
            return response.data;
        } catch (error) {
            // L'erreur sera gérée par l'intercepteur de réponse
            throw error;
        }
    },
};
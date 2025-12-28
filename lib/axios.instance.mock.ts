import axios, { AxiosInstance, AxiosRequestConfig, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Configuration de l'URL de base pour MSW (mock)
// Utilise une URL relative pour que MSW intercepte les requêtes
const BASE_URL = '/api';

// Log en développement pour déboguer
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  console.log('[Axios Mock] Base URL configurée:', BASE_URL);
}

// Création de l'instance axios pour les mocks (MSW)
const axiosMockInstance: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Intercepteur pour les requêtes (ajout du token d'authentification si disponible)
axiosMockInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Log en développement pour déboguer
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            const fullUrl = `${config.baseURL || BASE_URL}${config.url || ''}`;
            console.log('[Axios Mock] Requête:', config.method?.toUpperCase(), fullUrl);
        }

        // Récupérer le token depuis le localStorage
        const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

        if (token && config.headers) {
            const trimmedToken = token.trim();
            if (trimmedToken) {
                config.headers.Authorization = `Bearer ${trimmedToken}`;
            }
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour les réponses (gestion des erreurs basique)
axiosMockInstance.interceptors.response.use(
    (response: any) => {
        return response;
    },
    (error: AxiosError) => {
        // Gestion d'erreur basique pour les mocks
        if (error.response) {
            const status = error.response.status;
            const message = (error.response.data as any)?.message || error.message;

            switch (status) {
                case 400:
                    console.error('[Axios Mock] Erreur de requête:', message);
                    break;
                case 401:
                    console.error('[Axios Mock] Non autorisé:', message);
                    break;
                case 403:
                    console.error('[Axios Mock] Accès interdit:', message);
                    break;
                case 404:
                    console.error('[Axios Mock] Ressource non trouvée:', message);
                    break;
                case 500:
                    console.error('[Axios Mock] Erreur serveur:', message);
                    break;
                default:
                    console.error('[Axios Mock] Erreur inconnue:', message);
            }
        } else if (error.request) {
            console.error('[Axios Mock] Pas de réponse du serveur:', error.message);
        } else {
            console.error('[Axios Mock] Erreur de configuration:', error.message);
        }

        return Promise.reject(error);
    }
);

export default axiosMockInstance;


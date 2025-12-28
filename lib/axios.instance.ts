/**
 * Export centralisé des instances Axios
 * 
 * - axiosRealInstance : Pour l'API réelle (https://api.cpupme.com)
 *   Utilisé pour les endpoints qui existent dans le backend (auth, etc.)
 * 
 * - axiosMockInstance : Pour les mocks (MSW via /api)
 *   Utilisé pour les endpoints qui n'existent pas encore dans le backend
 */

// Instance pour l'API réelle
export { default as axiosRealInstance } from './axios.instance.real';
export { Methods as RealMethods } from './axios.instance.real';

// Instance pour les mocks (MSW)
export { default as axiosMockInstance } from './axios.instance.mock';

// Export par défaut : instance réelle (pour rétrocompatibilité)
// Les services doivent importer explicitement axiosRealInstance ou axiosMockInstance
import { default as axiosRealInstance } from './axios.instance.real';
export default axiosRealInstance;


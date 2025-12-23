/**
 * Configuration des endpoints de l'API
 * Base URL configurée dans axios.instance.ts
 */

const prefixApi = '';

/**
 * Endpoints pour l'authentification
 */
export const AuthEndpoint = {
  login: `${prefixApi}/auth/login`,
  register: `${prefixApi}/auth/register`,
  profile: `${prefixApi}/auth/profile`,
  refresh: `${prefixApi}/auth/refresh`,
  logout: `${prefixApi}/auth/logout`,
};

/**
 * Endpoints pour la gestion des utilisateurs
 */
export const UsersEndpoint = {
  getAll: `${prefixApi}/users`,
  getById: (id: string) => `${prefixApi}/users/${id}`,
  create: `${prefixApi}/users`,
  update: (id: string) => `${prefixApi}/users/${id}`,
  delete: (id: string) => `${prefixApi}/users/${id}`,
};

/**
 * Objet regroupant tous les endpoints
 */
export const Endpoints = {
  auth: AuthEndpoint,
  users: UsersEndpoint,
};


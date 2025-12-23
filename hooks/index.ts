/**
 * Export centralisé de tous les hooks
 */
// Hooks par domaine
export * from './auth';

// Hooks communs
export * from './common';

// Hooks de thème
export { useTheme, type Theme } from './useTheme';

// Hook de couleur de la sidebar
export { useSidebarColor, type SidebarColor } from './useSidebarColor';

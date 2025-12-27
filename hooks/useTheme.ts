'use client';

import { useState, useEffect } from 'react';

export type Theme = 'light' | 'dark' | 'system';

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  // Initialiser le thème depuis localStorage (par défaut: 'system')
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      setTheme(storedTheme);
    } else {
      // Si aucun thème n'est stocké, utiliser 'system' par défaut
      setTheme('system');
      localStorage.setItem('theme', 'system');
    }
  }, []);

  // Calculer le thème résolu (light ou dark) et écouter les changements système
  useEffect(() => {
    const getResolvedTheme = (): 'light' | 'dark' => {
      if (theme === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return theme;
    };

    const updateResolvedTheme = () => {
      const resolved = getResolvedTheme();
      setResolvedTheme(resolved);
      
      // Déclencher l'événement pour que ThemeContext applique le thème sur le DOM
      // (ThemeContext gère l'application du thème pour éviter les conflits)
      window.dispatchEvent(new Event('themechange'));
    };

    // Mettre à jour immédiatement
    updateResolvedTheme();

    // Si le thème est 'system', écouter les changements de préférences système
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleSystemChange = () => {
        updateResolvedTheme();
      };

      // Support pour les navigateurs modernes
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleSystemChange);
        return () => {
          mediaQuery.removeEventListener('change', handleSystemChange);
        };
      } else {
        // Fallback pour les anciens navigateurs
        mediaQuery.addListener(handleSystemChange);
        return () => {
          mediaQuery.removeListener(handleSystemChange);
        };
      }
    }
  }, [theme]);

  const updateTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return {
    theme,
    resolvedTheme,
    setTheme: updateTheme,
  };
};


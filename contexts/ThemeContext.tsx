'use client';

import { useEffect, useState, ReactNode } from 'react';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Fonction pour appliquer le thème
    const applyTheme = () => {
      let storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
      
      // Si aucun thème n'est stocké, utiliser 'system' par défaut
      if (!storedTheme || !['light', 'dark', 'system'].includes(storedTheme)) {
        storedTheme = 'system';
        localStorage.setItem('theme', 'system');
      }
      
      const html = document.documentElement;
      let shouldBeDark = false;
      
      if (storedTheme === 'system') {
        shouldBeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        shouldBeDark = storedTheme === 'dark';
      }
      
      if (shouldBeDark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
    };

    // Appliquer le thème au chargement
    applyTheme();

    // Écouter les changements de préférence système
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemChange = () => {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'system' || !storedTheme) {
        applyTheme();
      }
    };

    // Support pour les navigateurs modernes
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemChange);
    } else {
      // Fallback pour les anciens navigateurs
      mediaQuery.addListener(handleSystemChange);
    }

    // Écouter les changements de thème depuis localStorage (pour la synchronisation entre onglets)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme') {
        applyTheme();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Écouter les événements personnalisés de changement de thème
    const handleThemeChange = () => {
      applyTheme();
    };
    window.addEventListener('themechange', handleThemeChange);

    // Polling pour détecter les changements de localStorage dans le même onglet
    // (car l'événement storage ne se déclenche que pour les autres onglets)
    let lastTheme = localStorage.getItem('theme');
    const intervalId = setInterval(() => {
      const currentTheme = localStorage.getItem('theme');
      if (currentTheme !== lastTheme) {
        lastTheme = currentTheme;
        applyTheme();
      }
    }, 50);

    return () => {
      clearInterval(intervalId);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleSystemChange);
      } else {
        mediaQuery.removeListener(handleSystemChange);
      }
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('themechange', handleThemeChange);
    };
  }, []);

  // Éviter le flash de contenu non stylé
  if (!mounted) {
    return <>{children}</>;
  }

  return <>{children}</>;
}

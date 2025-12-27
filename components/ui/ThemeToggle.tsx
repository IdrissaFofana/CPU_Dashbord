'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme, Theme } from '@/hooks/useTheme';

export const ThemeToggle = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const handleThemeChange = (newTheme: Theme) => {
    // Sauvegarder dans localStorage AVANT tout
    localStorage.setItem('theme', newTheme);
    
    // Appliquer immédiatement le thème sur l'élément HTML
    const html = document.documentElement;
    let shouldBeDark = false;
    
    if (newTheme === 'system') {
      shouldBeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } else {
      shouldBeDark = newTheme === 'dark';
    }
    
    // Appliquer la classe dark immédiatement (c'est la partie critique)
    if (shouldBeDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    
    // Mettre à jour l'état React pour que le bouton actif se mette à jour
    setTheme(newTheme);
    
    // Déclencher un événement pour que le ThemeProvider se synchronise
    window.dispatchEvent(new Event('themechange'));
  };

  const toggleTheme = () => {
    // Cycle entre les 3 modes : system -> light -> dark -> system
    const themes: Theme[] = ['system', 'light', 'dark'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const newTheme = themes[nextIndex];
    
    handleThemeChange(newTheme);
  };

  // Obtenir l'icône et le label selon le thème actuel
  const getThemeIcon = () => {
    switch (theme) {
      case 'system':
        return <Monitor className="h-5 w-5" />;
      case 'light':
        return <Sun className="h-5 w-5" />;
      case 'dark':
        return <Moon className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'system':
        return 'Système';
      case 'light':
        return 'Clair';
      case 'dark':
        return 'Sombre';
      default:
        return 'Système';
    }
  };

  const getNextThemeLabel = () => {
    const themes: Theme[] = ['system', 'light', 'dark'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const nextTheme = themes[nextIndex];
    
    switch (nextTheme) {
      case 'system':
        return 'Système';
      case 'light':
        return 'Clair';
      case 'dark':
        return 'Sombre';
      default:
        return 'Système';
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
      title={`Thème actuel: ${getThemeLabel()}. Cliquer pour passer à ${getNextThemeLabel()}`}
      aria-label={`Changer le thème. Actuel: ${getThemeLabel()}`}
    >
      {getThemeIcon()}
      <span className="hidden sm:inline">{getThemeLabel()}</span>
    </button>
  );
};


'use client';

import { useState, useEffect, useCallback } from 'react';

export interface UseSearchReturn {
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
}

/**
 * Hook personnalisé pour gérer l'état de la recherche universelle
 * @returns Objet contenant l'état et les fonctions de gestion de la recherche
 */
export function useSearch(): UseSearchReturn {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Gestion du raccourci clavier ⌘K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };

    const handleOpenSearch = () => {
      setIsSearchOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('openUniversalSearch', handleOpenSearch as EventListener);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('openUniversalSearch', handleOpenSearch as EventListener);
    };
  }, [isSearchOpen]);

  const openSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
  }, []);

  const toggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => !prev);
  }, []);

  return {
    isSearchOpen,
    openSearch,
    closeSearch,
    toggleSearch,
  };
}


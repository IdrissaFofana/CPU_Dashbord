'use client';

import { useState, useCallback, useRef } from 'react';

export interface UseRefreshReturn {
  lastUpdated: Date | null;
  isRefreshing: boolean;
  refresh: () => Promise<void>;
  formatLastUpdated: () => string;
}

/**
 * Hook personnalisé pour gérer l'actualisation des données
 * @param onRefresh - Fonction à appeler lors de l'actualisation
 * @returns Objet contenant l'état et les fonctions de rafraîchissement
 */
export function useRefresh(onRefresh: () => Promise<void>): UseRefreshReturn {
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
      setLastUpdated(new Date());
    } catch (error) {
      // L'erreur sera gérée par le composant parent via toast
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh]);

  const formatLastUpdated = useCallback(() => {
    if (!lastUpdated) return 'Jamais';

    const now = new Date();
    const diff = Math.floor((now.getTime() - lastUpdated.getTime()) / 1000); // Différence en secondes

    if (diff < 60) {
      return `Il y a ${diff} seconde${diff > 1 ? 's' : ''}`;
    } else if (diff < 3600) {
      const minutes = Math.floor(diff / 60);
      return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
    } else if (diff < 86400) {
      const hours = Math.floor(diff / 3600);
      return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    } else {
      const days = Math.floor(diff / 86400);
      return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    }
  }, [lastUpdated]);

  return {
    lastUpdated,
    isRefreshing,
    refresh,
    formatLastUpdated,
  };
}


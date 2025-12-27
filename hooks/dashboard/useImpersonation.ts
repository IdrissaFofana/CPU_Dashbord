'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ImpersonateUser {
  name: string;
  email: string;
  id: string;
}

export interface UseImpersonationReturn {
  isImpersonating: boolean;
  impersonateUser: ImpersonateUser | null;
  timeRemaining: number;
  startImpersonation: (userId: string, userName: string, userEmail: string) => void;
  stopImpersonation: () => void;
  formatTimeRemaining: () => string;
}

const IMPERSONATION_DURATION = 7200; // 2 heures en secondes

/**
 * Hook personnalisé pour gérer l'impersonation d'utilisateur
 * @returns Objet contenant l'état et les fonctions de gestion de l'impersonation
 */
export function useImpersonation(): UseImpersonationReturn {
  const [isImpersonating, setIsImpersonating] = useState(false);
  const [impersonateUser, setImpersonateUser] = useState<ImpersonateUser | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(IMPERSONATION_DURATION);

  // Timer pour l'impersonation
  useEffect(() => {
    if (!isImpersonating) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setIsImpersonating(false);
          setImpersonateUser(null);
          return IMPERSONATION_DURATION;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isImpersonating]);

  const startImpersonation = useCallback((userId: string, userName: string, userEmail: string) => {
    setIsImpersonating(true);
    setImpersonateUser({ id: userId, name: userName, email: userEmail });
    setTimeRemaining(IMPERSONATION_DURATION);
  }, []);

  const stopImpersonation = useCallback(() => {
    setIsImpersonating(false);
    setImpersonateUser(null);
    setTimeRemaining(IMPERSONATION_DURATION);
  }, []);

  const formatTimeRemaining = useCallback(() => {
    const hours = Math.floor(timeRemaining / 3600);
    const minutes = Math.floor((timeRemaining % 3600) / 60);
    const seconds = timeRemaining % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }, [timeRemaining]);

  return {
    isImpersonating,
    impersonateUser,
    timeRemaining,
    startImpersonation,
    stopImpersonation,
    formatTimeRemaining,
  };
}


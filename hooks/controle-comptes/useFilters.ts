'use client';

import { useState, useCallback, useEffect } from 'react';
import type { Compte } from '@/app/(app)/controle-comptes/data';
import type { Filters } from './useComptes';

const FILTERS_STORAGE_KEY = 'controle-comptes-filters';

export interface UseFiltersReturn {
  filters: Filters;
  activeFiltersCount: number;
  toggleFilter: (category: keyof Filters, value: string) => void;
  setFilter: (category: keyof Filters, values: string[]) => void;
  resetFilters: () => void;
  setDateRange: (from: string | null, to: string | null) => void;
}

/**
 * Hook personnalisé pour gérer les filtres avec persistance
 * @param persist - Si true, persiste les filtres dans localStorage
 * @returns Objet contenant les filtres et les fonctions de gestion
 */
export function useFilters(persist: boolean = true): UseFiltersReturn {
  const [filters, setFilters] = useState<Filters>(() => {
    if (persist && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(FILTERS_STORAGE_KEY);
        if (saved) {
          return JSON.parse(saved);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des filtres:', error);
      }
    }
    return {
      statut: [],
      type: [],
      kycStatus: [],
      region: [],
      secteur: [],
      plan: [],
    };
  });

  // Persister les filtres dans localStorage
  useEffect(() => {
    if (persist && typeof window !== 'undefined') {
      try {
        localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des filtres:', error);
      }
    }
  }, [filters, persist]);

  const activeFiltersCount = useCallback(() => {
    return (
      filters.statut.length +
      filters.type.length +
      filters.kycStatus.length +
      filters.region.length +
      filters.secteur.length +
      (filters.plan?.length || 0) +
      (filters.dateCreation ? 1 : 0)
    );
  }, [filters]);

  const toggleFilter = useCallback((category: keyof Filters, value: string) => {
    setFilters(prev => {
      const currentValues = prev[category] as string[];
      if (Array.isArray(currentValues)) {
        if (currentValues.includes(value)) {
          return {
            ...prev,
            [category]: currentValues.filter(v => v !== value),
          };
        } else {
          return {
            ...prev,
            [category]: [...currentValues, value],
          };
        }
      }
      return prev;
    });
  }, []);

  const setFilter = useCallback((category: keyof Filters, values: string[]) => {
    setFilters(prev => ({
      ...prev,
      [category]: values,
    }));
  }, []);

  const setDateRange = useCallback((from: string | null, to: string | null) => {
    setFilters(prev => ({
      ...prev,
      dateCreation: from || to ? { from: from || '', to: to || '' } : undefined,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      statut: [],
      type: [],
      kycStatus: [],
      region: [],
      secteur: [],
      plan: [],
    });
  }, []);

  return {
    filters,
    activeFiltersCount: activeFiltersCount(),
    toggleFilter,
    setFilter,
    resetFilters,
    setDateRange,
  };
}


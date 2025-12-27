'use client';

/**
 * Hook personnalisé pour gérer les filtres des référentiels
 * Centralise la logique de filtrage, tri et recherche
 */

import { useMemo, useCallback } from 'react';

interface FilterConfig {
  actif: boolean | null; // null = tous
  searchQuery: string;
}

interface SortConfig {
  field: string | null;
  direction: 'asc' | 'desc';
}

interface UseReferentielsFiltersProps<T> {
  data: T[];
  filters: FilterConfig;
  sortConfig: SortConfig;
  searchFields?: (keyof T)[];
}

export function useReferentielsFilters<T extends Record<string, any>>({
  data,
  filters,
  sortConfig,
  searchFields = ['libelle', 'code'],
}: UseReferentielsFiltersProps<T>) {
  // Filtrer les données
  const filteredData = useMemo(() => {
    let filtered = [...data];

    // Filtre de recherche
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(item => {
        return searchFields.some(field => {
          const value = item[field];
          return value && String(value).toLowerCase().includes(query);
        });
      });
    }

    // Filtre par statut actif/inactif
    if (filters.actif !== null) {
      filtered = filtered.filter(item => {
        const isActive = item.actif === true || item.isActive === true;
        return filters.actif ? isActive : !isActive;
      });
    }

    // Tri
    if (sortConfig.field) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.field!];
        const bValue = b[sortConfig.field!];

        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          const comparison = aValue.localeCompare(bValue, 'fr', { sensitivity: 'base' });
          return sortConfig.direction === 'asc' ? comparison : -comparison;
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }

        if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
          return sortConfig.direction === 'asc'
            ? (aValue === bValue ? 0 : aValue ? 1 : -1)
            : (aValue === bValue ? 0 : aValue ? -1 : 1);
        }

        // Pour les dates en string
        if (sortConfig.field === 'createdAt' || sortConfig.field === 'updatedAt') {
          const aDate = new Date(a[sortConfig.field as 'createdAt' | 'updatedAt']);
          const bDate = new Date(b[sortConfig.field as 'createdAt' | 'updatedAt']);
          return sortConfig.direction === 'asc'
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }

        return 0;
      });
    }

    return filtered;
  }, [data, filters, sortConfig, searchFields]);

  // Statistiques calculées
  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      actifs: filteredData.filter(item => item.actif === true || item.isActive === true).length,
      inactifs: filteredData.filter(item => item.actif === false || item.isActive === false).length,
    };
  }, [filteredData]);

  return {
    filteredData,
    stats,
  };
}


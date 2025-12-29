'use client';

/**
 * Hook personnalisé pour gérer les filtres KYC
 * Centralise la logique de filtrage, tri et recherche
 */

import { useMemo, useCallback } from 'react';
import type { KYCRequest, KYCStatus, KYCType, KYCModule } from '@/app/(app)/kyc-conformite/data';

interface FilterConfig {
  type: KYCType[];
  module: KYCModule[];
  niveau: KYCRequest['niveau'][];
  priorite: KYCRequest['priorite'][];
  region: string[];
}

interface SortConfig {
  field: keyof KYCRequest | null;
  direction: 'asc' | 'desc';
}

interface UseKYCFiltersProps {
  data: KYCRequest[];
  activeTab: string;
  searchQuery: string;
  filters: FilterConfig;
  sortConfig: SortConfig;
}

export function useKYCFilters({
  data,
  activeTab,
  searchQuery,
  filters,
  sortConfig,
}: UseKYCFiltersProps) {
  // Filtrer les données
  const filteredData = useMemo(() => {
    let filtered = [...data];

    // Filtre par onglet
    if (activeTab !== 'toutes') {
      if (activeTab === 'documents_expirant') {
        // Filtrer les demandes avec des documents expirés
        filtered = filtered.filter(r => 
          r.documents.some(doc => doc.statut === 'expire')
        );
      } else if (activeTab === 'exigences_kyc') {
        // Pour l'onglet exigences_kyc, on ne filtre pas les demandes, on affiche la documentation
        // Retourner toutes les données pour que le compteur fonctionne
        // Le contenu sera géré par la vue conditionnelle dans le composant
        filtered = filtered;
      } else {
        // Filtre par statut standard
        filtered = filtered.filter(r => r.statut === activeTab);
      }
    }

    // Filtre de recherche
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        r =>
          r.compteNom.toLowerCase().includes(query) ||
          r.compteCode.toLowerCase().includes(query) ||
          r.compteEmail.toLowerCase().includes(query) ||
          r.id.toLowerCase().includes(query)
      );
    }

    // Filtres
    if (filters.type.length > 0) {
      filtered = filtered.filter(r => filters.type.includes(r.type));
    }
    if (filters.module.length > 0) {
      filtered = filtered.filter(r => filters.module.includes(r.module));
    }
    if (filters.niveau.length > 0) {
      filtered = filtered.filter(r => filters.niveau.includes(r.niveau));
    }
    if (filters.priorite.length > 0) {
      filtered = filtered.filter(r => filters.priorite.includes(r.priorite));
    }
    if (filters.region.length > 0) {
      filtered = filtered.filter(r => r.region && filters.region.includes(r.region));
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

        // Pour les dates en string
        if (sortConfig.field === 'dateSoumission' || sortConfig.field === 'dateDerniereModification') {
          const aDate = new Date(a[sortConfig.field as 'dateSoumission' | 'dateDerniereModification']);
          const bDate = new Date(b[sortConfig.field as 'dateSoumission' | 'dateDerniereModification']);
          return sortConfig.direction === 'asc'
            ? aDate.getTime() - bDate.getTime()
            : bDate.getTime() - aDate.getTime();
        }

        return 0;
      });
    }

    return filtered;
  }, [data, activeTab, searchQuery, filters, sortConfig]);

  // Statistiques calculées
  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      enAttente: filteredData.filter(r => r.statut === 'en_attente').length,
      enRevue: filteredData.filter(r => r.statut === 'en_revue').length,
      approuve: filteredData.filter(r => r.statut === 'approuve').length,
      rejete: filteredData.filter(r => r.statut === 'rejete').length,
      moyenneScore: Math.round(
        filteredData.reduce((acc, r) => acc + r.conformite.score, 0) / filteredData.length || 0
      ),
    };
  }, [filteredData]);

  // Obtenir les régions uniques
  const uniqueRegions = useMemo(() => {
    const regions = new Set<string>();
    data.forEach(r => {
      if (r.region) regions.add(r.region);
    });
    return Array.from(regions).sort();
  }, [data]);

  return {
    filteredData,
    stats,
    uniqueRegions,
  };
}


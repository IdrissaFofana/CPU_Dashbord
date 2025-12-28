'use client';

import { useMemo, useCallback } from 'react';
import type { 
  CompteHierarchie,
  CompteFederation,
  CompteIndividuel,
  CompteEntreprise,
  CompteAssociatif,
  CompteIndustriel,
  Compte
} from '@/app/(app)/controle-comptes/data';

export type AllComptes = CompteHierarchie | CompteFederation | CompteIndividuel | CompteEntreprise | CompteAssociatif | CompteIndustriel;

export interface Filters {
  statut: Compte['statut'][];
  type: Compte['type'][];
  kycStatus: Compte['kycStatus'][];
  region: string[];
  secteur: string[];
  plan?: string[];
  dateCreation?: { from: string; to: string };
}

export interface SortConfig {
  field: keyof AllComptes | null;
  direction: 'asc' | 'desc';
}

export interface UseComptesReturn {
  filteredData: AllComptes[];
  uniqueRegions: string[];
  uniqueSecteurs: string[];
  uniquePlans: string[];
  stats: {
    total: number;
    actifs: number;
    enAttente: number;
    suspendus: number;
    inactifs: number;
  };
}

/**
 * Hook personnalisé pour gérer les comptes avec filtrage et tri
 * @param allData - Toutes les données de comptes
 * @param searchQuery - Requête de recherche
 * @param filters - Filtres appliqués
 * @param sortConfig - Configuration de tri
 * @returns Données filtrées et statistiques
 */
export function useComptes(
  allData: AllComptes[],
  searchQuery: string,
  filters: Filters,
  sortConfig: SortConfig
): UseComptesReturn {
  // Fonction helper pour obtenir le plan (définie en premier)
  const getPlanForCompte = useCallback((compte: AllComptes): string => {
    if (compte.plan) return compte.plan;
    
    switch (compte.type) {
      case 'individuel':
      case 'entreprise':
        const index = compte.id.charCodeAt(compte.id.length - 1) % 3;
        const plans = ['Basic', 'Argent', 'Or'];
        return plans[index];
      case 'associatif':
        if ('typeAssociation' in compte) {
          const typeAssoc = (compte as CompteAssociatif).typeAssociation.toLowerCase();
          if (typeAssoc.includes('fédération') || typeAssoc.includes('federation')) {
            return 'Fédération';
          }
          return 'Coopérative / Association / GIE';
        }
        return 'Coopérative / Association / GIE';
      case 'federation':
        return 'Fédération';
      case 'hierarchie':
        return '—';
      default:
        return 'N/A';
    }
  }, []);

  // Extraire les valeurs uniques pour les filtres
  const uniqueRegions = useMemo(() => {
    const regions = new Set<string>();
    allData.forEach(item => {
      if (item.region) regions.add(item.region);
    });
    return Array.from(regions).sort();
  }, [allData]);

  const uniqueSecteurs = useMemo(() => {
    const secteurs = new Set<string>();
    allData.forEach(item => {
      if (item.secteur) secteurs.add(item.secteur);
    });
    return Array.from(secteurs).sort();
  }, [allData]);

  const uniquePlans = useMemo(() => {
    const plans = new Set<string>();
    allData.forEach(item => {
      const plan = getPlanForCompte(item);
      if (plan && plan !== '—') plans.add(plan);
    });
    return Array.from(plans).sort();
  }, [allData, getPlanForCompte]);

  // Filtrer les données
  const filteredData = useMemo(() => {
    let filtered = allData;

    // Filtre de recherche textuelle
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        item => 
          item.nom.toLowerCase().includes(query) || 
          item.code.toLowerCase().includes(query) ||
          item.email.toLowerCase().includes(query) ||
          (item.telephone && item.telephone.includes(query))
      );
    }

    // Filtre par statut
    if (filters.statut.length > 0) {
      filtered = filtered.filter(item => filters.statut.includes(item.statut));
    }

    // Filtre par type
    if (filters.type.length > 0) {
      filtered = filtered.filter(item => filters.type.includes(item.type));
    }

    // Filtre par KYC Status
    if (filters.kycStatus.length > 0) {
      filtered = filtered.filter(item => filters.kycStatus.includes(item.kycStatus));
    }

    // Filtre par région
    if (filters.region.length > 0) {
      filtered = filtered.filter(item => item.region && filters.region.includes(item.region));
    }

    // Filtre par secteur
    if (filters.secteur.length > 0) {
      filtered = filtered.filter(item => item.secteur && filters.secteur.includes(item.secteur));
    }

    // Filtre par plan
    if (filters.plan && filters.plan.length > 0) {
      filtered = filtered.filter(item => {
        const plan = getPlanForCompte(item);
        return filters.plan!.includes(plan);
      });
    }

    // Filtre par date de création
    if (filters.dateCreation?.from || filters.dateCreation?.to) {
      filtered = filtered.filter(item => {
        const itemDate = new Date(item.dateCreation);
        if (filters.dateCreation?.from) {
          const fromDate = new Date(filters.dateCreation.from);
          if (itemDate < fromDate) return false;
        }
        if (filters.dateCreation?.to) {
          const toDate = new Date(filters.dateCreation.to);
          toDate.setHours(23, 59, 59, 999); // Fin de journée
          if (itemDate > toDate) return false;
        }
        return true;
      });
    }

    // Tri
    if (sortConfig.field) {
      filtered = [...filtered].sort((a, b) => {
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
        
        // Vérifier si les valeurs sont des dates (string ou Date)
        const tryParseDate = (value: any): Date | null => {
          if (value && typeof value === 'object' && 'getTime' in value && typeof value.getTime === 'function') {
            const date = value as Date;
            return !isNaN(date.getTime()) ? date : null;
          }
          if (typeof value === 'string') {
            const date = new Date(value);
            return !isNaN(date.getTime()) ? date : null;
          }
          return null;
        };
        
        const aDate = tryParseDate(aValue);
        const bDate = tryParseDate(bValue);
        if (aDate && bDate) {
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime() 
            : bDate.getTime() - aDate.getTime();
        }
        
        // Pour les dates en string
        if (sortConfig.field === 'dateCreation') {
          const aDate = new Date(a.dateCreation);
          const bDate = new Date(b.dateCreation);
          return sortConfig.direction === 'asc' 
            ? aDate.getTime() - bDate.getTime() 
            : bDate.getTime() - aDate.getTime();
        }
        
        return 0;
      });
    }

    return filtered;
  }, [allData, searchQuery, filters, sortConfig, getPlanForCompte]);

  // Calculer les statistiques
  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      actifs: filteredData.filter(c => c.statut === 'actif').length,
      enAttente: filteredData.filter(c => c.statut === 'en_attente').length,
      suspendus: filteredData.filter(c => c.statut === 'suspendu').length,
      inactifs: filteredData.filter(c => c.statut === 'inactif').length,
    };
  }, [filteredData]);

  return {
    filteredData,
    uniqueRegions,
    uniqueSecteurs,
    uniquePlans,
    stats,
  };
}


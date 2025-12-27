'use client';

/**
 * Page Contrôle Comptes - Gestion complète des comptes utilisateurs et organisations
 * Inclut filtres avancés, recherche, pagination, tri, export, actions en lot
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  Edit2,
  Trash2,
  Eye,
  LayoutGrid,
  Crown,
  Building,
  User,
  Briefcase,
  Heart,
  Factory,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Shield,
  BadgeCheck,
  UserCircle,
  Landmark,
  X,
  Download,
  RefreshCw,
  Settings,
  Calendar,
  CheckSquare,
  Square,
  MapPin
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';
import { 
  mockHierarchie,
  mockFederations,
  mockIndividuels,
  mockEntreprises,
  mockAssociatifs,
  mockIndustriels,
  comptesStats,
  type CompteHierarchie,
  type CompteFederation,
  type CompteIndividuel,
  type CompteEntreprise,
  type CompteAssociatif,
  type CompteIndustriel,
  type Compte
} from './data';
import { HierarchyTree } from './HierarchyTree';
import { User360 } from '@/components/controle-comptes/User360';
import { ActionsMenu } from '@/components/controle-comptes/ActionsMenu';
import { WorkflowModal, type WorkflowType, type WorkflowData } from '@/components/controle-comptes/WorkflowModal';
import { getUser360Data } from './user360-data';
import { useComptes, type AllComptes, type Filters, type SortConfig } from '@/hooks/controle-comptes/useComptes';
import { usePagination } from '@/hooks/controle-comptes/usePagination';
import { useFilters } from '@/hooks/controle-comptes/useFilters';
import { useDebounce } from '@/hooks/common/useDebounce';
import { useToast } from '@/hooks/dashboard/useToast';
import { useRefresh } from '@/hooks/dashboard/useRefresh';
import { useCache } from '@/hooks/dashboard/useCache';

type TabType = 'total' | 'hierarchie' | 'federations' | 'individuels' | 'entreprises' | 'associatifs' | 'industriels';

interface Tab {
  id: TabType;
  label: string;
  icon: typeof Users;
  count: number;
  color: string;
}

const tabs: Tab[] = [
  { id: 'total', label: 'Total', icon: LayoutGrid, count: comptesStats.total.count, color: 'slate' },
  { id: 'hierarchie', label: 'Hiérarchie', icon: Crown, count: comptesStats.hierarchie.count, color: 'purple' },
  { id: 'federations', label: 'Fédérations', icon: Building, count: comptesStats.federations.count, color: 'blue' },
  { id: 'individuels', label: 'Individuels', icon: User, count: comptesStats.individuels.count, color: 'emerald' },
  { id: 'entreprises', label: 'Entreprises', icon: Briefcase, count: comptesStats.entreprises.count, color: 'amber' },
  { id: 'associatifs', label: 'Associatifs', icon: Heart, count: comptesStats.associatifs.count, color: 'pink' },
  { id: 'industriels', label: 'Industriels', icon: Factory, count: comptesStats.industriels.count, color: 'cyan' },
];

// Badge de statut du compte
const StatutBadge = ({ statut }: { statut: Compte['statut'] }) => {
  const config = {
    actif: { 
      icon: CheckCircle2, 
      label: 'Actif', 
      class: 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-emerald-700 dark:text-emerald-300'
    },
    inactif: { 
      icon: XCircle, 
      label: 'Inactif', 
      class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
      iconClass: 'text-red-600 dark:text-red-400'
    },
    suspendu: { 
      icon: AlertCircle, 
      label: 'Suspendu', 
      class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
      iconClass: 'text-red-600 dark:text-red-400'
    },
    en_attente: { 
      icon: Clock, 
      label: 'En attente', 
      class: 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-yellow-600 dark:text-yellow-400'
    },
  };
  const { icon: Icon, label, class: className, iconClass } = config[statut];
  
  return (
    <Badge variant="outline" className={`text-xs border-2 ${className}`}>
      <Icon className={`h-3 w-3 mr-1 ${iconClass}`} />
      {label}
    </Badge>
  );
};

// Badge KYC
const KYCBadge = ({ status }: { status: Compte['kycStatus'] }) => {
  const config = {
    verifie: { 
      icon: BadgeCheck, 
      label: 'Vérifié', 
      class: 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-emerald-700 dark:text-emerald-300'
    },
    en_attente: { 
      icon: Clock, 
      label: 'En attente', 
      class: 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-yellow-600 dark:text-yellow-400'
    },
    rejete: { 
      icon: XCircle, 
      label: 'Rejeté', 
      class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
      iconClass: 'text-red-600 dark:text-red-400'
    },
    non_soumis: { 
      icon: AlertCircle, 
      label: 'Non soumis', 
      class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
      iconClass: 'text-slate-500 dark:text-slate-400'
    },
  };
  const { icon: Icon, label, class: className, iconClass } = config[status];
  
  return (
    <Badge variant="outline" className={`text-xs border-2 ${className}`}>
      <Icon className={`h-3 w-3 mr-1 ${iconClass}`} />
      {label}
    </Badge>
  );
};

// Badge de rôle hiérarchique
const RoleBadge = ({ role }: { role: CompteHierarchie['role'] }) => {
  const config = {
    super_admin: { label: 'Super Admin', class: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
    admin: { label: 'Admin', class: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
    moderateur: { label: 'Modérateur', class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
    gestionnaire: { label: 'Gestionnaire', class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
  };
  const { label, class: className } = config[role];
  
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      <Shield className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
};

export default function ControleComptesPage() {
  // Hooks personnalisés
  const { toasts, showToast, removeToast } = useToast();
  const cache = useCache<AllComptes[]>(5 * 60 * 1000); // Cache de 5 minutes

  // États locaux
  const [activeTab, setActiveTab] = useState<TabType>('total');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedCompte, setSelectedCompte] = useState<AllComptes | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isUser360Open, setIsUser360Open] = useState(false);
  const [isWorkflowOpen, setIsWorkflowOpen] = useState(false);
  const [workflowType, setWorkflowType] = useState<WorkflowType>('changer_affiliation');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedComptes, setSelectedComptes] = useState<Set<string>>(new Set()); // Pour actions en lot
  const [isLoading, setIsLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: null, direction: 'asc' });
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
    'compte', 'type', 'region', 'plan', 'statut', 'kyc', 'created', 'actions'
  ]));

  // Hooks personnalisés
  const { filters, activeFiltersCount, toggleFilter, setFilter, resetFilters, setDateRange } = useFilters(true);
  
  // Debounce de la recherche
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Obtenir toutes les données selon l'onglet (avec cache)
  const getAllData = useCallback((): AllComptes[] => {
    const cacheKey = `comptes-${activeTab}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    let data: AllComptes[];
    switch (activeTab) {
      case 'hierarchie':
        data = mockHierarchie;
        break;
      case 'federations':
        data = mockFederations;
        break;
      case 'individuels':
        data = mockIndividuels;
        break;
      case 'entreprises':
        data = mockEntreprises;
        break;
      case 'associatifs':
        data = mockAssociatifs;
        break;
      case 'industriels':
        data = mockIndustriels;
        break;
      case 'total':
      default:
        data = [
          ...mockHierarchie,
          ...mockFederations,
          ...mockIndividuels,
          ...mockEntreprises,
          ...mockAssociatifs,
          ...mockIndustriels,
        ];
    }

    cache.set(cacheKey, data);
    return data;
  }, [activeTab, cache]);

  // Utiliser le hook useComptes pour le filtrage et tri
  const { filteredData, uniqueRegions, uniqueSecteurs, uniquePlans, stats } = useComptes(
    getAllData(),
    debouncedSearchQuery,
    filters,
    sortConfig
  );

  // Pagination
  const {
    currentPage,
    totalPages,
    itemsPerPage,
    paginatedData,
    goToPage,
    nextPage,
    previousPage,
    setItemsPerPage,
    startIndex,
    endIndex,
  } = usePagination(filteredData, 10);

  // Réinitialiser la page lors du changement de filtres ou d'onglet
  useEffect(() => {
    goToPage(1);
  }, [activeTab, filters, debouncedSearchQuery, goToPage]);

  // Fonction de rafraîchissement
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Invalider le cache
      cache.clear();
      // Ici, vous feriez un appel API pour rafraîchir les données
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
      showToast('Données actualisées avec succès', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'actualisation';
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [cache, showToast]);

  const { lastUpdated, isRefreshing, refresh, formatLastUpdated } = useRefresh(refreshData);

  // Handler pour le tri
  const handleSort = useCallback((field: keyof AllComptes) => {
    setSortConfig(prev => {
      if (prev.field === field) {
        return { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { field, direction: 'asc' };
    });
    goToPage(1);
  }, [goToPage]);

  // Obtenir l'icône de tri
  const getSortIcon = useCallback((field: keyof AllComptes) => {
    if (sortConfig.field !== field) return Settings;
    return sortConfig.direction === 'asc' ? ChevronUp : ChevronDown;
  }, [sortConfig]);

  // Handler pour la sélection multiple
  const toggleSelectCompte = useCallback((compteId: string) => {
    setSelectedComptes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(compteId)) {
        newSet.delete(compteId);
      } else {
        newSet.add(compteId);
      }
      return newSet;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedComptes.size === paginatedData.length) {
      setSelectedComptes(new Set());
    } else {
      setSelectedComptes(new Set(paginatedData.map(c => c.id)));
    }
  }, [selectedComptes.size, paginatedData]);

  // Handler pour actions en lot
  const handleBulkAction = useCallback(async (action: 'delete' | 'activate' | 'suspend' | 'export') => {
    if (selectedComptes.size === 0) {
      showToast('Aucun compte sélectionné', 'warning');
      return;
    }

    try {
      setIsLoading(true);
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      switch (action) {
        case 'delete':
          showToast(`${selectedComptes.size} compte(s) supprimé(s) avec succès`, 'success');
          break;
        case 'activate':
          showToast(`${selectedComptes.size} compte(s) activé(s) avec succès`, 'success');
          break;
        case 'suspend':
          showToast(`${selectedComptes.size} compte(s) suspendu(s) avec succès`, 'success');
          break;
        case 'export':
          handleExportData(Array.from(selectedComptes));
          break;
      }
      
      setSelectedComptes(new Set());
      cache.clear(); // Invalider le cache
    } catch (error) {
      showToast('Erreur lors de l\'action en lot', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [selectedComptes, showToast, cache]);

  // Handler pour l'export
  const handleExportData = useCallback((compteIds?: string[]) => {
    try {
      const dataToExport = compteIds 
        ? filteredData.filter(c => compteIds.includes(c.id))
        : filteredData;

      const csv = [
        ['Code', 'Nom', 'Email', 'Type', 'Région', 'Plan', 'Statut', 'KYC', 'Date création'].join(','),
        ...dataToExport.map(compte => {
          const plan = getPlan(compte);
          return [
            compte.code,
            `"${compte.nom.replace(/"/g, '""')}"`,
            compte.email,
            compte.type,
            compte.region || '',
            plan,
            compte.statut,
            compte.kycStatus,
            new Date(compte.dateCreation).toLocaleDateString('fr-FR')
          ].join(',');
        })
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `comptes-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      showToast(`Export de ${dataToExport.length} compte(s) réussi`, 'success');
    } catch (error) {
      showToast('Erreur lors de l\'export', 'error');
    }
  }, [filteredData, showToast]);

  const handleView = useCallback((compte: AllComptes) => {
    setSelectedCompte(compte);
    setIsDrawerOpen(true);
  }, []);

  const handleEdit = useCallback((compte: AllComptes) => {
    setSelectedCompte(compte);
    setIsEditMode(true);
    setIsDrawerOpen(true);
  }, []);

  const handleDelete = useCallback((compte: AllComptes) => {
    setSelectedCompte(compte);
    setIsDeleteConfirmOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!selectedCompte) return;

    try {
      setIsLoading(true);
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 500));
      
      cache.clear(); // Invalider le cache
      showToast(`Le compte ${selectedCompte.nom} a été supprimé avec succès`, 'success');
    setIsDeleteConfirmOpen(false);
    setSelectedCompte(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la suppression';
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCompte, cache, showToast]);

  const handleUser360 = useCallback(() => {
    setIsUser360Open(true);
  }, []);

  const handleWorkflow = useCallback((type: WorkflowType) => {
    setWorkflowType(type);
    setIsWorkflowOpen(true);
  }, []);

  const handleWorkflowConfirm = useCallback(async (data: WorkflowData) => {
    try {
      setIsLoading(true);
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 500));
      
      cache.clear(); // Invalider le cache
      showToast(`Action ${workflowType} confirmée avec succès`, 'success');
      setIsWorkflowOpen(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la confirmation';
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [workflowType, cache, showToast]);

  // Mémoriser les données User360
  const user360Data = useMemo(() => {
    return selectedCompte ? getUser360Data(selectedCompte.id) : null;
  }, [selectedCompte]);

  // Mémoriser les statistiques par type
  const statsByType = useMemo(() => {
    const allData = getAllData();
    return {
      individuel: {
        count: allData.filter(c => c.type === 'individuel').length,
        actifs: allData.filter(c => c.type === 'individuel' && c.statut === 'actif').length,
      },
      entreprise: {
        count: allData.filter(c => c.type === 'entreprise').length,
        actifs: allData.filter(c => c.type === 'entreprise' && c.statut === 'actif').length,
      },
      associatif: {
        count: allData.filter(c => c.type === 'associatif').length,
        actifs: allData.filter(c => c.type === 'associatif' && c.statut === 'actif').length,
      },
      institutionnel: {
        count: allData.filter(c => c.type === 'industriel').length,
        actifs: allData.filter(c => c.type === 'industriel' && c.statut === 'actif').length,
      },
    };
  }, [getAllData]);

  // Mémoriser les statistiques globales
  const globalStats = useMemo(() => {
    const allData = getAllData();
    return {
      total: allData.length,
      actifs: allData.filter(c => c.statut === 'actif').length,
      enAttente: allData.filter(c => c.statut === 'en_attente').length,
      suspendus: allData.filter(c => c.statut === 'suspendu').length,
      inactifs: allData.filter(c => c.statut === 'inactif').length,
    };
  }, [getAllData]);

  // Fonction pour obtenir le plan selon le type de compte
  const getPlan = (compte: AllComptes): string => {
    // Si le compte a déjà un plan défini, l'utiliser
    if (compte.plan) {
      return compte.plan;
    }

    // Générer un plan par défaut selon le type
    switch (compte.type) {
      case 'individuel':
        // Plans Membres : Basic, Argent, Or
        const individuelIndex = compte.id.charCodeAt(compte.id.length - 1) % 3;
        const plansIndividuels = ['Basic', 'Argent', 'Or'];
        return plansIndividuels[individuelIndex];
      
      case 'entreprise':
        // Plans Membres : Basic, Argent, Or
        const entrepriseIndex = compte.id.charCodeAt(compte.id.length - 1) % 3;
        const plansEntreprises = ['Basic', 'Argent', 'Or'];
        return plansEntreprises[entrepriseIndex];
      
      case 'industriel':
        // Plans Membres : généralement Or pour les industriels
        const industrielIndex = compte.id.charCodeAt(compte.id.length - 1) % 3;
        const plansIndustriels = ['Argent', 'Or', 'Or'];
        return plansIndustriels[industrielIndex];
      
      case 'associatif':
        // Plans Organisations : Coopérative / Association / GIE ou Fédération
        if ('typeAssociation' in compte) {
          const typeAssoc = (compte as CompteAssociatif).typeAssociation.toLowerCase();
          // Si c'est une fédération dans le typeAssociation, retourner Fédération
          if (typeAssoc.includes('fédération') || typeAssoc.includes('federation')) {
            return 'Fédération';
          }
          // Sinon, retourner Coopérative / Association / GIE
          return 'Coopérative / Association / GIE';
        }
        return 'Coopérative / Association / GIE';
      
      case 'federation':
        // Plans Organisations : Fédération
        return 'Fédération';
      
      case 'hierarchie':
        // Les comptes hiérarchie n'ont pas de plan
        return '—';
      
      default:
        return 'N/A';
    }
  };

  // Fonction pour obtenir le style du badge de plan
  const getPlanBadgeStyle = (plan: string): string => {
    const planStyles: Record<string, string> = {
      'Basic': 'border-emerald-500 dark:border-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-2',
      'Argent': 'border-slate-400 dark:border-slate-500 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-2',
      'Or': 'border-amber-500 dark:border-amber-600 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-2',
      'Coopérative / Association / GIE': 'border-cyan-500 dark:border-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 border-2',
      'Fédération': 'border-purple-500 dark:border-purple-600 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-2',
    };
    return planStyles[plan] || 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
  };

  const getTypeBadge = (type: Compte['type']) => {
    const config = {
      hierarchie: { icon: Crown, label: 'Hiérarchie', class: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
      federation: { icon: Building, label: 'Fédération', class: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
      individuel: { icon: User, label: 'Individuel', class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
      entreprise: { icon: Briefcase, label: 'Entreprise', class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
      associatif: { icon: Heart, label: 'Associatif', class: 'border-pink-200 dark:border-pink-800 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-400' },
      industriel: { icon: Factory, label: 'Industriel', class: 'border-cyan-200 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400' },
    };
    const { icon: Icon, label, class: className } = config[type];
    
    return (
      <Badge variant="outline" className={`text-xs ${className}`}>
        <Icon className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    );
  };


  return (
    <div className="space-y-6" role="main" aria-label="Page de contrôle des comptes">
      {/* En-tête */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Contrôle Comptes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            User/Org 360 - Les 4 types de membres CPU-PME
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span 
              className={`h-2 w-2 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}
              aria-label={isLoading ? 'Chargement' : 'Système opérationnel'}
            />
            <span className="hidden sm:inline" aria-live="polite" aria-atomic="true">
              Dernière mise à jour: {formatLastUpdated()}
            </span>
            <span className="sm:hidden" aria-live="polite" aria-atomic="true">
              {formatLastUpdated()}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={isRefreshing || isLoading}
            className="gap-2"
            aria-label="Actualiser les données"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Actualiser</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportData()}
            className="gap-2"
            aria-label="Exporter les données"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Exporter</span>
        </Button>
        </div>
      </header>

      {/* Cartes des types de membres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Membre Individuel */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <User className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {statsByType.individuel.count}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            Membre Individuel
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Pour toute personne physique, y compris les jeunes, étudiants, porteurs de projet
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Jeune / Étudiant
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Entrepreneur en projet
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Professionnel / Expert
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              +1
            </span>
          </div>
        </div>

        {/* Membre Entreprise */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <Briefcase className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {statsByType.entreprise.count}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            Membre Entreprise
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Pour toute entreprise formelle, en formalisation progressive, ou startup
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Micro-entreprise
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Petite entreprise
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Moyenne entreprise
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              +1
            </span>
          </div>
        </div>

        {/* Membre Associatif */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {statsByType.associatif.count}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            Membre Associatif
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Coopératives, fédérations, associations professionnelles, GIE
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Coopérative
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Fédération
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Association
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              +1
            </span>
          </div>
        </div>

        {/* Membre Institutionnel */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20">
              <Landmark className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {statsByType.institutionnel.count}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            Membre Institutionnel
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Grandes entreprises, banques, assureurs, bailleurs, agences publiques
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Grande entreprise
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Banque
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Assureur
            </span>
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              +4
            </span>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par nom, email, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            aria-label="Rechercher dans les comptes"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="md"
            onClick={() => setIsFiltersOpen(true)}
            className="relative"
            aria-label="Ouvrir les filtres"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtres
            {activeFiltersCount > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Actions en lot */}
      {selectedComptes.size > 0 && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                {selectedComptes.size} compte{selectedComptes.size > 1 ? 's' : ''} sélectionné{selectedComptes.size > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('activate')}
                disabled={isLoading}
                className="gap-2"
              >
                Activer
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('suspend')}
                disabled={isLoading}
                className="gap-2"
              >
                Suspendre
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('export')}
                disabled={isLoading}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Exporter
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  if (selectedCompte) {
                    setSelectedCompte(null);
                  }
                  handleBulkAction('delete');
                }}
                disabled={isLoading}
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedComptes(new Set())}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Cartes de statut */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
            {stats.total}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Total comptes
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
            {stats.actifs}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Actifs
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 mb-1">
            {stats.enAttente}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            En attente
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-1">
            {stats.suspendus}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Suspendus
          </div>
        </div>
      </div>

      {/* Onglets en ligne */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex gap-4 sm:gap-8 overflow-x-auto scrollbar-hide" aria-label="Onglets">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : ''}`} />
                <span className="text-sm font-medium">{tab.label}</span>
                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                  isActive
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Affichage conditionnel selon l'onglet */}
      {activeTab === 'hierarchie' ? (
        /* Arbre hiérarchique */
        <HierarchyTree />
      ) : (
        <>
          {/* Tableau des comptes */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="table" aria-label="Tableau des comptes">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-800/50 border-b-2 border-slate-200 dark:border-slate-700 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider w-12">
                  <button
                    onClick={toggleSelectAll}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label={selectedComptes.size === paginatedData.length ? 'Désélectionner tout' : 'Sélectionner tout'}
                  >
                    {selectedComptes.size === paginatedData.length && paginatedData.length > 0 ? (
                      <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  <button
                    onClick={() => handleSort('code')}
                    className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                    aria-label="Trier par compte"
                  >
                    Compte
                    {(() => {
                      const SortIcon = getSortIcon('code');
                      return <SortIcon className="h-3.5 w-3.5" />;
                    })()}
                  </button>
                </th>
                {activeTab === 'total' && visibleColumns.has('type') && (
                  <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('type')}
                      className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                      aria-label="Trier par type"
                    >
                      Type
                      {(() => {
                        const SortIcon = getSortIcon('type');
                        return <SortIcon className="h-3.5 w-3.5" />;
                      })()}
                    </button>
                  </th>
                )}
                {visibleColumns.has('region') && (
                  <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden md:table-cell">
                    <button
                      onClick={() => handleSort('region')}
                      className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                      aria-label="Trier par région"
                    >
                      Région
                      {(() => {
                        const SortIcon = getSortIcon('region');
                        return <SortIcon className="h-3.5 w-3.5" />;
                      })()}
                    </button>
                  </th>
                )}
                {visibleColumns.has('plan') && (
                  <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">
                    Plan
                  </th>
                )}
                <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  <button
                    onClick={() => handleSort('statut')}
                    className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                    aria-label="Trier par statut"
                  >
                    Statut
                    {(() => {
                      const SortIcon = getSortIcon('statut');
                      return <SortIcon className="h-3.5 w-3.5" />;
                    })()}
                  </button>
                </th>
                {visibleColumns.has('kyc') && (
                  <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden md:table-cell">
                    <button
                      onClick={() => handleSort('kycStatus')}
                      className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                      aria-label="Trier par KYC"
                    >
                      KYC
                      {(() => {
                        const SortIcon = getSortIcon('kycStatus');
                        return <SortIcon className="h-3.5 w-3.5" />;
                      })()}
                    </button>
                  </th>
                )}
                {visibleColumns.has('created') && (
                  <th className="px-4 py-4 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">
                    <button
                      onClick={() => handleSort('dateCreation')}
                      className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-semibold"
                      aria-label="Trier par date de création"
                    >
                      Créé le
                      {(() => {
                        const SortIcon = getSortIcon('dateCreation');
                        return <SortIcon className="h-3.5 w-3.5" />;
                      })()}
                    </button>
                  </th>
                )}
                <th className="px-4 py-4 text-right text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50" role="rowgroup">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800">
                        <Search className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                      </div>
                      <div>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300">Aucun compte trouvé</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          Essayez de modifier vos filtres ou votre recherche
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((compte) => {
                  const isSelected = selectedComptes.has(compte.id);
                  const TypeIcon = getTypeBadge(compte.type).props.children[0].type;

                  return (
                    <tr 
                      key={compte.id} 
                      className={`group transition-all duration-200 ${
                        isSelected 
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-l-emerald-500' 
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30 hover:shadow-sm'
                      }`}
                      role="row"
                    >
                      {/* Checkbox de sélection */}
                      <td className="px-4 py-4">
                        <button
                          onClick={() => toggleSelectCompte(compte.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          aria-label={`Sélectionner ${compte.nom}`}
                        >
                          {isSelected ? (
                            <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                          )}
                        </button>
                      </td>
                      {/* Compte */}
                      <td className="px-4 py-4" role="gridcell">
                        <div className="flex items-center gap-3">
                          <div className={`flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${
                            compte.type === 'individuel' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                            compte.type === 'entreprise' ? 'bg-amber-100 dark:bg-amber-900/30' :
                            compte.type === 'associatif' ? 'bg-pink-100 dark:bg-pink-900/30' :
                            compte.type === 'industriel' ? 'bg-cyan-100 dark:bg-cyan-900/30' :
                            compte.type === 'federation' ? 'bg-blue-100 dark:bg-blue-900/30' :
                            'bg-purple-100 dark:bg-purple-900/30'
                          }`}>
                            <TypeIcon className={`h-5 w-5 ${
                              compte.type === 'individuel' ? 'text-emerald-600 dark:text-emerald-400' :
                              compte.type === 'entreprise' ? 'text-amber-600 dark:text-amber-400' :
                              compte.type === 'associatif' ? 'text-pink-600 dark:text-pink-400' :
                              compte.type === 'industriel' ? 'text-cyan-600 dark:text-cyan-400' :
                              compte.type === 'federation' ? 'text-blue-600 dark:text-blue-400' :
                              'text-purple-600 dark:text-purple-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      {compte.code}
                    </code>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {compte.nom}
                              </span>
                            </div>
                            {compte.email && (
                              <div className="flex items-center gap-1.5 mt-1">
                                <Mail className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {compte.email}
                                </span>
                              </div>
                      )}
                          </div>
                    </div>
                  </td>
                      {/* Type */}
                      {activeTab === 'total' && visibleColumns.has('type') && (
                        <td className="px-4 py-4" role="gridcell">
                          <div className="flex items-center">
                      {getTypeBadge(compte.type)}
                          </div>
                    </td>
                  )}
                      {/* Région */}
                      {visibleColumns.has('region') && (
                        <td className="px-4 py-4 hidden md:table-cell" role="gridcell">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {compte.region || '—'}
                            </span>
                      </div>
                        </td>
                      )}
                      {/* Plan */}
                      {visibleColumns.has('plan') && (
                        <td className="px-4 py-4 hidden lg:table-cell" role="gridcell">
                          <div className="flex items-center">
                            <Badge variant="outline" className={`text-xs font-medium px-2.5 py-1 ${getPlanBadgeStyle(getPlan(compte))}`}>
                              {getPlan(compte)}
                            </Badge>
                        </div>
                        </td>
                      )}
                      {/* Statut */}
                      <td className="px-4 py-4" role="gridcell">
                        <div className="flex items-center">
                          <StatutBadge statut={compte.statut} />
                    </div>
                  </td>
                      {/* KYC */}
                      {visibleColumns.has('kyc') && (
                        <td className="px-4 py-4 hidden md:table-cell" role="gridcell">
                          <div className="flex items-center">
                    <KYCBadge status={compte.kycStatus} />
                          </div>
                  </td>
                      )}
                      {/* Créé le */}
                      {visibleColumns.has('created') && (
                        <td className="px-4 py-4 hidden lg:table-cell" role="gridcell">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {new Date(compte.dateCreation).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                  </td>
                      )}
                      {/* Actions */}
                      <td className="px-4 py-4 text-right" role="gridcell">
                        <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleView(compte)}
                            className="p-2 rounded-lg text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="Voir détails"
                            aria-label={`Voir les détails de ${compte.nom}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                            onClick={() => handleEdit(compte)}
                            className="p-2 rounded-lg text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="Modifier"
                            aria-label={`Modifier ${compte.nom}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(compte)}
                            className="p-2 rounded-lg text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="Supprimer"
                            aria-label={`Supprimer ${compte.nom}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

          {/* Pagination */}
          {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-4 py-3">
              <div className="flex items-center gap-4">
                <p className="text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
                  Affichage de <span className="font-medium text-slate-700 dark:text-slate-300">{startIndex + 1}</span> à{' '}
                  <span className="font-medium text-slate-700 dark:text-slate-300">{endIndex}</span>{' '}
                  sur <span className="font-medium text-slate-700 dark:text-slate-300">{filteredData.length}</span> résultat{filteredData.length > 1 ? 's' : ''}
            </p>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  aria-label="Nombre d'éléments par page"
                >
                  <option value={10}>10 par page</option>
                  <option value={25}>25 par page</option>
                  <option value={50}>50 par page</option>
                  <option value={100}>100 par page</option>
                </select>
              </div>
            <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={previousPage}
                  disabled={currentPage === 1 || isLoading}
                  aria-label="Page précédente"
                >
                  Précédent
                </Button>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Page {currentPage} / {totalPages}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={nextPage}
                  disabled={currentPage === totalPages || isLoading}
                  aria-label="Page suivante"
                >
                  Suivant
                </Button>
            </div>
          </div>
          )}
        </div>
        </>
      )}

      {/* Drawer de détails */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setIsEditMode(false);
          setSelectedCompte(null);
        }}
        title={isEditMode ? "Modifier le compte" : "Détails du compte"}
        size="md"
        resizable={true}
      >
        {selectedCompte && (
          <div className="p-6 space-y-6">
            {/* Indicateur de mode édition */}
            {isEditMode && (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2">
                  <Edit2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                    Mode édition activé - Les modifications seront sauvegardées lors de la confirmation
                  </p>
                </div>
              </div>
            )}

            {/* En-tête */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-xl font-bold text-slate-600 dark:text-slate-300">
                {selectedCompte.nom.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{selectedCompte.nom}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedCompte.code}</p>
                <div className="flex items-center gap-2 mt-2">
                  {getTypeBadge(selectedCompte.type)}
                  <StatutBadge statut={selectedCompte.statut} />
                </div>
              </div>
            </div>

            {/* Informations de contact */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Contact</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{selectedCompte.email}</span>
                </div>
                {selectedCompte.telephone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{selectedCompte.telephone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Plan d'abonnement */}
            {(() => {
              const plan = getPlan(selectedCompte);
              if (plan !== '—') {
                return (
                  <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Plan d'abonnement</h4>
                    <Badge variant="outline" className={`text-sm ${getPlanBadgeStyle(plan)}`}>
                      {plan}
                    </Badge>
                  </div>
                );
              }
              return null;
            })()}

            {/* Localisation */}
            {(selectedCompte.region || selectedCompte.secteur) && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Localisation</h4>
                <div className="space-y-2">
                  {selectedCompte.region && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Région</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {selectedCompte.region}
                      </span>
                    </div>
                  )}
                  {selectedCompte.secteur && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Secteur</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {selectedCompte.secteur}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Affiliation */}
            {(() => {
              const user360Data = getUser360Data(selectedCompte.id);
              if (user360Data?.affiliationActuelle) {
                return (
                  <div className="space-y-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Affiliation</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Organisation</span>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {user360Data.affiliationActuelle.nom}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Type</span>
                        <Badge variant="outline" className={`text-xs ${
                          user360Data.affiliationActuelle.type === 'federation' 
                            ? getPlanBadgeStyle('Fédération')
                            : user360Data.affiliationActuelle.type === 'cooperative'
                            ? getPlanBadgeStyle('Coopérative / Association / GIE')
                            : 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                        }`}>
                          {user360Data.affiliationActuelle.type === 'federation' ? 'Fédération' : 
                           user360Data.affiliationActuelle.type === 'cooperative' ? 'Coopérative' : 'Organisation'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Date d'affiliation</span>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {new Date(user360Data.affiliationActuelle.dateAffiliation).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Statut KYC */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Vérification KYC</h4>
              <KYCBadge status={selectedCompte.kycStatus} />
            </div>

            {/* Informations spécifiques selon le type */}
            {selectedCompte.type === 'hierarchie' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Rôle & Département</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Rôle</span>
                    <RoleBadge role={(selectedCompte as CompteHierarchie).role} />
                  </div>
                  {(selectedCompte as CompteHierarchie).departement && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Département</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteHierarchie).departement}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'federation' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Fédération</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Sigle</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteFederation).sigle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Membres</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteFederation).nombreMembres}
                    </span>
                  </div>
                  {(selectedCompte as CompteFederation).president && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Président</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteFederation).president}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'individuel' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Informations professionnelles</h4>
                <div className="space-y-2">
                  {(selectedCompte as CompteIndividuel).profession && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Profession</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteIndividuel).profession}
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteIndividuel).specialite && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Spécialité</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteIndividuel).specialite}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'entreprise' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Entreprise</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Raison sociale</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-right">
                      {(selectedCompte as CompteEntreprise).raisonSociale}
                    </span>
                  </div>
                  {(selectedCompte as CompteEntreprise).formeJuridique && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Forme juridique</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).formeJuridique}
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).siret && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">SIRET</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).siret}
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).dirigeant && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Dirigeant</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).dirigeant}
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).effectif && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Effectif</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).effectif} employés
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).capitalSocial && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Capital social</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).capitalSocial?.toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'associatif' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Organisation</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Type d'association</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteAssociatif).typeAssociation}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Nombre d'adhérents</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteAssociatif).nombreAdherents}
                    </span>
                  </div>
                  {(selectedCompte as CompteAssociatif).president && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Président</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteAssociatif).president}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'industriel' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Institution</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Raison sociale</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-right">
                      {(selectedCompte as CompteIndustriel).raisonSociale}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Secteur industrie</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteIndustriel).secteurIndustrie}
                    </span>
                  </div>
                  {(selectedCompte as CompteIndustriel).capaciteProduction && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Capacité de production</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteIndustriel).capaciteProduction}
                      </span>
                    </div>
                  )}
                  {(() => {
                    const certifications = (selectedCompte as CompteIndustriel).certifications;
                    return certifications && certifications.length > 0 ? (
                      <div className="flex items-start justify-between">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Certifications</span>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {certifications.map((cert, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Dates</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Création</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {new Date(selectedCompte.dateCreation).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {selectedCompte.derniereConnexion && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Dernière connexion</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {new Date(selectedCompte.derniereConnexion).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions clés */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-4">
                Actions clés
              </h4>
              <ActionsMenu
                onChangerAffiliation={() => handleWorkflow('changer_affiliation')}
                onChangerAbonnement={() => handleWorkflow('changer_abonnement')}
                onChangerStatut={() => handleWorkflow('changer_statut')}
                onSanctions={() => handleWorkflow('sanction_module')}
                onBannir={() => handleWorkflow('bannir')}
                onRecalculerDroits={() => handleWorkflow('changer_abonnement')}
                onFusionnerDoublons={() => handleWorkflow('fusionner_doublons')}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              {isEditMode ? (
                <>
                  <Button 
                    variant="primary" 
                    className="flex-1" 
                    onClick={async () => {
                      try {
                        setIsLoading(true);
                        // Simulation d'appel API
                        await new Promise(resolve => setTimeout(resolve, 500));
                        
                        cache.clear(); // Invalider le cache
                        showToast(`Les modifications du compte ${selectedCompte?.nom} ont été sauvegardées avec succès`, 'success');
                        setIsEditMode(false);
                        setIsDrawerOpen(false);
                        setSelectedCompte(null);
                      } catch (error) {
                        const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la sauvegarde';
                        showToast(errorMessage, 'error');
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    disabled={isLoading}
                  >
                <Edit2 className="h-4 w-4 mr-2" />
                    {isLoading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditMode(false);
                      setIsDrawerOpen(false);
                      setSelectedCompte(null);
                    }}
                  >
                    Annuler
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="primary" className="flex-1" onClick={handleUser360}>
                    <UserCircle className="h-4 w-4 mr-2" />
                    Voir USER-360
              </Button>
              <Button variant="outline" onClick={() => setIsDrawerOpen(false)}>
                Fermer
              </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setSelectedCompte(null);
        }}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer le compte ${selectedCompte?.nom} (${selectedCompte?.code}) ? Cette action est irréversible et supprimera toutes les données associées.`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        isLoading={isLoading}
      />

      {/* USER-360 */}
      {selectedCompte && (
        <User360
          isOpen={isUser360Open}
          onClose={() => setIsUser360Open(false)}
          compteId={selectedCompte.id}
          data={user360Data || {
            identite: {
              nom: selectedCompte.nom,
              email: selectedCompte.email,
              telephone: selectedCompte.telephone,
            },
            localisation: {
              region: selectedCompte.region,
            },
            secteur: {
              activite: selectedCompte.secteur,
            },
            affiliations: [],
            historiqueAbonnements: [],
            modulesDroits: [],
            badges: [],
            contenus: [],
            transactions: [],
            historique: [],
            sanctions: [],
          }}
        />
      )}

      {/* Workflow Modal */}
      {selectedCompte && (
        <WorkflowModal
          isOpen={isWorkflowOpen}
          onClose={() => setIsWorkflowOpen(false)}
          workflowType={workflowType}
          compteNom={selectedCompte.nom}
          compteId={selectedCompte.id}
          onConfirm={handleWorkflowConfirm}
          requireDoubleApproval={workflowType === 'bannir'}
        />
      )}


      {/* Drawer de filtres */}
      <Drawer
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        title="Filtres"
        size="md"
        resizable={true}
      >
        <div className="p-6 space-y-6">
          {/* En-tête avec réinitialisation */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Filtrer les comptes selon vos critères
            </p>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                <X className="h-4 w-4 mr-1" />
                Réinitialiser
              </Button>
            )}
            </div>

          {/* Filtre par Statut */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Statut
            </h4>
            <div className="flex flex-wrap gap-2">
              {(['actif', 'inactif', 'suspendu', 'en_attente'] as Compte['statut'][]).map((statut) => {
                const isSelected = filters.statut.includes(statut);
                const config = {
                  actif: { 
                    label: 'Actif', 
                    icon: CheckCircle2, 
                    class: 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 text-slate-700 dark:text-slate-300',
                    iconClass: 'text-emerald-700 dark:text-emerald-300'
                  },
                  inactif: { 
                    label: 'Inactif', 
                    icon: XCircle, 
                    class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
                    iconClass: 'text-red-600 dark:text-red-400'
                  },
                  suspendu: { 
                    label: 'Suspendu', 
                    icon: AlertCircle, 
                    class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
                    iconClass: 'text-red-600 dark:text-red-400'
                  },
                  en_attente: { 
                    label: 'En attente', 
                    icon: Clock, 
                    class: 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-slate-700 dark:text-slate-300',
                    iconClass: 'text-yellow-600 dark:text-yellow-400'
                  },
                };
                const { label, icon: Icon, class: badgeClass, iconClass } = config[statut];
                
                return (
                  <button
                    key={statut}
                    onClick={() => toggleFilter('statut', statut)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? badgeClass
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isSelected ? iconClass : ''}`} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                );
              })}
          </div>
          </div>

          {/* Filtre par Type */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Type de compte
            </h4>
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'hierarchie', label: 'Hiérarchie', icon: Crown },
                { value: 'federation', label: 'Fédération', icon: Building },
                { value: 'individuel', label: 'Individuel', icon: User },
                { value: 'entreprise', label: 'Entreprise', icon: Briefcase },
                { value: 'associatif', label: 'Associatif', icon: Heart },
                { value: 'industriel', label: 'Industriel', icon: Factory },
              ] as const).map(({ value, label, icon: Icon }) => {
                const isSelected = filters.type.includes(value as Compte['type']);
                return (
                  <button
                    key={value}
                    onClick={() => toggleFilter('type', value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtre par KYC Status */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Statut KYC
            </h4>
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'verifie', label: 'Vérifié', icon: BadgeCheck, iconClass: 'text-emerald-700 dark:text-emerald-300' },
                { value: 'en_attente', label: 'En attente', icon: Clock, iconClass: 'text-yellow-600 dark:text-yellow-400' },
                { value: 'rejete', label: 'Rejeté', icon: XCircle, iconClass: 'text-red-600 dark:text-red-400' },
                { value: 'non_soumis', label: 'Non soumis', icon: AlertCircle, iconClass: 'text-slate-500 dark:text-slate-400' },
              ] as const).map(({ value, label, icon: Icon, iconClass }) => {
                const isSelected = filters.kycStatus.includes(value as Compte['kycStatus']);
                const config = {
                  verifie: { 
                    class: 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 text-slate-700 dark:text-slate-300'
                  },
                  en_attente: { 
                    class: 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-slate-700 dark:text-slate-300'
                  },
                  rejete: { 
                    class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                  },
                  non_soumis: { 
                    class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  },
                };
                const badgeClass = config[value as keyof typeof config]?.class || 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400';
                
                return (
                  <button
                    key={value}
                    onClick={() => toggleFilter('kycStatus', value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? badgeClass
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isSelected ? iconClass : ''}`} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtre par Plan */}
          {uniquePlans.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                Plan
              </h4>
              <div className="flex flex-wrap gap-2">
                {uniquePlans.map((plan) => {
                  const isSelected = filters.plan?.includes(plan);
                  return (
                    <button
                      key={plan}
                      onClick={() => toggleFilter('plan', plan)}
                      className={`px-3 py-2 rounded-lg border-2 text-sm transition-all ${
                        isSelected
                          ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      {plan}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filtre par Date de création */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Date de création
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Du</label>
                <input
                  type="date"
                  value={filters.dateCreation?.from || ''}
                  onChange={(e) => {
                    const from = e.target.value || null;
                    const to = filters.dateCreation?.to || null;
                    setDateRange(from, to);
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Au</label>
                <input
                  type="date"
                  value={filters.dateCreation?.to || ''}
                  onChange={(e) => {
                    const from = filters.dateCreation?.from || null;
                    const to = e.target.value || null;
                    setDateRange(from, to);
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Filtre par Région */}
          {uniqueRegions.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                Région
              </h4>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {uniqueRegions.map((region) => {
                  const isSelected = filters.region.includes(region);
                  return (
                    <label
                      key={region}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleFilter('region', region)}
                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">{region}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filtre par Secteur */}
          {uniqueSecteurs.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                Secteur
              </h4>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {uniqueSecteurs.map((secteur) => {
                  const isSelected = filters.secteur.includes(secteur);
                  return (
                    <label
                      key={secteur}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleFilter('secteur', secteur)}
                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">{secteur}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Résumé des filtres actifs */}
          {activeFiltersCount > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400" aria-live="polite">
                  {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} actif{activeFiltersCount > 1 ? 's' : ''}
                </span>
                <Button variant="outline" size="sm" onClick={resetFilters} aria-label="Réinitialiser tous les filtres">
                  Réinitialiser tout
            </Button>
          </div>
            </div>
          )}
        </div>
      </Drawer>

      {/* Container des toasts */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}

      {/* Section Tarification */}
      <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Plans Membres */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Plans Membres
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Pour les individus et entreprises
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Plan Basic */}
                <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                  <div className="mb-4">
                    <span className="inline-block bg-orange-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                      Basic
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      1 000 FCFA/mois
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      10 000 FCFA/an
                    </p>
                  </div>
                </div>

                {/* Plan Argent */}
                <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                  <div className="mb-4">
                    <span className="inline-block bg-slate-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                      Argent
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      5 000 FCFA/mois
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      50 000 FCFA/an
                    </p>
                  </div>
                </div>

                {/* Plan Or */}
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg border-2 border-amber-300 dark:border-amber-600 p-5">
                  <div className="mb-4">
                    <span className="inline-block bg-amber-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                      Or
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      10 000 FCFA/mois
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      100 000 FCFA/an
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Plans Organisations */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Plans Organisations
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Pour les coopératives, associations et fédérations
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Plan Coopérative / Association / GIE */}
                <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                  <div className="mb-4">
                    <span className="inline-block bg-cyan-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                      Coopérative / Association / GIE
                    </span>
                  </div>
                  <div className="space-y-1 mb-4">
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      17 500 FCFA/mois
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      210 000 FCFA/an
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Accès Basic inclus pour les membres</span>
                  </div>
                </div>

                {/* Plan Fédération */}
                <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5">
                  <div className="mb-4">
                    <span className="inline-block bg-purple-500 text-white rounded-full px-3 py-1 text-xs font-semibold">
                      Fédération
                    </span>
                  </div>
                  <div className="space-y-1 mb-4">
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      30 000 FCFA/mois
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      360 000 FCFA/an
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Accès Basic inclus pour les membres</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

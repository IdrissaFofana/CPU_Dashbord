'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  Filter,
  Edit2,
  Trash2,
  MapPin,
  Building2,
  Users,
  Globe,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Download,
  RefreshCw,
  History,
  AlertCircle,
  Save,
  X,
  Eye,
  EyeOff,
  Calendar,
  User,
  Clock,
  FileText,
  CheckSquare,
  Square,
  Upload,
  Copy,
  Star,
  StarOff,
  BarChart3,
  GitCompare,
  Tag as TagIcon,
  FileSpreadsheet,
  FileJson,
  FileType,
  Layers,
  ChevronsDown,
  ChevronsUp,
  Replace,
  Bell
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';
import { useDebounce } from '@/hooks/common/useDebounce';
import { useToast } from '@/hooks/dashboard/useToast';
import { useRefresh } from '@/hooks/dashboard/useRefresh';
import { usePagination } from '@/hooks/controle-comptes/usePagination';
import { useReferentielsFilters } from '@/hooks/referentiels/useReferentielsFilters';
import { useCache } from '@/hooks/dashboard/useCache';
import { exportToCSV } from '@/utils/export';
import { 
  mockRegions, 
  mockSecteurs, 
  mockTypesMembres, 
  mockSitesWeb,
  referentielStats,
  type Region,
  type Secteur,
  type TypeMembre,
  type SiteWeb
} from './data';
import { 
  HierarchyTerritoriale,
  HierarchySectorielle,
  HierarchyTypesMembres,
  HierarchySitesWeb,
  ReferentielsSkeleton
} from '@/components/referentiels';
import { ImportDrawer } from '@/components/referentiels/ImportDrawer';
import { DuplicateModal } from '@/components/referentiels/DuplicateModal';
import { HistoryDrawer } from '@/components/referentiels/HistoryDrawer';
import { DependenciesModal } from '@/components/referentiels/DependenciesModal';
import { TemplatesDrawer } from '@/components/referentiels/TemplatesDrawer';
import { StatsDrawer } from '@/components/referentiels/StatsDrawer';
import { AdvancedSearchDrawer, type AdvancedSearchFilters } from '@/components/referentiels/AdvancedSearchDrawer';
import { ExportDrawer } from '@/components/referentiels/ExportDrawer';
import { ComparisonDrawer } from '@/components/referentiels/ComparisonDrawer';
import { TagsManager } from '@/components/referentiels/TagsManager';
import { ApprovalRequestsDrawer } from '@/components/referentiels/ApprovalRequestsDrawer';
import { PreviewModal } from '@/components/referentiels/PreviewModal';
import { FindReplaceDrawer } from '@/components/referentiels/FindReplaceDrawer';
import { NotificationsDrawer } from '@/components/referentiels/NotificationsDrawer';
import { HierarchyActions } from '@/components/referentiels/HierarchyActions';
import { parseCSV, parseExcel, exportToJSON, exportToExcel, exportToPDF } from './utils/import-export';
import { getTemplatesForType, applyTemplate, type Template } from './utils/templates';
import { canDelete, type Dependency } from './utils/dependencies';
import { compareObjects, formatValue, getChangeColor, type ComparisonResult } from './utils/comparison';
import { getAllTags, getItemTags, addTagToItem, removeTagFromItem, filterByTags, type Tag, type TaggedItem } from './utils/tags';
import { getHistoryForReferentiel, getVersionsForReferentiel, getPendingChangeRequests } from './data/mock-history';
import type { ReferentielHistory, ReferentielVersion, ReferentielChangeRequest } from './types';

type TabType = 'regions' | 'secteurs' | 'typesMembres' | 'sitesWeb';

// Helper pour convertir TabType en format attendu par les fonctions
const convertTabTypeToReferentielType = (tabType: TabType): 'region' | 'secteur' | 'typeMembre' | 'siteWeb' => {
  const mapping: Record<TabType, 'region' | 'secteur' | 'typeMembre' | 'siteWeb'> = {
    regions: 'region',
    secteurs: 'secteur',
    typesMembres: 'typeMembre',
    sitesWeb: 'siteWeb',
  };
  return mapping[tabType];
};

interface Tab {
  id: TabType;
  label: string;
  icon: typeof Database;
  count: number;
}

const tabs: Tab[] = [
  { id: 'regions', label: 'Régions', icon: MapPin, count: referentielStats.regions.total },
  { id: 'secteurs', label: 'Secteurs', icon: Building2, count: referentielStats.secteurs.total },
  { id: 'typesMembres', label: 'Types de membres', icon: Users, count: referentielStats.typesMembres.total },
  { id: 'sitesWeb', label: 'Sites web', icon: Globe, count: referentielStats.sitesWeb.total },
];

// Composant pour le badge de statut actif/inactif
const StatusBadge = ({ actif }: { actif: boolean }) => (
  <Badge 
    variant="outline" 
    className={`text-xs ${actif 
      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' 
      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
    }`}
  >
    {actif ? (
      <><CheckCircle2 className="h-3 w-3 mr-1" /> Actif</>
    ) : (
      <><XCircle className="h-3 w-3 mr-1" /> Inactif</>
    )}
  </Badge>
);

// Composant pour afficher la couleur d'un type de membre
const ColorBadge = ({ couleur, libelle }: { couleur: string; libelle: string }) => (
  <div className="flex items-center gap-2">
    <div 
      className="h-4 w-4 rounded-full border border-slate-200 dark:border-slate-700 flex-shrink-0" 
      style={{ backgroundColor: couleur }} 
    />
    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{libelle}</span>
  </div>
);

// Composant pour le type de site web
const SiteTypeBadge = ({ type }: { type: SiteWeb['type'] }) => {
  const colors = {
    principal: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400',
    commercial: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
    institutionnel: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400',
    partenaire: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
  };
  const labels = { 
    principal: 'Principal', 
    commercial: 'Commercial', 
    institutionnel: 'Institutionnel',
    partenaire: 'Partenaire'
  };
  
  return (
    <Badge variant="outline" className={`text-xs ${colors[type]}`}>
      {labels[type]}
    </Badge>
  );
};

export default function ReferentielsPage() {
  // Hooks
  const { toasts, showToast, removeToast } = useToast();

  // États
  const [activeTab, setActiveTab] = useState<TabType>('regions');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Region | Secteur | TypeMembre | SiteWeb | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ field: string | null; direction: 'asc' | 'desc' }>({
    field: null,
    direction: 'asc',
  });
  const [filters, setFilters] = useState<{ actif: boolean | null }>({
    actif: null, // null = tous
  });
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'delete' | 'activate' | 'deactivate' | null>(null);
  const [deleteMotif, setDeleteMotif] = useState('');
  const [editMotif, setEditMotif] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  // États pour les nouvelles fonctionnalités
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDuplicateOpen, setIsDuplicateOpen] = useState(false);
  const [isDependenciesOpen, setIsDependenciesOpen] = useState(false);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isTagsOpen, setIsTagsOpen] = useState(false);
  const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [previewBefore, setPreviewBefore] = useState<Record<string, any>>({});
  const [previewAfter, setPreviewAfter] = useState<Record<string, any>>({});
  const [selectedForComparison, setSelectedForComparison] = useState<Region | Secteur | TypeMembre | SiteWeb | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [taggedItems, setTaggedItems] = useState<Map<string, TaggedItem>>(new Map());
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [historyData, setHistoryData] = useState<ReferentielHistory[]>([]);
  const [versionsData, setVersionsData] = useState<ReferentielVersion[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ReferentielChangeRequest[]>(getPendingChangeRequests());
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    actionUrl?: string;
  }>>([
    {
      id: '1',
      type: 'warning',
      title: 'Modification critique en attente',
      message: 'Une modification de référentiel nécessite votre approbation',
      timestamp: new Date().toISOString(),
      read: false,
      actionUrl: '#',
    },
    {
      id: '2',
      type: 'info',
      title: 'Nouveau référentiel créé',
      message: 'Un nouveau secteur a été ajouté',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false,
    },
  ]);

  // Debounce de la recherche
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Cache pour les données
  const { get: getCachedData, set: setCachedData, invalidate: invalidateCache } = useCache();

  // Fonction de rafraîchissement
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      invalidateCache('referentiels');
      showToast('Données actualisées avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de l\'actualisation', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast, invalidateCache]);

  const { lastUpdated, isRefreshing, refresh, formatLastUpdated } = useRefresh(refreshData);

  // Obtenir les données selon l'onglet actif
  const currentData = useMemo(() => {
    switch (activeTab) {
      case 'regions':
        return mockRegions;
      case 'secteurs':
        return mockSecteurs;
      case 'typesMembres':
        return mockTypesMembres;
      case 'sitesWeb':
        return mockSitesWeb;
      default:
        return [];
    }
  }, [activeTab]);

  // Utiliser le hook de filtrage
  const { filteredData, stats } = useReferentielsFilters({
    data: currentData,
    filters: {
      actif: filters.actif,
      searchQuery: debouncedSearchQuery,
    },
    sortConfig,
  });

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

  // Fonction helper pour obtenir le label de l'onglet (définie tôt pour être utilisée dans les callbacks)
  const getTabLabel = useCallback(() => {
    const tab = tabs.find(t => t.id === activeTab);
    if (!tab) return 'Élément';
    // Retirer le 's' final pour le singulier
    return tab.label.endsWith('s') ? tab.label.slice(0, -1) : tab.label;
  }, [activeTab]);

  // Calculer le label de l'onglet pour le JSX
  const tabLabel = useMemo(() => getTabLabel(), [getTabLabel]);

  // Handler pour le tri
  const handleSort = useCallback((field: string) => {
    setSortConfig(prev => {
      if (prev.field === field) {
        return { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { field, direction: 'asc' };
    });
  }, []);

  // Obtenir l'icône de tri
  const getSortIcon = useCallback((field: string) => {
    if (sortConfig.field !== field) return ChevronDown;
    return sortConfig.direction === 'asc' ? ChevronUp : ChevronDown;
  }, [sortConfig]);

  const handleEdit = (item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setFormData({
      code: item.code,
      libelle: item.libelle,
      description: item.description || '',
      actif: item.actif,
      ...(activeTab === 'regions' && 'codeIso' in item ? { codeIso: item.codeIso, capitale: item.capitale, population: item.population } : {}),
      ...(activeTab === 'secteurs' && 'codeNace' in item ? { codeNace: item.codeNace, icone: item.icone } : {}),
      ...(activeTab === 'typesMembres' && 'couleur' in item ? { couleur: item.couleur, icone: item.icone, cotisationAnnuelle: item.cotisationAnnuelle, avantages: item.avantages } : {}),
      ...(activeTab === 'sitesWeb' && 'url' in item ? { url: item.url, type: item.type, responsable: item.responsable, logo: item.logo } : {}),
    });
    setEditMotif('');
    setFormErrors({});
    setIsDrawerOpen(true);
  };

  const handleAdd = () => {
    setSelectedItem(null);
    setFormData({
      code: '',
      libelle: '',
      description: '',
      actif: true,
      ...(activeTab === 'regions' ? { codeIso: '', capitale: '', population: '' } : {}),
      ...(activeTab === 'secteurs' ? { codeNace: '', icone: '' } : {}),
      ...(activeTab === 'typesMembres' ? { couleur: '#3b82f6', icone: '', cotisationAnnuelle: '', avantages: [] } : {}),
      ...(activeTab === 'sitesWeb' ? { url: '', type: 'principal', responsable: '', logo: '' } : {}),
    });
    setEditMotif('');
    setFormErrors({});
    setIsDrawerOpen(true);
  };

  const handleDelete = (item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setDeleteMotif('');
    setIsDeleteConfirmOpen(true);
  };

  // Validation du formulaire
  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.code || formData.code.trim() === '') {
      errors.code = 'Le code est obligatoire';
    }

    if (!formData.libelle || formData.libelle.trim() === '') {
      errors.libelle = 'Le libellé est obligatoire';
    }

    if (activeTab === 'sitesWeb') {
      if (!formData.url || formData.url.trim() === '') {
        errors.url = 'L\'URL est obligatoire';
      } else if (!/^https?:\/\/.+/.test(formData.url)) {
        errors.url = 'L\'URL doit commencer par http:// ou https://';
      }
    }

    if (activeTab === 'typesMembres') {
      if (formData.cotisationAnnuelle && isNaN(Number(formData.cotisationAnnuelle))) {
        errors.cotisationAnnuelle = 'La cotisation doit être un nombre';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData, activeTab]);

  // Sauvegarder (créer ou modifier)
  const handleSave = useCallback(async () => {
    if (!validateForm()) {
      showToast('Veuillez corriger les erreurs du formulaire', 'error');
      return;
    }

    // Motif obligatoire pour les modifications
    if (selectedItem && !editMotif.trim()) {
      showToast('Le motif de modification est obligatoire', 'error');
      return;
    }

    // Prévisualisation avant sauvegarde pour les modifications
    if (selectedItem) {
      setPreviewBefore({
        code: selectedItem.code,
        libelle: selectedItem.libelle,
        description: selectedItem.description || '',
        actif: selectedItem.actif,
        ...(activeTab === 'regions' && 'codeIso' in selectedItem ? {
          codeIso: selectedItem.codeIso,
          capitale: selectedItem.capitale,
          population: selectedItem.population,
        } : {}),
        ...(activeTab === 'secteurs' && 'codeNace' in selectedItem ? {
          codeNace: selectedItem.codeNace,
          icone: selectedItem.icone,
        } : {}),
        ...(activeTab === 'typesMembres' && 'couleur' in selectedItem ? {
          couleur: selectedItem.couleur,
          icone: selectedItem.icone,
          cotisationAnnuelle: selectedItem.cotisationAnnuelle,
          avantages: selectedItem.avantages,
        } : {}),
        ...(activeTab === 'sitesWeb' && 'url' in selectedItem ? {
          url: selectedItem.url,
          type: selectedItem.type,
          responsable: selectedItem.responsable,
          logo: selectedItem.logo,
        } : {}),
      });
      setPreviewAfter(formData);
      setIsPreviewOpen(true);
      return;
    }

    // Pour les créations, sauvegarder directement
    await confirmSave();
  }, [formData, selectedItem, editMotif, validateForm, showToast, invalidateCache, getTabLabel, activeTab]);

  // Confirmer la sauvegarde après prévisualisation
  const confirmSave = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const label = getTabLabel();
      if (selectedItem) {
        showToast(`${label} modifié avec succès`, 'success');
      } else {
        showToast(`${label} créé avec succès`, 'success');
      }
      
      setIsDrawerOpen(false);
      setIsPreviewOpen(false);
      setSelectedItem(null);
      setFormData({});
      setEditMotif('');
      setPreviewBefore({});
      setPreviewAfter({});
      invalidateCache('referentiels');
    } catch (error) {
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [selectedItem, showToast, invalidateCache, getTabLabel]);

  const handleApproveRequest = useCallback((requestId: string) => {
    showToast('Demande approuvée avec succès', 'success');
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  }, [showToast]);

  const handleRejectRequest = useCallback((requestId: string, motif: string) => {
    showToast('Demande rejetée', 'success');
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  }, [showToast]);

  const handleFindReplace = useCallback((find: string, replace: string, fields: string[], preview: boolean) => {
    if (preview) {
      showToast('Prévisualisation générée', 'info');
      return;
    }
    showToast(`Remplacement effectué dans ${fields.length} champ(s)`, 'success');
    invalidateCache('referentiels');
  }, [showToast, invalidateCache]);

  const handleMarkNotificationAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const handleMarkAllNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('Toutes les notifications marquées comme lues', 'success');
  }, [showToast]);

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
    showToast('Notifications effacées', 'success');
  }, [showToast]);

  const getAvailableFields = useCallback(() => {
    return ['code', 'libelle', 'description'];
  }, []);

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // Soft-delete avec motif
  const confirmDelete = useCallback(async () => {
    if (!deleteMotif.trim()) {
      showToast('Le motif de suppression est obligatoire', 'error');
      return;
    }

    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Soft-delete : marquer comme supprimé au lieu de supprimer définitivement
      const label = getTabLabel();
      showToast(`${label} supprimé avec succès (soft-delete)`, 'success');
      
      setIsDeleteConfirmOpen(false);
      setSelectedItem(null);
      setDeleteMotif('');
      invalidateCache('referentiels');
    } catch (error) {
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [deleteMotif, showToast, invalidateCache, getTabLabel]);

  // Actions en lot
  const handleBulkAction = useCallback(async (action: 'delete' | 'activate' | 'deactivate') => {
    if (selectedItems.size === 0) {
      showToast('Aucun élément sélectionné', 'warning');
      return;
    }

    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      showToast(
        `${selectedItems.size} élément(s) ${action === 'delete' ? 'supprimé(s)' : action === 'activate' ? 'activé(s)' : 'désactivé(s)'} avec succès`,
        'success'
      );
      
      setSelectedItems(new Set());
      setIsBulkActionOpen(false);
      setBulkActionType(null);
      invalidateCache('referentiels');
    } catch (error) {
      showToast('Erreur lors de l\'action en lot', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [selectedItems, showToast, invalidateCache]);

  // Sélection multiple
  const handleToggleSelection = useCallback((itemId: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedItems.size === paginatedData.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(paginatedData.map((item: any) => item.id)));
    }
  }, [selectedItems, paginatedData]);

  // Export
  const handleExport = useCallback(() => {
    try {
      const exportData = filteredData.map((item: any) => ({
        code: item.code,
        libelle: item.libelle,
        description: item.description || '',
        actif: item.actif ? 'Oui' : 'Non',
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }));

      exportToCSV(
        exportData,
        [
          { key: 'code', label: 'Code' },
          { key: 'libelle', label: 'Libellé' },
          { key: 'description', label: 'Description' },
          { key: 'actif', label: 'Actif' },
          { key: 'createdAt', label: 'Date création' },
          { key: 'updatedAt', label: 'Date modification' },
        ],
        {
          filename: `referentiels-${activeTab}-${new Date().toISOString().split('T')[0]}.csv`,
          onProgress: (progress) => {
            if (progress === 100) {
              showToast(`Export de ${filteredData.length} élément(s) réussi`, 'success');
            }
          },
        }
      );
    } catch (error) {
      showToast('Erreur lors de l\'export', 'error');
    }
  }, [filteredData, activeTab, showToast]);

  // Handlers pour les nouvelles fonctionnalités
  const handleImport = useCallback((importedData: Record<string, any>[]) => {
    showToast(`${importedData.length} élément(s) importé(s) avec succès`, 'success');
    invalidateCache('referentiels');
  }, [showToast, invalidateCache]);

  const handleViewHistory = useCallback((item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    const referentielType = convertTabTypeToReferentielType(activeTab);
    const history = getHistoryForReferentiel(item.id, referentielType);
    const versions = getVersionsForReferentiel(item.id, referentielType);
    setHistoryData(history);
    setVersionsData(versions);
    setIsHistoryOpen(true);
  }, [activeTab]);

  const handleViewDependencies = useCallback((item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    const referentielType = convertTabTypeToReferentielType(activeTab);
    const deps = canDelete(item.id, referentielType);
    setDependencies(deps.dependencies);
    setIsDependenciesOpen(true);
  }, [activeTab]);

  const handleDuplicate = useCallback((item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setIsDuplicateOpen(true);
  }, []);

  const handleDuplicateConfirm = useCallback((newData: Record<string, any>) => {
    showToast('Élément dupliqué avec succès', 'success');
    invalidateCache('referentiels');
    setIsDuplicateOpen(false);
    setSelectedItem(null);
  }, [showToast, invalidateCache]);

  const getStats = useCallback(() => {
    const data = currentData;
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    
    return {
      total: data.length,
      actifs: data.filter((item: any) => item.actif).length,
      inactifs: data.filter((item: any) => !item.actif).length,
      createdThisMonth: data.filter((item: any) => {
        const date = new Date(item.createdAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }).length,
      updatedThisMonth: data.filter((item: any) => {
        const date = new Date(item.updatedAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }).length,
    };
  }, [currentData]);

  const handleCompare = useCallback((item: Region | Secteur | TypeMembre | SiteWeb) => {
    if (selectedForComparison) {
      setIsComparisonOpen(true);
    } else {
      setSelectedForComparison(item);
      showToast('Sélectionnez un deuxième élément à comparer', 'info');
    }
  }, [selectedForComparison, showToast]);

  const handleAdvancedSearch = useCallback((filters: AdvancedSearchFilters) => {
    // Appliquer les filtres avancés
    setFilters(prev => ({
      ...prev,
      actif: filters.actif !== undefined ? filters.actif : prev.actif,
    }));
    if (filters.code) setSearchQuery(filters.code);
    if (filters.libelle) setSearchQuery(filters.libelle);
    showToast('Recherche avancée appliquée', 'success');
  }, [showToast]);

  const handleExportAdvanced = useCallback(() => {
    setIsExportOpen(true);
  }, []);

  const handleUpdateTags = useCallback((itemId: string, tags: string[]) => {
    const newTaggedItems = new Map(taggedItems);
    newTaggedItems.set(itemId, { id: itemId, tags });
    setTaggedItems(newTaggedItems);
    showToast('Tags mis à jour avec succès', 'success');
  }, [taggedItems, showToast]);

  const handleOpenTagsManager = useCallback((item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setIsTagsOpen(true);
  }, []);

  const handleToggleFavorite = useCallback((itemId: string) => {
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
        showToast('Retiré des favoris', 'success');
      } else {
        newSet.add(itemId);
        showToast('Ajouté aux favoris', 'success');
      }
      return newSet;
    });
  }, [showToast]);

  const handleApplyTemplate = useCallback((template: Template) => {
    const templateData = applyTemplate(template);
    setFormData(templateData);
    setIsTemplatesOpen(false);
    setIsDrawerOpen(true);
    showToast(`Template "${template.name}" appliqué`, 'success');
  }, [showToast]);

  const getRequiredFields = useCallback(() => {
    const baseFields = ['code', 'libelle'];
    switch (activeTab) {
      case 'sitesWeb':
        return [...baseFields, 'url'];
      default:
        return baseFields;
    }
  }, [activeTab]);

  // Raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][placeholder*="Rechercher"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleExport();
      }
      if (e.key === 'Escape') {
        if (isDrawerOpen) setIsDrawerOpen(false);
        if (isDeleteConfirmOpen) setIsDeleteConfirmOpen(false);
        if (isFiltersOpen) setIsFiltersOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, isDeleteConfirmOpen, isFiltersOpen, handleExport]);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Référentiels</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestion des données de référence du système
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${isRefreshing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}
              aria-label={isRefreshing ? 'Chargement' : 'Système opérationnel'}
            />
            <span className="hidden sm:inline" aria-live="polite" aria-atomic="true">
              Dernière mise à jour: {formatLastUpdated()}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={isRefreshing}
            className="gap-2"
            aria-label="Actualiser les données"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Actualiser</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImportOpen(true)}
            className="gap-2"
            aria-label="Importer des données"
            title="Importer"
          >
            <Upload className="h-4 w-4" />
            <span className="hidden sm:inline">Importer</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportAdvanced}
            className="gap-2"
            aria-label="Exporter les données (Ctrl+E)"
            title="Exporter (Ctrl+E)"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Exporter</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTemplatesOpen(true)}
            className="gap-2"
            aria-label="Templates"
            title="Templates"
          >
            <FileType className="h-4 w-4" />
            <span className="hidden sm:inline">Templates</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsStatsOpen(true)}
            className="gap-2"
            aria-label="Statistiques"
            title="Statistiques"
          >
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Stats</span>
          </Button>
          {pendingRequests.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsApprovalOpen(true)}
              className="gap-2 relative"
              aria-label="Demandes d'approbation"
              title="Demandes d'approbation"
            >
              <AlertCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Approbations</span>
              <Badge variant="red" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                {pendingRequests.length}
              </Badge>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFindReplaceOpen(true)}
            className="gap-2"
            aria-label="Rechercher et remplacer"
            title="Rechercher et remplacer"
          >
            <Replace className="h-4 w-4" />
            <span className="hidden sm:inline">Remplacer</span>
          </Button>
          {unreadNotificationsCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsNotificationsOpen(true)}
              className="gap-2 relative"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
              <Badge variant="red" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                {unreadNotificationsCount}
              </Badge>
            </Button>
          )}
          <Button variant="primary" size="md" onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter
          </Button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {tabs.map((tab) => {
          const stats = referentielStats[tab.id];
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 sm:p-4 rounded-lg border transition-all text-left ${
                activeTab === tab.id
                  ? 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                  activeTab === tab.id 
                    ? 'bg-emerald-100 dark:bg-emerald-800/30' 
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}>
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    activeTab === tab.id 
                      ? 'text-emerald-600 dark:text-emerald-400' 
                      : 'text-slate-500 dark:text-slate-400'
                  }`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] xs:text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide truncate">
                    {tab.label}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</p>
                </div>
              </div>
              <p className="text-[10px] xs:text-xs text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2">
                {stats.actifs} actif{stats.actifs > 1 ? 's' : ''}
              </p>
            </button>
          );
        })}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder={`Rechercher dans ${tabs.find(t => t.id === activeTab)?.label.toLowerCase()}... (Ctrl+K)`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            aria-label="Rechercher"
          />
        </div>
        <Button 
          variant="outline" 
          size="md" 
          className="w-full sm:w-auto"
          onClick={() => setIsFiltersOpen(true)}
        >
          <Filter className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Filtres</span>
          <ChevronDown className="h-4 w-4 xs:ml-2" />
        </Button>
        <Button 
          variant="outline" 
          size="md" 
          className="w-full sm:w-auto"
          onClick={() => setIsAdvancedSearchOpen(true)}
        >
          <Search className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Recherche avancée</span>
        </Button>
        {selectedItems.size > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
              {selectedItems.size} sélectionné(s)
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkActionType('activate');
                setIsBulkActionOpen(true);
              }}
              className="gap-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Activer
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkActionType('deactivate');
                setIsBulkActionOpen(true);
              }}
              className="gap-1.5 text-amber-600 hover:text-amber-700 dark:text-amber-400"
            >
              <XCircle className="h-3.5 w-3.5" />
              Désactiver
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkActionType('delete');
                setIsBulkActionOpen(true);
              }}
              className="gap-1.5 text-red-600 hover:text-red-700 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Supprimer
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedItems(new Set())}
              className="gap-1.5"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Onglets sur mobile */}
      <div className="sm:hidden">
        <select
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value as TabType)}
          className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label} ({tab.count})
            </option>
          ))}
        </select>
      </div>

      {/* Tableau des données */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
        {/* Onglets desktop */}
        <div className="hidden sm:flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.label.split(' ')[0]}</span>
                <Badge variant="gray" className="text-xs ml-1 flex-shrink-0">{tab.count}</Badge>
              </button>
            );
          })}
        </div>

        {/* Contenu des onglets */}
        <div className="overflow-x-auto">
          {/* Hiérarchie Territoriale (Régions) */}
          {activeTab === 'regions' && (
            <div className="p-4 sm:p-6">
              <HierarchyTerritoriale />
            </div>
          )}

          {/* Nomenclature Sectorielle */}
          {activeTab === 'secteurs' && (
            <div className="p-4 sm:p-6">
              <HierarchySectorielle />
            </div>
          )}

          {/* Types de Membres & Sous-Profils */}
          {activeTab === 'typesMembres' && (
            <div className="p-4 sm:p-6">
              <HierarchyTypesMembres />
            </div>
          )}

          {/* Sites Web avec hiérarchie */}
          {activeTab === 'sitesWeb' && (
            <div className="p-4 sm:p-6">
              <HierarchySitesWeb />
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-3">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center sm:text-left">
              Affichage de <span className="font-medium text-slate-700 dark:text-slate-300">{startIndex + 1}</span> à{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">{endIndex}</span> sur{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">{filteredData.length}</span> résultats
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                aria-label="Éléments par page"
              >
                <option value={10}>10 par page</option>
                <option value={25}>25 par page</option>
                <option value={50}>50 par page</option>
                <option value={100}>100 par page</option>
              </select>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={previousPage}
                disabled={currentPage === 1}
                className="flex-1 sm:flex-initial"
                aria-label="Page précédente"
              >
                Précédent
              </Button>
              <span className="text-xs text-slate-500 dark:text-slate-400 px-2">
                Page {currentPage} / {totalPages}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={nextPage}
                disabled={currentPage === totalPages}
                className="flex-1 sm:flex-initial"
                aria-label="Page suivante"
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Drawer d'édition/ajout */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedItem(null);
          setFormData({});
          setFormErrors({});
          setEditMotif('');
        }}
        title={selectedItem ? `Modifier ${tabLabel}` : `Ajouter ${tabLabel}`}
        size="md"
        resizable={true}
      >
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                placeholder="Ex: REG-001"
                className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                  formErrors.code 
                    ? 'border-red-500 dark:border-red-600 focus:ring-red-500 dark:focus:ring-red-600' 
                    : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500 dark:focus:ring-emerald-600'
                }`}
              />
              {formErrors.code && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.code}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Libellé <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.libelle || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, libelle: e.target.value }))}
                placeholder="Nom du référentiel"
                className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                  formErrors.libelle 
                    ? 'border-red-500 dark:border-red-600 focus:ring-red-500 dark:focus:ring-red-600' 
                    : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500 dark:focus:ring-emerald-600'
                }`}
              />
              {formErrors.libelle && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.libelle}</p>
              )}
            </div>
            
            {/* Champs spécifiques selon l'onglet */}
            {activeTab === 'regions' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Code ISO
                  </label>
                  <input
                    type="text"
                    value={formData.codeIso || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, codeIso: e.target.value }))}
                    placeholder="Ex: CI-AB"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Capitale
                  </label>
                  <input
                    type="text"
                    value={formData.capitale || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, capitale: e.target.value }))}
                    placeholder="Ex: Abidjan"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Population
                  </label>
                  <input
                    type="number"
                    value={formData.population || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, population: e.target.value ? Number(e.target.value) : '' }))}
                    placeholder="0"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            {activeTab === 'secteurs' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Code NACE
                  </label>
                  <input
                    type="text"
                    value={formData.codeNace || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, codeNace: e.target.value }))}
                    placeholder="Ex: A, C10, etc."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Icône (emoji)
                  </label>
                  <input
                    type="text"
                    value={formData.icone || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, icone: e.target.value }))}
                    placeholder="Ex: 🌾"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            {activeTab === 'typesMembres' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Couleur
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formData.couleur || '#3b82f6'}
                      onChange={(e) => setFormData(prev => ({ ...prev, couleur: e.target.value }))}
                      className="h-10 w-20 rounded border border-slate-200 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      value={formData.couleur || '#3b82f6'}
                      onChange={(e) => setFormData(prev => ({ ...prev, couleur: e.target.value }))}
                      placeholder="#3b82f6"
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Icône (emoji)
                  </label>
                  <input
                    type="text"
                    value={formData.icone || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, icone: e.target.value }))}
                    placeholder="Ex: 🏠"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Cotisation annuelle (FCFA)
                  </label>
                  <input
                    type="number"
                    value={formData.cotisationAnnuelle || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, cotisationAnnuelle: e.target.value ? Number(e.target.value) : '' }))}
                    placeholder="0"
                    className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      formErrors.cotisationAnnuelle 
                        ? 'border-red-500 dark:border-red-600 focus:ring-red-500 dark:focus:ring-red-600' 
                        : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500 dark:focus:ring-emerald-600'
                    }`}
                  />
                  {formErrors.cotisationAnnuelle && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.cotisationAnnuelle}</p>
                  )}
                </div>
              </>
            )}

            {activeTab === 'sitesWeb' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    value={formData.url || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                    placeholder="https://example.com"
                    className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      formErrors.url 
                        ? 'border-red-500 dark:border-red-600 focus:ring-red-500 dark:focus:ring-red-600' 
                        : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500 dark:focus:ring-emerald-600'
                    }`}
                  />
                  {formErrors.url && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.url}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Type
                  </label>
                  <select
                    value={formData.type || 'principal'}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  >
                    <option value="principal">Principal</option>
                    <option value="commercial">Commercial</option>
                    <option value="institutionnel">Institutionnel</option>
                    <option value="partenaire">Partenaire</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Responsable
                  </label>
                  <input
                    type="text"
                    value={formData.responsable || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, responsable: e.target.value }))}
                    placeholder="Ex: Direction Communication"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Logo (URL)
                  </label>
                  <input
                    type="url"
                    value={formData.logo || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                    placeholder="https://example.com/logo.png"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Description optionnelle"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="actif"
                checked={formData.actif ?? true}
                onChange={(e) => setFormData(prev => ({ ...prev, actif: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="actif" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Actif
              </label>
            </div>

            {/* Motif obligatoire pour les modifications */}
            {selectedItem && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Motif de modification <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={editMotif}
                  onChange={(e) => setEditMotif(e.target.value)}
                  placeholder="Indiquez le motif de cette modification..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 resize-none"
                  required
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Le motif est obligatoire pour toute modification de référentiel
                </p>
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button 
              variant="primary" 
              className="flex-1"
              onClick={handleSave}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {selectedItem ? 'Enregistrer' : 'Créer'}
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsDrawerOpen(false);
                setSelectedItem(null);
                setFormData({});
                setFormErrors({});
                setEditMotif('');
              }}
              disabled={isLoading}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Modal de confirmation de suppression avec motif */}
      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setSelectedItem(null);
          setDeleteMotif('');
        }}
        onConfirm={confirmDelete}
        title="Confirmer la suppression (soft-delete)"
        message={
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Êtes-vous sûr de vouloir supprimer{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {selectedItem?.libelle}
              </span>{' '}
              ?
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cette action effectuera un soft-delete (l'élément sera marqué comme supprimé mais conservé dans l'historique).
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Motif de suppression <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={deleteMotif}
                onChange={(e) => setDeleteMotif(e.target.value)}
                placeholder="Indiquez le motif de cette suppression..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-600 resize-none"
                required
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Le motif est obligatoire pour toute suppression
              </p>
            </div>
          </div>
        }
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        isLoading={isLoading}
      />

      {/* Modal d'action en lot */}
      <ConfirmModal
        isOpen={isBulkActionOpen}
        onClose={() => {
          setIsBulkActionOpen(false);
          setBulkActionType(null);
        }}
        onConfirm={() => bulkActionType && handleBulkAction(bulkActionType)}
        title={
          bulkActionType === 'delete'
            ? `Supprimer ${selectedItems.size} élément(s)`
            : bulkActionType === 'activate'
            ? `Activer ${selectedItems.size} élément(s)`
            : `Désactiver ${selectedItems.size} élément(s)`
        }
        message={
          bulkActionType === 'delete'
            ? `Êtes-vous sûr de vouloir supprimer ${selectedItems.size} élément(s) ? Cette action effectuera un soft-delete.`
            : bulkActionType === 'activate'
            ? `Êtes-vous sûr de vouloir activer ${selectedItems.size} élément(s) ?`
            : `Êtes-vous sûr de vouloir désactiver ${selectedItems.size} élément(s) ?`
        }
        confirmText={
          bulkActionType === 'delete'
            ? 'Supprimer'
            : bulkActionType === 'activate'
            ? 'Activer'
            : 'Désactiver'
        }
        cancelText="Annuler"
        variant={bulkActionType === 'delete' ? 'danger' : 'warning'}
        isLoading={isLoading}
      />

      {/* Drawer de filtres */}
      <Drawer
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        title="Filtres"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Statut
            </label>
            <div className="space-y-2">
              <button
                onClick={() => setFilters(prev => ({ ...prev, actif: null }))}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                  filters.actif === null
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Tous
              </button>
              <button
                onClick={() => setFilters(prev => ({ ...prev, actif: true }))}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                  filters.actif === true
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Actifs uniquement
              </button>
              <button
                onClick={() => setFilters(prev => ({ ...prev, actif: false }))}
                className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                  filters.actif === false
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Inactifs uniquement
              </button>
            </div>
          </div>
        </div>
      </Drawer>

      {/* Import Drawer */}
      <ImportDrawer
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImport}
        type={convertTabTypeToReferentielType(activeTab)}
        requiredFields={getRequiredFields()}
      />

      {/* Duplicate Modal */}
      {selectedItem && (
        <DuplicateModal
          isOpen={isDuplicateOpen}
          onClose={() => {
            setIsDuplicateOpen(false);
            setSelectedItem(null);
          }}
          onDuplicate={handleDuplicateConfirm}
          originalData={selectedItem}
          type={convertTabTypeToReferentielType(activeTab)}
        />
      )}

      {/* History Drawer */}
      {selectedItem && (
        <HistoryDrawer
          isOpen={isHistoryOpen}
          onClose={() => {
            setIsHistoryOpen(false);
            setSelectedItem(null);
          }}
          history={historyData}
          versions={versionsData}
          itemName={selectedItem.libelle}
        />
      )}

      {/* Dependencies Modal */}
      {selectedItem && (
        <DependenciesModal
          isOpen={isDependenciesOpen}
          onClose={() => {
            setIsDependenciesOpen(false);
            setSelectedItem(null);
          }}
          dependencies={dependencies}
          itemName={selectedItem.libelle}
          canDelete={canDelete(selectedItem.id, convertTabTypeToReferentielType(activeTab)).canDelete}
          reason={canDelete(selectedItem.id, convertTabTypeToReferentielType(activeTab)).reason}
        />
      )}

      {/* Templates Drawer */}
      <TemplatesDrawer
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onApply={handleApplyTemplate}
        type={convertTabTypeToReferentielType(activeTab)}
      />

      {/* Stats Drawer */}
      <StatsDrawer
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={getStats()}
        type={tabs.find(t => t.id === activeTab)?.label || ''}
      />

      {/* Advanced Search Drawer */}
      <AdvancedSearchDrawer
        isOpen={isAdvancedSearchOpen}
        onClose={() => setIsAdvancedSearchOpen(false)}
        onSearch={handleAdvancedSearch}
        type={convertTabTypeToReferentielType(activeTab)}
      />

      {/* Export Drawer */}
      <ExportDrawer
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        data={filteredData}
        type={tabs.find(t => t.id === activeTab)?.label || ''}
      />

      {/* Comparison Drawer */}
      {selectedItem && selectedForComparison && (
        <ComparisonDrawer
          isOpen={isComparisonOpen}
          onClose={() => {
            setIsComparisonOpen(false);
            setSelectedForComparison(null);
            setSelectedItem(null);
          }}
          item1={selectedForComparison}
          item2={selectedItem}
          item1Name={selectedForComparison.libelle}
          item2Name={selectedItem.libelle}
        />
      )}

      {/* Tags Manager */}
      {selectedItem && (
        <TagsManager
          isOpen={isTagsOpen}
          onClose={() => {
            setIsTagsOpen(false);
            setSelectedItem(null);
          }}
          itemId={selectedItem.id}
          itemName={selectedItem.libelle}
          taggedItems={taggedItems}
          onUpdate={handleUpdateTags}
        />
      )}

      {/* Preview Modal */}
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewBefore({});
          setPreviewAfter({});
        }}
        onConfirm={confirmSave}
        before={previewBefore}
        after={previewAfter}
        itemName={selectedItem?.libelle || ''}
      />

      {/* Approval Requests Drawer */}
      <ApprovalRequestsDrawer
        isOpen={isApprovalOpen}
        onClose={() => setIsApprovalOpen(false)}
        requests={pendingRequests}
        onApprove={handleApproveRequest}
        onReject={handleRejectRequest}
      />

      {/* Find Replace Drawer */}
      <FindReplaceDrawer
        isOpen={isFindReplaceOpen}
        onClose={() => setIsFindReplaceOpen(false)}
        onReplace={handleFindReplace}
        availableFields={getAvailableFields()}
      />

      {/* Notifications Drawer */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onClear={handleClearNotifications}
      />

      {/* Container des toasts */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}
    </div>
  );
}

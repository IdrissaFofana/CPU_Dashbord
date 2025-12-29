'use client';

/**
 * Page KYC & Conformité - Gestion des vérifications KYC et conformité réglementaire
 * Inclut validation des documents, décisions KYC, audits de conformité
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  FileCheck,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  FileText,
  Shield,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Settings,
  Calendar,
  User,
  Users,
  Building,
  Building2,
  Heart,
  Landmark,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  FileX,
  CheckSquare,
  X,
  MoreVertical,
  ExternalLink,
  CalendarClock,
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
import { useKYCFilters } from '@/hooks/kyc/useKYCFilters';
import { useCache } from '@/hooks/dashboard/useCache';
import { useAsync } from '@/hooks/common/useAsync';
import { mockKYCRequests, kycStats, type KYCRequest, type KYCStatus, type KYCType, type KYCModule } from './data';
import { DocumentViewer } from '@/components/kyc/DocumentViewer';
import { KYCStatsCards } from '@/components/kyc/KYCStatsCards';
import { KYCSkeleton } from '@/components/kyc/KYCSkeleton';
import { exportToCSV } from '@/utils/export';
import { kycRequirements, moduleGatingRules, expirableDocuments } from './kycRequirements';

type TabType = 'toutes' | 'en_attente' | 'en_revue' | 'approuve' | 'rejete' | 'documents_expirant' | 'exigences_kyc';

interface Tab {
  id: TabType;
  label: string;
  icon: typeof Clock;
  count: number;
  color: string;
}

const tabs: Tab[] = [
  { id: 'toutes', label: 'Toutes', icon: FileCheck, count: kycStats.total, color: 'slate' },
  { id: 'en_attente', label: 'En attente', icon: Clock, count: kycStats.enAttente, color: 'yellow' },
  { id: 'en_revue', label: 'En revue', icon: Eye, count: kycStats.enRevue, color: 'blue' },
  { id: 'approuve', label: 'Approuvées', icon: CheckCircle2, count: kycStats.approuve, color: 'emerald' },
  { id: 'rejete', label: 'Rejetées', icon: XCircle, count: kycStats.rejete, color: 'red' },
  { id: 'documents_expirant', label: 'Documents expirant', icon: CalendarClock, count: kycStats.documentsExpirant, color: 'orange' },
  { id: 'exigences_kyc', label: 'Exigences KYC', icon: Shield, count: kycStats.exigencesKYC, color: 'purple' },
];

// Badge de statut KYC
const StatusBadge = ({ status }: { status: KYCStatus }) => {
  const config = {
    en_attente: {
      icon: Clock,
      label: 'En attente',
      class: 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-yellow-600 dark:text-yellow-400',
    },
    en_revue: {
      icon: Eye,
      label: 'En revue',
      class: 'border-blue-500 dark:border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-blue-600 dark:text-blue-400',
    },
    approuve: {
      icon: CheckCircle2,
      label: 'Approuvé',
      class: 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 text-slate-700 dark:text-slate-300',
      iconClass: 'text-emerald-700 dark:text-emerald-300',
    },
    rejete: {
      icon: XCircle,
      label: 'Rejeté',
      class: 'border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
      iconClass: 'text-red-600 dark:text-red-400',
    },
    suspendu: {
      icon: AlertTriangle,
      label: 'Suspendu',
      class: 'border-amber-500 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
      iconClass: 'text-amber-600 dark:text-amber-400',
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

// Badge de priorité
const PriorityBadge = ({ priority }: { priority: KYCRequest['priorite'] }) => {
  const config = {
    basse: { label: 'Basse', class: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' },
    normale: { label: 'Normale', class: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
    haute: { label: 'Haute', class: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
    critique: { label: 'Critique', class: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' },
  };
  const { label, class: className } = config[priority];

  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      {label}
    </Badge>
  );
};

// Badge de type
const TypeBadge = ({ type }: { type: KYCType }) => {
  const config = {
    individuel: { icon: User, label: 'Individuel', class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
    entreprise: { icon: Building, label: 'Entreprise', class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
    association: { icon: Heart, label: 'Association', class: 'border-pink-200 dark:border-pink-800 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-400' },
    institutionnel: { icon: Landmark, label: 'Institutionnel', class: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
    cooperative: { icon: Users, label: 'Coopérative', class: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
    federation: { icon: Building2, label: 'Fédération', class: 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400' },
  };
  const { icon: Icon, label, class: className } = config[type];

  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
};

// Badge de niveau KYC
const LevelBadge = ({ level }: { level: KYCRequest['niveau'] }) => {
  const config = {
    minimum: { label: 'Minimum', class: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' },
    standard: { label: 'Standard', class: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
    renforce: { label: 'Renforcé', class: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' },
  };
  const { label, class: className } = config[level];

  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      {label}
    </Badge>
  );
};

export default function KYCConformitePage() {
  // Hooks
  const { toasts, showToast, removeToast } = useToast();

  // États
  const [activeTab, setActiveTab] = useState<TabType>('toutes');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<KYCRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'suspend' | 'request_info'>('approve');
  const [sortConfig, setSortConfig] = useState<{ field: keyof KYCRequest | null; direction: 'asc' | 'desc' }>({
    field: null,
    direction: 'asc',
  });
  const [filters, setFilters] = useState<{
    type: KYCType[];
    module: KYCModule[];
    niveau: KYCRequest['niveau'][];
    priorite: KYCRequest['priorite'][];
    region: string[];
  }>({
    type: [],
    module: [],
    niveau: [],
    priorite: [],
    region: [],
  });
  // Initialiser avec tous les modules expandés par défaut pour une meilleure UX
  const [selectedModule, setSelectedModule] = useState<KYCModule | 'tous'>('tous');
  const [expandedModules, setExpandedModules] = useState<Set<KYCModule | 'tous'>>(new Set(['tous']));
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());
  // État pour la navigation dans la section Exigences KYC
  const [selectedMemberTypeForRequirements, setSelectedMemberTypeForRequirements] = useState<KYCType | 'tous'>('tous');
  const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set(['minimum', 'standard', 'renforce']));
  const [documentsState, setDocumentsState] = useState<Record<string, KYCRequest['documents']>>({});
  const [isValidatingDoc, setIsValidatingDoc] = useState<string | null>(null);
  const [isInvalidateModalOpen, setIsInvalidateModalOpen] = useState(false);
  const [documentToInvalidate, setDocumentToInvalidate] = useState<{ requestId: string; docId: string; docName: string } | null>(null);
  const [invalidationMotif, setInvalidationMotif] = useState('');
  const [isDocumentViewerOpen, setIsDocumentViewerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{ document: KYCRequest['documents'][0]; documents: KYCRequest['documents']; index: number } | null>(null);
  const [requestInfoType, setRequestInfoType] = useState<string>('');
  const [requestInfoDetails, setRequestInfoDetails] = useState<string>('');

  // Debounce de la recherche
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Fonction de rafraîchissement
  const refreshData = useCallback(async () => {
    try {
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 500));
      showToast('Données actualisées avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de l\'actualisation', 'error');
    }
  }, [showToast]);

  const { lastUpdated, isRefreshing, refresh, formatLastUpdated } = useRefresh(refreshData);

  // Cache pour les données KYC
  const { get: getCachedData, set: setCachedData, invalidate: invalidateCache } = useCache<KYCRequest[]>();

  // Charger les données avec useAsync
  const {
    data: kycData,
    isLoading: isLoadingData,
    error: dataError,
    execute: fetchKYCData,
  } = useAsync<KYCRequest[]>(async () => {
    // Vérifier le cache d'abord
    const cached = getCachedData('kyc-requests');
    if (cached) return cached;

    // Simulation d'appel API
    await new Promise(resolve => setTimeout(resolve, 300));
    const data = mockKYCRequests;
    setCachedData('kyc-requests', data, 5 * 60 * 1000); // Cache 5 minutes
    return data;
  }, false);

  // Charger les données au montage
  useEffect(() => {
    if (!kycData && !isLoadingData) {
      fetchKYCData();
    }
  }, [kycData, isLoadingData, fetchKYCData]);

  // Utiliser le hook de filtrage
  const { filteredData, stats, uniqueRegions } = useKYCFilters({
    data: kycData || mockKYCRequests,
    activeTab,
    searchQuery: debouncedSearchQuery,
    filters,
    sortConfig,
  });

  // Fonction de groupement par module → type → statut
  const groupedData = useMemo(() => {
    const grouped: Record<KYCModule, Record<KYCType, Record<KYCStatus, KYCRequest[]>>> = {} as any;
    
    filteredData.forEach(request => {
      const module = request.module;
      const type = request.type;
      const statut = request.statut;
      
      if (!grouped[module]) {
        grouped[module] = {} as any;
      }
      if (!grouped[module][type]) {
        grouped[module][type] = {} as any;
      }
      if (!grouped[module][type][statut]) {
        grouped[module][type][statut] = [];
      }
      
      grouped[module][type][statut].push(request);
    });
    
    return grouped;
  }, [filteredData]);

  // Obtenir les modules disponibles avec leurs statistiques
  const modulesStats = useMemo(() => {
    const modules: Record<KYCModule, { total: number; byType: Record<KYCType, number>; byStatus: Record<KYCStatus, number> }> = {} as any;
    
    filteredData.forEach(request => {
      const module = request.module;
      if (!modules[module]) {
        modules[module] = {
          total: 0,
          byType: {} as any,
          byStatus: {} as any,
        };
      }
      modules[module].total++;
      modules[module].byType[request.type] = (modules[module].byType[request.type] || 0) + 1;
      modules[module].byStatus[request.statut] = (modules[module].byStatus[request.statut] || 0) + 1;
    });
    
    return modules;
  }, [filteredData]);

  // Labels des modules
  const moduleLabels: Record<KYCModule, string> = {
    financement: 'Financement',
    marketplace: 'Marketplace',
    appels_offres: 'Appels d\'Offres',
    incubateur: 'Incubateur',
    formation: 'Formation',
    evenements: 'Événements',
    data_hub: 'Data Hub',
    made_in_ci: 'Made in CI',
  };

  // Labels des types de membres
  const typeLabels: Record<KYCType, string> = {
    individuel: 'Individuel',
    entreprise: 'Entreprise',
    association: 'Association',
    institutionnel: 'Institutionnel',
    cooperative: 'Coopérative',
    federation: 'Fédération',
  };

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

  // Handler pour le tri
  const handleSort = useCallback((field: keyof KYCRequest) => {
    setSortConfig(prev => {
      if (prev.field === field) {
        return { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { field, direction: 'asc' };
    });
    goToPage(1);
  }, [goToPage]);

  // Obtenir l'icône de tri
  const getSortIcon = useCallback((field: keyof KYCRequest) => {
    if (sortConfig.field !== field) return Settings;
    return sortConfig.direction === 'asc' ? ChevronUp : ChevronDown;
  }, [sortConfig]);

  // Handler pour changer de module (sélection dans la sidebar)
  const handleModuleChange = useCallback((module: KYCModule | 'tous') => {
    setSelectedModule(module);
    // Auto-expand le module sélectionné
    setExpandedModules(prev => new Set([module]));
  }, []);

  // Handler pour toggle module dans l'accordéon
  const toggleModule = useCallback((module: KYCModule | 'tous') => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(module)) {
        newSet.delete(module);
      } else {
        newSet.add(module);
      }
      return newSet;
    });
  }, []);

  const toggleType = useCallback((module: KYCModule | 'tous', type: KYCType) => {
    const key = `${module}-${type}`;
    setExpandedTypes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  }, []);

  // Handler pour voir les détails
  const handleViewDetails = useCallback((request: KYCRequest) => {
    setSelectedRequest(request);
    // Initialiser l'état des documents avec les documents actuels
    setDocumentsState(prev => ({
      ...prev,
      [request.id]: [...request.documents],
    }));
    setIsDetailsOpen(true);
  }, []);

  // Obtenir les documents pour une demande (avec état local si modifié)
  const getDocumentsForRequest = useCallback((request: KYCRequest) => {
    return documentsState[request.id] || request.documents;
  }, [documentsState]);

  // Handler pour ouvrir la visionneuse de document
  const handleOpenDocumentViewer = useCallback((doc: KYCRequest['documents'][0], allDocuments: KYCRequest['documents']) => {
    const index = allDocuments.findIndex(d => d.id === doc.id);
    setSelectedDocument({ document: doc, documents: allDocuments, index });
    setIsDocumentViewerOpen(true);
  }, []);

  // Handler pour naviguer entre documents dans la visionneuse
  const handleNavigateDocument = useCallback((direction: 'prev' | 'next') => {
    if (!selectedDocument) return;
    
    const newIndex = direction === 'prev' 
      ? selectedDocument.index - 1 
      : selectedDocument.index + 1;
    
    if (newIndex >= 0 && newIndex < selectedDocument.documents.length) {
      setSelectedDocument({
        document: selectedDocument.documents[newIndex],
        documents: selectedDocument.documents,
        index: newIndex,
      });
    }
  }, [selectedDocument]);


  // Handler pour ouvrir le modal d'invalidation
  const handleOpenInvalidateModal = useCallback((requestId: string, docId: string, docName: string) => {
    setDocumentToInvalidate({ requestId, docId, docName });
    setInvalidationMotif('');
    setIsInvalidateModalOpen(true);
  }, []);

  // Handler pour valider un document
  const handleValidateDocument = useCallback(async (
    requestId: string,
    docId: string
  ) => {
    try {
      setIsValidatingDoc(docId);
      
      // Mettre à jour l'état local
      setDocumentsState(prev => {
        const currentDocs = prev[requestId] || (selectedRequest?.documents || []);
        const updatedDocs = currentDocs.map(doc => {
          if (doc.id === docId) {
            return {
              ...doc,
              statut: 'valide' as const,
              verifiePar: 'Admin KYC', // En production, utiliser l'utilisateur connecté
              dateVerification: new Date().toISOString(),
              commentaires: undefined, // Supprimer les commentaires si validation
            };
          }
          return doc;
        });
        return {
          ...prev,
          [requestId]: updatedDocs,
        };
      });

      // Mettre à jour la demande sélectionnée si c'est la même
      if (selectedRequest && selectedRequest.id === requestId) {
        setSelectedRequest(prev => {
          if (!prev) return null;
          return {
            ...prev,
            documents: prev.documents.map(doc => {
              if (doc.id === docId) {
                return {
                  ...doc,
                  statut: 'valide',
                  verifiePar: 'Admin KYC',
                  dateVerification: new Date().toISOString(),
                  commentaires: undefined,
                };
              }
              return doc;
            }),
          };
        });
      }

      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 300));

      showToast('Document validé avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de la validation du document', 'error');
    } finally {
      setIsValidatingDoc(null);
    }
  }, [selectedRequest, showToast]);

  // Handler pour invalider un document avec motif
  const handleInvalidateDocument = useCallback(async () => {
    if (!documentToInvalidate || !invalidationMotif.trim()) {
      showToast('Le motif d\'invalidation est obligatoire', 'warning');
      return;
    }

    try {
      setIsValidatingDoc(documentToInvalidate.docId);
      
      // Mettre à jour l'état local
      setDocumentsState(prev => {
        const currentDocs = prev[documentToInvalidate.requestId] || (selectedRequest?.documents || []);
        const updatedDocs = currentDocs.map(doc => {
          if (doc.id === documentToInvalidate.docId) {
            return {
              ...doc,
              statut: 'invalide' as const,
              verifiePar: 'Admin KYC', // En production, utiliser l'utilisateur connecté
              dateVerification: new Date().toISOString(),
              commentaires: invalidationMotif.trim(),
            };
          }
          return doc;
        });
        return {
          ...prev,
          [documentToInvalidate.requestId]: updatedDocs,
        };
      });

      // Mettre à jour la demande sélectionnée si c'est la même
      if (selectedRequest && selectedRequest.id === documentToInvalidate.requestId) {
        setSelectedRequest(prev => {
          if (!prev) return null;
          return {
            ...prev,
            documents: prev.documents.map(doc => {
              if (doc.id === documentToInvalidate.docId) {
                return {
                  ...doc,
                  statut: 'invalide',
                  verifiePar: 'Admin KYC',
                  dateVerification: new Date().toISOString(),
                  commentaires: invalidationMotif.trim(),
                };
              }
              return doc;
            }),
          };
        });
      }

      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 300));

      showToast('Document invalidé avec succès', 'success');
      setIsInvalidateModalOpen(false);
      setDocumentToInvalidate(null);
      setInvalidationMotif('');
    } catch (error) {
      showToast('Erreur lors de l\'invalidation du document', 'error');
    } finally {
      setIsValidatingDoc(null);
    }
  }, [documentToInvalidate, invalidationMotif, selectedRequest, showToast]);

  // Handler pour les actions
  const handleAction = useCallback((request: KYCRequest, action: 'approve' | 'reject' | 'suspend' | 'request_info') => {
    setSelectedRequest(request);
    setActionType(action);
    setIsActionModalOpen(true);
  }, []);

  // Confirmer l'action
  const confirmAction = useCallback(async () => {
    if (!selectedRequest) return;

    // Validation pour "request_info"
    if (actionType === 'request_info') {
      if (!requestInfoType.trim()) {
        showToast('Veuillez sélectionner un type d\'information', 'warning');
        return;
      }
      if (!requestInfoDetails.trim()) {
        showToast('Veuillez préciser les détails de la demande', 'warning');
        return;
      }
    }

    try {
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 500));

      let message = '';
      switch (actionType) {
        case 'approve':
          message = `Demande KYC ${selectedRequest.id} approuvée avec succès`;
          break;
        case 'reject':
          message = `Demande KYC ${selectedRequest.id} rejetée`;
          break;
        case 'suspend':
          message = `Demande KYC ${selectedRequest.id} suspendue`;
          break;
        case 'request_info':
          message = `Demande d'informations supplémentaires (${requestInfoType}) envoyée pour ${selectedRequest.id}`;
          break;
      }

      showToast(message, 'success');
      setIsActionModalOpen(false);
      setSelectedRequest(null);
      // Réinitialiser les champs pour "request_info"
      if (actionType === 'request_info') {
        setRequestInfoType('');
        setRequestInfoDetails('');
      }
    } catch (error) {
      showToast('Erreur lors de l\'action', 'error');
    }
  }, [selectedRequest, actionType, requestInfoType, requestInfoDetails, showToast]);

  // États pour les actions en lot
  const [selectedRequests, setSelectedRequests] = useState<Set<string>>(new Set());
  const [isBulkActionModalOpen, setIsBulkActionModalOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'approve' | 'reject' | null>(null);

  // États pour les filtres rapides
  const [quickFilters, setQuickFilters] = useState<{
    today: boolean;
    highPriority: boolean;
    pending: boolean;
  }>({
    today: false,
    highPriority: false,
    pending: false,
  });

  // Templates pour demandes d'infos
  const infoTemplates = useMemo(() => [
    {
      id: 'doc_manquant',
      label: 'Document manquant',
      type: 'document_manquant',
      details: 'Veuillez fournir le document manquant pour compléter votre demande KYC.',
    },
    {
      id: 'doc_illisible',
      label: 'Document illisible',
      type: 'document_illisible',
      details: 'Le document fourni est de mauvaise qualité ou illisible. Veuillez fournir une version claire et lisible.',
    },
    {
      id: 'info_complementaire',
      label: 'Informations complémentaires',
      type: 'information_manquante',
      details: 'Des informations complémentaires sont nécessaires pour finaliser votre demande KYC.',
    },
  ], []);

  // Historique des actions (mock)
  const getRequestHistory = useCallback((requestId: string) => {
    return [
      {
        id: '1',
        action: 'created',
        actor: 'Système',
        timestamp: new Date().toISOString(),
        details: 'Demande KYC créée',
      },
      {
        id: '2',
        action: 'document_uploaded',
        actor: 'Utilisateur',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        details: 'Document uploadé',
      },
    ];
  }, []);

  // Raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K : Focus sur la recherche
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][placeholder*="Rechercher"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
      // Ctrl/Cmd + E : Export
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleExport();
      }
      // Esc : Fermer les modals/drawers
      if (e.key === 'Escape') {
        if (isDetailsOpen) setIsDetailsOpen(false);
        if (isActionModalOpen) setIsActionModalOpen(false);
        if (isFiltersOpen) setIsFiltersOpen(false);
        if (isDocumentViewerOpen) setIsDocumentViewerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailsOpen, isActionModalOpen, isFiltersOpen, isDocumentViewerOpen]);

  // Handler pour l'export amélioré
  const handleExport = useCallback(() => {
    try {
      // Préparer les données pour l'export avec les champs nécessaires
      const exportData = filteredData.map(r => ({
        id: r.id,
        compte: r.compteNom,
        compteCode: r.compteCode,
        type: r.type,
        niveau: r.niveau,
        statut: r.statut,
        priorite: r.priorite,
        score: r.conformite.score,
        dateSoumission: new Date(r.dateSoumission).toLocaleDateString('fr-FR'),
        region: r.region || '',
      }));

      exportToCSV(
        exportData,
        [
          { key: 'id', label: 'ID' },
          { key: 'compte', label: 'Compte' },
          { key: 'compteCode', label: 'Code Compte' },
          { key: 'type', label: 'Type' },
          { key: 'niveau', label: 'Niveau' },
          { key: 'statut', label: 'Statut' },
          { key: 'priorite', label: 'Priorité' },
          { key: 'score', label: 'Score' },
          { key: 'dateSoumission', label: 'Date soumission' },
          { key: 'region', label: 'Région' },
        ],
        {
          filename: `kyc-export-${new Date().toISOString().split('T')[0]}.csv`,
          onProgress: (progress) => {
            if (progress === 100) {
              showToast(`Export de ${filteredData.length} demande(s) KYC réussi`, 'success');
            }
          },
        }
      );
    } catch (error) {
      showToast('Erreur lors de l\'export', 'error');
    }
  }, [filteredData, showToast]);

  // Handler pour les actions en lot
  const handleBulkAction = useCallback(async (action: 'approve' | 'reject') => {
    if (selectedRequests.size === 0) {
      showToast('Aucune demande sélectionnée', 'warning');
      return;
    }

    try {
      // Simulation d'appel API
      await new Promise(resolve => setTimeout(resolve, 500));
      showToast(
        `${selectedRequests.size} demande(s) ${action === 'approve' ? 'approuvée(s)' : 'rejetée(s)'} avec succès`,
        'success'
      );
      setSelectedRequests(new Set());
      setIsBulkActionModalOpen(false);
      invalidateCache('kyc-requests');
      fetchKYCData();
    } catch (error) {
      showToast('Erreur lors de l\'action en lot', 'error');
    }
  }, [selectedRequests, showToast, invalidateCache, fetchKYCData]);

  // Handler pour sélectionner/désélectionner une demande
  const handleToggleSelection = useCallback((requestId: string) => {
    setSelectedRequests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      return newSet;
    });
  }, []);

  // Handler pour sélectionner tout
  const handleSelectAll = useCallback(() => {
    if (selectedRequests.size === filteredData.length && filteredData.length > 0) {
      setSelectedRequests(new Set());
    } else {
      setSelectedRequests(new Set(filteredData.map(r => r.id)));
    }
  }, [selectedRequests, filteredData]);

  // Handler pour appliquer un template
  const handleApplyTemplate = useCallback((template: typeof infoTemplates[0]) => {
    setRequestInfoType(template.type);
    setRequestInfoDetails(template.details);
  }, []);

  // Afficher le skeleton pendant le chargement initial
  if (isLoadingData && !kycData) {
    return <KYCSkeleton />;
  }

  // Afficher une erreur si nécessaire
  if (dataError) {
  return (
      <div className="space-y-6" role="main" aria-label="Page KYC & Conformité">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
            Erreur de chargement
          </h3>
          <p className="text-sm text-red-700 dark:text-red-300 mb-4">
            {dataError.message || 'Impossible de charger les données KYC'}
          </p>
          <Button onClick={() => fetchKYCData()} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" role="main" aria-label="Page KYC & Conformité">
      {/* En-tête */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">KYC & Conformité</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Vérification des identités, validation des documents et conformité réglementaire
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
            <span className="sm:hidden" aria-live="polite" aria-atomic="true">
              {formatLastUpdated()}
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
            onClick={handleExport}
            className="gap-2"
            aria-label="Exporter les données (Ctrl+E)"
            title="Exporter (Ctrl+E)"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Exporter</span>
          </Button>
          {selectedRequests.size > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                {selectedRequests.size} sélectionné(s)
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setBulkActionType('approve');
                  setIsBulkActionModalOpen(true);
                }}
                className="gap-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approuver
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setBulkActionType('reject');
                  setIsBulkActionModalOpen(true);
                }}
                className="gap-1.5 text-red-600 hover:text-red-700 dark:text-red-400"
              >
                <XCircle className="h-3.5 w-3.5" />
                Rejeter
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRequests(new Set())}
                className="gap-1.5"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Statistiques */}
      <KYCStatsCards stats={stats} kycStats={kycStats} />

      {/* Filtres rapides */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filtres rapides:</span>
        <Button
          variant={quickFilters.today ? 'primary' : 'outline'}
          size="sm"
          onClick={() => {
            setQuickFilters(prev => ({ ...prev, today: !prev.today }));
            // Appliquer le filtre de date
            if (!quickFilters.today) {
              const today = new Date().toISOString().split('T')[0];
              // Logique de filtre par date (à implémenter)
            }
          }}
          className="gap-1.5"
        >
          <Calendar className="h-3.5 w-3.5" />
          Aujourd'hui
        </Button>
        <Button
          variant={quickFilters.highPriority ? 'primary' : 'outline'}
          size="sm"
          onClick={() => {
            setQuickFilters(prev => ({ ...prev, highPriority: !prev.highPriority }));
            if (!quickFilters.highPriority) {
              setFilters(prev => ({
                ...prev,
                priorite: [...prev.priorite, 'haute', 'critique'],
              }));
            } else {
              setFilters(prev => ({
                ...prev,
                priorite: prev.priorite.filter(p => p !== 'haute' && p !== 'critique'),
              }));
            }
          }}
          className="gap-1.5"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Priorité haute
        </Button>
        <Button
          variant={quickFilters.pending ? 'primary' : 'outline'}
          size="sm"
          onClick={() => {
            setQuickFilters(prev => ({ ...prev, pending: !prev.pending }));
            if (!quickFilters.pending) {
              setActiveTab('en_attente');
            }
          }}
          className="gap-1.5"
        >
          <Clock className="h-3.5 w-3.5" />
          En attente
        </Button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par nom, code, email, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            aria-label="Rechercher dans les demandes KYC"
          />
        </div>
        <Button
          variant="outline"
          size="md"
          onClick={() => setIsFiltersOpen(true)}
          className="relative"
          aria-label="Ouvrir les filtres"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filtres
        </Button>
      </div>

      {/* Onglets */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex flex-wrap gap-1.5 sm:gap-2 md:gap-4 lg:gap-6" aria-label="Onglets KYC">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            // Raccourcir les labels pour mobile
            const shortLabel = tab.label.length > 12 ? tab.label.split(' ')[0] : tab.label;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  goToPage(1);
                }}
                className={`flex items-center gap-1 sm:gap-1.5 py-2 sm:py-3 px-1.5 sm:px-1 border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : ''}`} />
                <span className="text-[10px] sm:text-xs md:text-sm font-medium hidden sm:inline">{tab.label}</span>
                <span className="text-[10px] font-medium sm:hidden">{shortLabel}</span>
                <span
                  className={`px-1 sm:px-1.5 md:px-2 py-0.5 text-[10px] sm:text-xs font-semibold rounded-full flex-shrink-0 ${
                    isActive
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Vue Exigences KYC */}
      {activeTab === 'exigences_kyc' ? (
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Sidebar - Navigation par type de membre */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="sticky top-4 space-y-4">
              {/* Types de membres */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-900/10">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                    Types de membres
                  </h3>
                </div>
                <nav className="p-2" aria-label="Navigation types de membres">
                  <button
                    onClick={() => setSelectedMemberTypeForRequirements('tous')}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors mb-1 ${
                      selectedMemberTypeForRequirements === 'tous'
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                    <span className="text-sm">Tous les types</span>
                  </button>
                  {kycRequirements.map((memberType) => {
                    const typeIcon = memberType.type === 'individuel' ? User :
                      memberType.type === 'entreprise' ? Building :
                      memberType.type === 'association' ? Heart :
                      memberType.type === 'cooperative' ? Users :
                      memberType.type === 'federation' ? Building2 :
                      Landmark;
                    const Icon = typeIcon;
                    const isActive = selectedMemberTypeForRequirements === memberType.type;
                    
                    return (
                      <button
                        key={memberType.type}
                        onClick={() => setSelectedMemberTypeForRequirements(memberType.type)}
                        className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors mb-1 ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-semibold'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-sm">{typeLabels[memberType.type] || memberType.type}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Documents expirables */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-orange-50 to-orange-100/50 dark:from-orange-900/20 dark:to-orange-900/10">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    Documents expirables
                  </h3>
                </div>
                <div className="p-4">
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {expirableDocuments.map((doc, index) => (
                      <div key={index} className="p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-2">
                          <FileText className="h-3 w-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                          <span className="text-xs text-slate-700 dark:text-slate-300">{doc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded text-xs text-amber-700 dark:text-amber-400">
                    <strong>Règle :</strong> Alertes J-30 / J-7 / J0
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Contenu principal */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Règles de gating par module */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  Accès aux modules par niveau KYC
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Règles de gating pour chaque module</p>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {moduleGatingRules.map((rule, index) => (
                    <div key={index} className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{rule.module}</h3>
                        <LevelBadge level={rule.kycLevel} />
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{rule.description}</p>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Exigences supplémentaires :</p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {rule.additionalRequirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Exigences par type de membre */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-900/10">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  Exigences KYC par type de membre
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Documents requis pour chaque niveau (Minimum → Standard → Renforcé)</p>
              </div>
              <div className="p-4 sm:p-6">
                {(selectedMemberTypeForRequirements === 'tous'
                  ? kycRequirements
                  : kycRequirements.filter(mt => mt.type === selectedMemberTypeForRequirements)
                ).map((memberType) => {
                  const typeIcon = memberType.type === 'individuel' ? User :
                    memberType.type === 'entreprise' ? Building :
                    memberType.type === 'association' ? Heart :
                    memberType.type === 'cooperative' ? Users :
                    memberType.type === 'federation' ? Building2 :
                    Landmark;
                  const Icon = typeIcon;
                  
                  return (
                    <div key={memberType.type} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden mb-4 last:mb-0">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {typeLabels[memberType.type] || memberType.type}
                        </h3>
                      </div>
                      <div className="p-4 space-y-3">
                        {(['minimum', 'standard', 'renforce'] as const).map((level) => {
                          const req = memberType.requirements[level];
                          const levelKey = `${memberType.type}-${level}`;
                          const isExpanded = expandedLevels.has(levelKey);
                          
                          return (
                            <div key={level} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                              <button
                                onClick={() => {
                                  const newExpanded = new Set(expandedLevels);
                                  if (isExpanded) {
                                    newExpanded.delete(levelKey);
                                  } else {
                                    newExpanded.add(levelKey);
                                  }
                                  setExpandedLevels(newExpanded);
                                }}
                                className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <LevelBadge level={level} />
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    Accès: {req.access.modules.join(', ')}
                                  </span>
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4 text-slate-400" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 text-slate-400" />
                                )}
                              </button>
                              {isExpanded && (
                                <div className="p-4 space-y-3">
                                  {req.access.restrictions && req.access.restrictions.length > 0 && (
                                    <div className="p-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded text-xs text-amber-700 dark:text-amber-400">
                                      <strong>Bloque :</strong> {req.access.restrictions.join(', ')}
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Documents requis :</p>
                                    <ul className="space-y-1.5">
                                      {req.documents.map((doc) => (
                                        <li key={doc.id} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                                          <span className={`mt-0.5 flex-shrink-0 ${doc.required ? 'text-red-500' : 'text-slate-400'}`}>
                                            {doc.required ? '•' : '○'}
                                          </span>
                                          <span className={doc.required ? '' : 'text-slate-500 dark:text-slate-500'}>
                                            {doc.label}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Vue en accordéon avec barre latérale */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Barre latérale - Navigation par module */}
            <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-800/50">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Modules
              </h3>
            </div>
            <nav className="p-2" aria-label="Navigation modules">
              <button
                onClick={() => handleModuleChange('tous')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors mb-1 ${
                  selectedModule === 'tous'
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  <span className="text-sm">Tous les modules</span>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                    selectedModule === 'tous'
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {filteredData.length}
                </span>
              </button>
              {(Object.keys(modulesStats) as KYCModule[]).map((module) => {
                const stats = modulesStats[module];
                if (!stats || stats.total === 0) return null;
                
                const isActive = selectedModule === module;
                return (
                  <button
                    key={module}
                    onClick={() => handleModuleChange(module)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors mb-1 ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="text-sm">{moduleLabels[module]}</span>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        isActive
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {stats.total}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Contenu principal - Accordéon */}
        <div className="flex-1 min-w-0">
          {Object.keys(groupedData).length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-16 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800">
                  <FileCheck className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                </div>
                <div>
                  <p className="text-base font-medium text-slate-700 dark:text-slate-300">Aucune demande KYC trouvée</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Essayez de modifier vos filtres ou votre recherche
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {(selectedModule === 'tous'
                ? (Object.keys(groupedData) as KYCModule[])
                : [selectedModule as KYCModule]
              ).map((module) => {
                const moduleData = groupedData[module];
                const moduleStats = modulesStats[module];
                
                if (!moduleStats || moduleStats.total === 0 || !moduleData) return null;
                
                const isModuleExpanded = expandedModules.has(module);
                
                return (
                  <div
                    key={module}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
                  >
                    {/* En-tête du module - Accordéon niveau 1 */}
                    <button
                      onClick={() => toggleModule(module)}
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <ChevronRight
                          className={`h-5 w-5 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                            isModuleExpanded ? 'rotate-90' : ''
                          }`}
                        />
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {moduleLabels[module]}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold">{moduleStats.total}</span> demande{moduleStats.total > 1 ? 's' : ''}
                            </span>
                            <span className="text-xs text-amber-600 dark:text-amber-400">
                              En attente: <span className="font-semibold">{moduleStats.byStatus.en_attente || 0}</span>
                            </span>
                            <span className="text-xs text-blue-600 dark:text-blue-400">
                              En revue: <span className="font-semibold">{moduleStats.byStatus.en_revue || 0}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Contenu du module - Types de membres */}
                    {isModuleExpanded && (
                      <div className="border-t border-slate-200 dark:border-slate-800">
                        {(Object.keys(moduleData) as KYCType[]).map((type) => {
                          const typeData = moduleData[type];
                          const typeKey = `${module}-${type}`;
                          const isTypeExpanded = expandedTypes.has(typeKey);
                          const typeTotal = Object.values(typeData).flat().length;
                          
                          if (typeTotal === 0) return null;
                          
                          return (
                            <div key={type} className="border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                              {/* En-tête du type - Accordéon niveau 2 */}
                              <button
                                onClick={() => toggleType(module, type)}
                                className="w-full flex items-center justify-between p-3 pl-8 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                              >
                                <div className="flex items-center gap-3 flex-1 text-left">
                                  <ChevronRight
                                    className={`h-4 w-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                                      isTypeExpanded ? 'rotate-90' : ''
                                    }`}
                                  />
                                  <div className="flex items-center gap-2">
                                    <TypeBadge type={type} />
                                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                      {typeLabels[type]}
                                    </span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                      ({typeTotal} demande{typeTotal > 1 ? 's' : ''})
                                    </span>
                                  </div>
                                </div>
                              </button>

                              {/* Liste des demandes - Accordéon niveau 3 */}
                              {isTypeExpanded && (
                                <div className="bg-slate-50/50 dark:bg-slate-900/50 overflow-x-auto">
                                  <table className="w-full" role="table">
                                  <thead className="bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                                    <tr>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider w-12">
                                        <input
                                          type="checkbox"
                                          checked={false}
                                          onChange={() => {}}
                                          className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
                                        />
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                        ID
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                        Compte
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden md:table-cell">
                                        Niveau
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                        Statut
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">
                                        Priorité
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">
                                        Score
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">
                                        Date
                                      </th>
                                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                        Actions
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                    {(Object.keys(typeData) as KYCStatus[]).map((statut) => {
                                      const requests = typeData[statut];
                                      if (requests.length === 0) return null;
                                      
                                      // Filtrer selon l'onglet actif si nécessaire
                                      const filteredRequests = activeTab === 'toutes' 
                                        ? requests 
                                        : requests.filter(r => r.statut === activeTab);
                                      
                                      if (filteredRequests.length === 0) return null;
                                      
                                      return (
                                        <React.Fragment key={statut}>
                                          {filteredRequests.map((request) => (
                                            <tr
                                              key={request.id}
                                              className="group transition-all duration-200 hover:bg-white dark:hover:bg-slate-800/50 hover:shadow-sm"
                                              role="row"
                                            >
                                              <td className="px-4 py-3" role="gridcell">
                                                <input
                                                  type="checkbox"
                                                  checked={selectedRequests.has(request.id)}
                                                  onChange={() => handleToggleSelection(request.id)}
                                                  className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
                                                  aria-label={`Sélectionner ${request.id}`}
                                                />
                                              </td>
                                              <td className="px-4 py-3" role="gridcell">
                                                <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                                  {request.id}
                                                </code>
                                              </td>
                                              <td className="px-4 py-3" role="gridcell">
                                                <div className="flex items-center gap-3">
                                                  <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                      <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-400">
                                                        {request.compteCode}
                                                      </code>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                                        {request.compteNom}
                                                      </span>
                                                    </div>
                                                    {request.compteEmail && (
                                                      <div className="flex items-center gap-1.5 mt-1">
                                                        <Mail className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                                                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                                          {request.compteEmail}
                                                        </span>
                                                      </div>
                                                    )}
                                                  </div>
                                                </div>
                                              </td>
                                              <td className="px-4 py-3 hidden md:table-cell" role="gridcell">
                                                <LevelBadge level={request.niveau} />
                                              </td>
                                              <td className="px-4 py-3" role="gridcell">
                                                <StatusBadge status={request.statut} />
                                              </td>
                                              <td className="px-4 py-3 hidden lg:table-cell" role="gridcell">
                                                <PriorityBadge priority={request.priorite} />
                                              </td>
                                              <td className="px-4 py-3 hidden lg:table-cell" role="gridcell">
                                                <div className="flex items-center gap-2">
                                                  <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2 max-w-[60px]">
                                                    <div
                                                      className={`h-2 rounded-full ${
                                                        request.conformite.score >= 80
                                                          ? 'bg-emerald-500'
                                                          : request.conformite.score >= 60
                                                          ? 'bg-amber-500'
                                                          : 'bg-red-500'
                                                      }`}
                                                      style={{ width: `${request.conformite.score}%` }}
                                                    />
                                                  </div>
                                                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                    {request.conformite.score}%
                                                  </span>
                                                </div>
                                              </td>
                                              <td className="px-4 py-3 hidden lg:table-cell" role="gridcell">
                                                <div className="flex items-center gap-2">
                                                  <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                                                  <span className="text-sm text-slate-600 dark:text-slate-400">
                                                    {new Date(request.dateSoumission).toLocaleDateString('fr-FR', {
                                                      day: '2-digit',
                                                      month: '2-digit',
                                                      year: 'numeric',
                                                    })}
                                                  </span>
                                                </div>
                                              </td>
                                              <td className="px-4 py-3 text-right" role="gridcell">
                                                <div className="flex items-center justify-end gap-1.5">
                                                  <button
                                                    onClick={() => handleViewDetails(request)}
                                                    className="p-2 rounded-lg text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                                    title="Voir détails"
                                                    aria-label={`Voir les détails de ${request.id}`}
                                                  >
                                                    <Eye className="h-4 w-4" />
                                                  </button>
                                                  {request.statut === 'en_attente' || request.statut === 'en_revue' ? (
                                                    <>
                                                      <button
                                                        onClick={() => handleAction(request, 'approve')}
                                                        className="p-2 rounded-lg text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                                        title="Approuver"
                                                        aria-label={`Approuver ${request.id}`}
                                                      >
                                                        <CheckCircle2 className="h-4 w-4" />
                                                      </button>
                                                      <button
                                                        onClick={() => handleAction(request, 'reject')}
                                                        className="p-2 rounded-lg text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                                        title="Rejeter"
                                                        aria-label={`Rejeter ${request.id}`}
                                                      >
                                                        <XCircle className="h-4 w-4" />
                                                      </button>
                                                      <button
                                                        onClick={() => handleAction(request, 'request_info')}
                                                        className="p-2 rounded-lg text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                                        title="Demander plus d'infos"
                                                        aria-label={`Demander plus d'infos pour ${request.id}`}
                                                      >
                                                        <FileText className="h-4 w-4" />
                                                      </button>
                                                    </>
                                                  ) : null}
                                                  {request.statut === 'approuve' && (
                                                    <button
                                                      onClick={() => handleAction(request, 'suspend')}
                                                      className="p-2 rounded-lg text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                                      title="Suspendre"
                                                      aria-label={`Suspendre ${request.id}`}
                                                    >
                                                      <AlertTriangle className="h-4 w-4" />
                                                    </button>
                                                  )}
                                                </div>
                                              </td>
                                            </tr>
                                          ))}
                                        </React.Fragment>
                                      );
                                    })}
                                  </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
        </>
      )}

      {/* Compteur de résultats - Pagination retirée car structure groupée affiche tout */}
      {activeTab !== 'exigences_kyc' && filteredData.length > 0 && (
        <div className="flex items-center justify-center py-4 text-sm text-slate-500 dark:text-slate-400">
          <span aria-live="polite">
            <span className="font-medium text-slate-700 dark:text-slate-300">{filteredData.length}</span> demande{filteredData.length > 1 ? 's' : ''} KYC trouvée{filteredData.length > 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Drawer de détails */}
      {selectedRequest && (
        <Drawer
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedRequest(null);
          }}
          title={`Détails KYC - ${selectedRequest.id}`}
          size="lg"
          resizable={true}
        >
          <div className="p-6 space-y-6">
            {/* En-tête */}
            <div className="flex items-start gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{selectedRequest.compteNom}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedRequest.compteCode}</p>
                <div className="flex items-center gap-2 mt-2">
                  <TypeBadge type={selectedRequest.type} />
                  <StatusBadge status={selectedRequest.statut} />
                  <LevelBadge level={selectedRequest.niveau} />
                  <PriorityBadge priority={selectedRequest.priorite} />
                </div>
              </div>
            </div>

            {/* Informations de contact */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Contact</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{selectedRequest.compteEmail}</span>
                </div>
                {selectedRequest.region && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{selectedRequest.region}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Documents</h4>
              <div className="space-y-2">
                {(() => {
                  const currentDocuments = getDocumentsForRequest(selectedRequest);
                  return currentDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <FileText className="h-5 w-5 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{doc.nom}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              Uploadé le {new Date(doc.dateUpload).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge
                            variant="outline"
                            className={`text-xs border-2 font-medium ${
                              doc.statut === 'valide'
                                ? 'border-emerald-500 dark:border-emerald-500 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-200'
                                : doc.statut === 'invalide'
                                ? 'border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                : 'border-yellow-500 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                            }`}
                          >
                            {doc.statut === 'valide' ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                                Valide
                              </>
                            ) : doc.statut === 'invalide' ? (
                              <>
                                <XCircle className="h-3 w-3 mr-1 text-red-600 dark:text-red-400" />
                                Invalide
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3 mr-1 text-yellow-600 dark:text-yellow-400" />
                                En attente
                              </>
                            )}
                          </Badge>
                        </div>
                      </div>

                      {/* Actions et informations */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="gap-1.5"
                            onClick={() => handleOpenDocumentViewer(doc, currentDocuments)}
                            title="Prévisualiser le document"
                          >
                            <Eye className="h-4 w-4" />
                            Prévisualiser
                          </Button>
                          {doc.statut !== 'valide' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 border-emerald-200 hover:border-emerald-300 dark:border-emerald-800 dark:hover:border-emerald-700"
                              onClick={() => handleValidateDocument(selectedRequest.id, doc.id)}
                              disabled={isValidatingDoc === doc.id}
                              title="Valider le document"
                            >
                              {isValidatingDoc === doc.id ? (
                                <>
                                  <RefreshCw className="h-4 w-4 animate-spin" />
                                  Validation...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="h-4 w-4" />
                                  Valider
                                </>
                              )}
                            </Button>
                          )}
                          {doc.statut !== 'invalide' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border-red-200 hover:border-red-300 dark:border-red-800 dark:hover:border-red-700"
                              onClick={() => handleOpenInvalidateModal(selectedRequest.id, doc.id, doc.nom)}
                              disabled={isValidatingDoc === doc.id}
                              title="Invalider le document"
                            >
                              <XCircle className="h-4 w-4" />
                              Invalider
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Commentaires */}
                      {doc.commentaires && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                            <strong>Commentaire:</strong> {doc.commentaires}
                          </p>
                        </div>
                      )}

                      {/* Informations de vérification */}
                      {doc.verifiePar && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            <strong>Vérifié par:</strong> {doc.verifiePar}
                            {doc.dateVerification && (
                              <> le {new Date(doc.dateVerification).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}</>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Conformité */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Conformité</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-slate-800">
                  <span className="text-sm text-slate-600 dark:text-slate-400">RGPD</span>
                  {selectedRequest.conformite.rgpd ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-slate-800">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Anti-blanchiment</span>
                  {selectedRequest.conformite.antiBlanchiment ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-slate-800">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Sanctions</span>
                  {selectedRequest.conformite.sanctions ? (
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-slate-800">
                  <span className="text-sm text-slate-600 dark:text-slate-400">PEP</span>
                  {selectedRequest.conformite.pep ? (
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Score de conformité</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 max-w-[200px]">
                      <div
                        className={`h-3 rounded-full ${
                          selectedRequest.conformite.score >= 80
                            ? 'bg-emerald-500'
                            : selectedRequest.conformite.score >= 60
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${selectedRequest.conformite.score}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {selectedRequest.conformite.score}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Commentaires */}
            {selectedRequest.commentaires && (
              <div className="space-y-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Commentaires</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300">{selectedRequest.commentaires}</p>
              </div>
            )}

            {/* Motif de rejet */}
            {selectedRequest.motifRejet && (
              <div className="space-y-3 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 uppercase tracking-wide">Motif de rejet</h4>
                <p className="text-sm text-red-700 dark:text-red-400">{selectedRequest.motifRejet}</p>
              </div>
            )}

            {/* Informations de traitement */}
            {selectedRequest.traitePar && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Traitement</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Traité par</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{selectedRequest.traitePar}</span>
                  </div>
                  {selectedRequest.dateTraitement && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Date de traitement</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {new Date(selectedRequest.dateTraitement).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Dates</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Date de soumission</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {new Date(selectedRequest.dateSoumission).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Dernière modification</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {new Date(selectedRequest.dateDerniereModification).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>

            {/* Historique des actions */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                Historique des actions
              </h4>
              <div className="space-y-3">
                {getRequestHistory(selectedRequest.id).map((event, index) => (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 pb-3 border-b border-slate-200 dark:border-slate-700 last:border-b-0 last:pb-0"
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {event.details}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {event.actor}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(event.timestamp).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              {(selectedRequest.statut === 'en_attente' || selectedRequest.statut === 'en_revue') && (
                <>
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => {
                      setIsDetailsOpen(false);
                      handleAction(selectedRequest, 'approve');
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Approuver
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setIsDetailsOpen(false);
                      handleAction(selectedRequest, 'reject');
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Rejeter
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsDetailsOpen(false);
                      handleAction(selectedRequest, 'request_info');
                    }}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Demander infos
                  </Button>
                </>
              )}
              {selectedRequest.statut === 'approuve' && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setIsDetailsOpen(false);
                    handleAction(selectedRequest, 'suspend');
                  }}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Suspendre
                </Button>
              )}
              <Button variant="ghost" onClick={() => setIsDetailsOpen(false)}>
                Fermer
              </Button>
            </div>
          </div>
        </Drawer>
      )}

      {/* Modal d'action - Demander plus d'infos (Drawer spécialisé) */}
      {actionType === 'request_info' && selectedRequest && (
        <Drawer
          isOpen={isActionModalOpen}
          onClose={() => {
            setIsActionModalOpen(false);
            setSelectedRequest(null);
            setRequestInfoType('');
            setRequestInfoDetails('');
          }}
          title="Demander des informations supplémentaires"
          size="md"
        >
          <div className="p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30">
                <FileText className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Demander des informations supplémentaires
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Demande KYC {selectedRequest.id}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Templates */}
              {infoTemplates.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Templates rapides
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {infoTemplates.map((template) => (
                      <Button
                        key={template.id}
                        variant="outline"
                        size="sm"
                        onClick={() => handleApplyTemplate(template)}
                        className="gap-1.5 text-xs"
                      >
                        <FileText className="h-3 w-3" />
                        {template.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Type d'information */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Type d'information demandée <span className="text-red-500">*</span>
                </label>
                <select
                  value={requestInfoType}
                  onChange={(e) => setRequestInfoType(e.target.value)}
                  className="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-amber-600 focus:border-transparent"
                  required
                  aria-label="Type d'information"
                >
                  <option value="">Sélectionner un type</option>
                  <option value="document_manquant">Document manquant</option>
                  <option value="document_illisible">Document illisible ou de mauvaise qualité</option>
                  <option value="document_expire">Document expiré</option>
                  <option value="information_manquante">Information manquante dans le formulaire</option>
                  <option value="justificatif_revenus">Justificatif de revenus</option>
                  <option value="justificatif_domicile">Justificatif de domicile</option>
                  <option value="piece_identite">Pièce d'identité complémentaire</option>
                  <option value="statuts_organisation">Statuts de l'organisation</option>
                  <option value="attestation_fiscale">Attestation fiscale</option>
                  <option value="rib_compte">RIB ou relevé bancaire</option>
                  <option value="certificat_activite">Certificat d'activité</option>
                  <option value="autre">Autre (préciser dans les détails)</option>
                </select>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sélectionnez le type d'information que vous souhaitez demander au demandeur.
                </p>
              </div>

              {/* Détails de la demande */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Détails de la demande <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={requestInfoDetails}
                  onChange={(e) => setRequestInfoDetails(e.target.value)}
                  placeholder="Précisez les informations supplémentaires nécessaires, les documents à fournir, ou toute autre instruction pour le demandeur..."
                  className="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-amber-600 focus:border-transparent resize-none"
                  rows={5}
                  required
                  aria-label="Détails de la demande"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Décrivez en détail les informations ou documents supplémentaires nécessaires pour compléter la demande KYC.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="primary"
                className="flex-1"
                onClick={confirmAction}
                disabled={!requestInfoType.trim() || !requestInfoDetails.trim()}
              >
                <FileText className="h-4 w-4 mr-2" />
                Envoyer la demande
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsActionModalOpen(false);
                  setSelectedRequest(null);
                  setRequestInfoType('');
                  setRequestInfoDetails('');
                }}
              >
                Annuler
              </Button>
            </div>
          </div>
        </Drawer>
      )}

      {/* Modal d'action - Autres actions (ConfirmModal) */}
      {actionType !== 'request_info' && (
        <ConfirmModal
          isOpen={isActionModalOpen}
          onClose={() => {
            setIsActionModalOpen(false);
            setSelectedRequest(null);
          }}
          onConfirm={confirmAction}
          title={
            actionType === 'approve'
              ? 'Approuver la demande KYC'
              : actionType === 'reject'
              ? 'Rejeter la demande KYC'
              : actionType === 'suspend'
              ? 'Suspendre la demande KYC'
              : 'Demander des informations supplémentaires'
          }
          message={
            actionType === 'approve'
              ? `Êtes-vous sûr de vouloir approuver la demande KYC ${selectedRequest?.id} ? Cette action validera tous les documents et activera le compte.`
              : actionType === 'reject'
              ? `Êtes-vous sûr de vouloir rejeter la demande KYC ${selectedRequest?.id} ? Vous devrez fournir un motif de rejet.`
              : actionType === 'suspend'
              ? `Êtes-vous sûr de vouloir suspendre la demande KYC ${selectedRequest?.id} ? Le compte sera temporairement désactivé.`
              : `Voulez-vous demander des informations supplémentaires pour la demande KYC ${selectedRequest?.id} ?`
          }
          confirmText={
            actionType === 'approve'
              ? 'Approuver'
              : actionType === 'reject'
              ? 'Rejeter'
              : actionType === 'suspend'
              ? 'Suspendre'
              : 'Envoyer la demande'
          }
          cancelText="Annuler"
          variant={actionType === 'reject' || actionType === 'suspend' ? 'danger' : actionType === 'approve' ? 'success' : 'warning'}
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
          {/* Filtre par Module */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Module
            </h4>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(moduleLabels) as KYCModule[]).map((module) => {
                const isSelected = filters.module.includes(module);
                return (
                  <button
                    key={module}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        module: isSelected
                          ? prev.module.filter(m => m !== module)
                          : [...prev.module, module],
                      }));
                    }}
                    className={`px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {moduleLabels[module]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtre par Type */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Type de membre
            </h4>
            <div className="flex flex-wrap gap-2">
              {(['individuel', 'entreprise', 'association', 'institutionnel', 'cooperative', 'federation'] as KYCType[]).map((type) => {
                const isSelected = filters.type.includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        type: isSelected
                          ? prev.type.filter(t => t !== type)
                          : [...prev.type, type],
                      }));
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <TypeBadge type={type} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtre par Niveau */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Niveau KYC
            </h4>
            <div className="flex flex-wrap gap-2">
              {(['minimum', 'standard', 'renforce'] as KYCRequest['niveau'][]).map((niveau) => {
                const isSelected = filters.niveau.includes(niveau);
                return (
                  <button
                    key={niveau}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        niveau: isSelected
                          ? prev.niveau.filter(n => n !== niveau)
                          : [...prev.niveau, niveau],
                      }));
                    }}
                    className={`px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <LevelBadge level={niveau} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtre par Priorité */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Priorité
            </h4>
            <div className="flex flex-wrap gap-2">
              {(['basse', 'normale', 'haute', 'critique'] as KYCRequest['priorite'][]).map((priorite) => {
                const isSelected = filters.priorite.includes(priorite);
                return (
                  <button
                    key={priorite}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        priorite: isSelected
                          ? prev.priorite.filter(p => p !== priorite)
                          : [...prev.priorite, priorite],
                      }));
                    }}
                    className={`px-3 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <PriorityBadge priority={priorite} />
                  </button>
                );
              })}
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
                        onChange={() => {
                          setFilters(prev => ({
                            ...prev,
                            region: isSelected
                              ? prev.region.filter(r => r !== region)
                              : [...prev.region, region],
                          }));
                        }}
                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">{region}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Réinitialiser les filtres */}
          {(filters.module.length > 0 || filters.type.length > 0 || filters.niveau.length > 0 || filters.priorite.length > 0 || filters.region.length > 0) && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({
                    module: [],
                    type: [],
                    niveau: [],
                    priorite: [],
                    region: [],
                  });
                }}
                className="w-full"
              >
                <X className="h-4 w-4 mr-2" />
                Réinitialiser tous les filtres
              </Button>
            </div>
          )}
        </div>
      </Drawer>

      {/* Modal d'invalidation avec motif */}
      <Drawer
        isOpen={isInvalidateModalOpen}
        onClose={() => {
          setIsInvalidateModalOpen(false);
          setDocumentToInvalidate(null);
          setInvalidationMotif('');
        }}
        title="Invalider le document"
        size="md"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30">
              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Invalider le document
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {documentToInvalidate?.docName}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Motif d'invalidation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={invalidationMotif}
              onChange={(e) => setInvalidationMotif(e.target.value)}
              placeholder="Veuillez indiquer le motif d'invalidation du document (obligatoire)"
              className="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-600 focus:border-transparent resize-none"
              rows={4}
              required
              aria-label="Motif d'invalidation"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Le motif est obligatoire pour tracer l'invalidation du document.
            </p>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleInvalidateDocument}
              disabled={!invalidationMotif.trim() || isValidatingDoc === documentToInvalidate?.docId}
            >
              {isValidatingDoc === documentToInvalidate?.docId ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Invalidation...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Confirmer l'invalidation
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsInvalidateModalOpen(false);
                setDocumentToInvalidate(null);
                setInvalidationMotif('');
              }}
              disabled={isValidatingDoc === documentToInvalidate?.docId}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Modal d'action en lot */}
      <ConfirmModal
        isOpen={isBulkActionModalOpen}
        onClose={() => {
          setIsBulkActionModalOpen(false);
          setBulkActionType(null);
        }}
        onConfirm={() => bulkActionType && handleBulkAction(bulkActionType)}
        title={
          bulkActionType === 'approve'
            ? `Approuver ${selectedRequests.size} demande(s) KYC`
            : `Rejeter ${selectedRequests.size} demande(s) KYC`
        }
        message={
          bulkActionType === 'approve'
            ? `Êtes-vous sûr de vouloir approuver ${selectedRequests.size} demande(s) KYC ? Cette action validera tous les documents et activera les comptes.`
            : `Êtes-vous sûr de vouloir rejeter ${selectedRequests.size} demande(s) KYC ? Vous devrez fournir un motif de rejet pour chaque demande.`
        }
        confirmText={bulkActionType === 'approve' ? 'Approuver' : 'Rejeter'}
        cancelText="Annuler"
        variant={bulkActionType === 'reject' ? 'danger' : 'success'}
      />

      {/* Visionneuse de document */}
      {selectedDocument && (
        <DocumentViewer
          document={selectedDocument.document}
          documents={selectedDocument.documents}
          isOpen={isDocumentViewerOpen}
          onClose={() => {
            setIsDocumentViewerOpen(false);
            setSelectedDocument(null);
          }}
          onNavigate={handleNavigateDocument}
          currentIndex={selectedDocument.index}
        />
      )}

      {/* Container des toasts */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}
    </div>
  );
}

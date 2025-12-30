'use client';

/**
 * Page Gating & Paramètres - Configuration des règles d'accès aux modules
 * Gestion des règles de gating par plan, KYC et badges
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import jsPDF from 'jspdf';
import {
  Settings,
  Lock,
  Briefcase,
  Mail,
  Bell,
  Handshake,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Users,
  DollarSign,
  Crown,
  Building2,
  Eye,
  Copy,
  ExternalLink,
  Globe,
  Shield,
  Award,
  Wallet,
  Rocket,
  ShoppingCart,
  FileText,
  Calendar,
  GraduationCap,
  MessageSquare,
  Mail as MailIcon,
  TrendingUp,
  RefreshCw,
  FileText as FileTextIcon,
  Clock,
  Download,
  Filter,
  Upload,
  ArrowUp,
  ArrowDown,
  X,
  Play,
  BarChart3,
  BookOpen,
  Share2,
  Receipt,
  CreditCard,
  CheckSquare,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/dashboard/useToast';
import { PlansQuotasTab } from './PlansQuotasTab';
import {
  mockGatingRules,
  mockPlans,
  mockTemplates,
  mockNotificationChannels,
  mockPartenaires,
  mockModuleConfigs,
  type GatingRule,
  type GatingRuleType,
  type GatingModule,
  type GatingAction,
  moduleLabels,
  typeLabels,
  actionLabels,
  type PlanType,
  type KYCLevel,
  planLabels,
  kycLevelLabels,
  type Plan,
  type Quota,
  type QuotaType,
  quotaLabels,
  mockQuotas,
  type Feature,
  type FeatureType,
  featureLabels,
  mockFeatures,
  type Template,
  type TemplateType,
  templateTypeLabels,
  templateCategoryLabels,
  type NotificationChannel,
  type NotificationChannelType,
  type Partenaire,
  type PartenaireType,
  partenaireTypeLabels,
  type ModuleConfig,
} from './data';

type MainTabType = 'gating_rules' | 'plans_quotas' | 'templates' | 'notifications' | 'partenaires' | 'modules' | 'finances';
type FilterType = 'toutes' | 'plan' | 'kyc' | 'badge';

const mainTabs = [
  { id: 'gating_rules' as MainTabType, label: 'Gating Rules', icon: Lock },
  { id: 'plans_quotas' as MainTabType, label: 'Plans & Quotas', icon: Briefcase },
  { id: 'templates' as MainTabType, label: 'Templates', icon: Mail },
  { id: 'notifications' as MainTabType, label: 'Notifications', icon: Bell },
  { id: 'partenaires' as MainTabType, label: 'Partenaires', icon: Handshake },
  { id: 'modules' as MainTabType, label: 'Modules', icon: Settings },
  { id: 'finances' as MainTabType, label: 'Finances', icon: DollarSign },
];

export default function GatingParametresPage() {
  const { toasts, showToast, removeToast } = useToast();
  
  // États
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>('gating_rules');
  const [activeFinanceSubTab, setActiveFinanceSubTab] = useState<'dashboard' | 'ledger' | 'repartition' | 'factures' | 'payouts' | 'reconciliation' | 'audit'>('dashboard');
  
  // États pour les tooltips des graphiques
  const [transactionsTooltip, setTransactionsTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { date: string; credits: number; debits: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [revenusReversementsTooltip, setRevenusReversementsTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { mois: string; revenus: number; reversements: number; net: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [revenusModuleTooltip, setRevenusModuleTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { module: string; pourcentage: number; montant: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [reversementsPartenaireTooltip, setReversementsPartenaireTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { partenaire: string; pourcentage: number; montant: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [methodesPaiementTooltip, setMethodesPaiementTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { methode: string; pourcentage: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [facturesTooltip, setFacturesTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { statut: string; montant: number; nombre: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  const [reconciliationsTooltip, setReconciliationsTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    data: { mois: string; revenus: number; payouts: number; ecart: number } | null;
  }>({ visible: false, x: 0, y: 0, data: null });
  
  // États pour les filtres des graphiques financiers
  const [revenusReversementsFilter, setRevenusReversementsFilter] = useState('7 derniers mois');
  const [transactionsFilter, setTransactionsFilter] = useState('7 derniers jours');
  const [revenusModuleFilter, setRevenusModuleFilter] = useState('Annuel');
  const [reversementsPartenaireFilter, setReversementsPartenaireFilter] = useState('Annuel');
  const [methodesPaiementFilter, setMethodesPaiementFilter] = useState('Annuel');
  const [facturesFilter, setFacturesFilter] = useState('Tous');
  const [reconciliationsFilter, setReconciliationsFilter] = useState('6 derniers mois');
  
  // États pour les drawers de filtres
  const [isRevenusReversementsFilterOpen, setIsRevenusReversementsFilterOpen] = useState(false);
  const [isTransactionsFilterOpen, setIsTransactionsFilterOpen] = useState(false);
  const [isRevenusModuleFilterOpen, setIsRevenusModuleFilterOpen] = useState(false);
  const [isReversementsPartenaireFilterOpen, setIsReversementsPartenaireFilterOpen] = useState(false);
  const [isMethodesPaiementFilterOpen, setIsMethodesPaiementFilterOpen] = useState(false);
  const [isFacturesFilterOpen, setIsFacturesFilterOpen] = useState(false);
  const [isReconciliationsFilterOpen, setIsReconciliationsFilterOpen] = useState(false);
  
  // États pour Répartition
  const [repartitionRules, setRepartitionRules] = useState([
    {
      id: 'rep-001',
      partenaire: 'CGECI',
      type: 'federation' as const,
      module: 'Abonnements',
      pourcentage: 10,
      montantMin: 0,
      montantMax: null,
      statut: 'actif' as const,
    },
    {
      id: 'rep-002',
      partenaire: 'FIPME',
      type: 'federation' as const,
      module: 'Abonnements',
      pourcentage: 8,
      montantMin: 0,
      montantMax: null,
      statut: 'actif' as const,
    },
    {
      id: 'rep-003',
      partenaire: 'FormalPro',
      type: 'prestataire' as const,
      module: 'Formation',
      pourcentage: 50,
      montantMin: 100000,
      montantMax: null,
      statut: 'actif' as const,
    },
    {
      id: 'rep-004',
      partenaire: 'FinanceCI',
      type: 'prestataire' as const,
      module: 'Financement',
      pourcentage: 15,
      montantMin: 50000,
      montantMax: 500000,
      statut: 'actif' as const,
    },
    {
      id: 'rep-005',
      partenaire: 'CPU-PME',
      type: 'plateforme' as const,
      module: 'Marketplace',
      pourcentage: 100,
      montantMin: 0,
      montantMax: null,
      statut: 'actif' as const,
    },
  ]);
  const [isRepartitionRuleDrawerOpen, setIsRepartitionRuleDrawerOpen] = useState(false);
  const [selectedRepartitionRule, setSelectedRepartitionRule] = useState<typeof repartitionRules[0] | null>(null);
  const [isDeleteRepartitionRuleModalOpen, setIsDeleteRepartitionRuleModalOpen] = useState(false);
  const [repartitionRuleToDelete, setRepartitionRuleToDelete] = useState<typeof repartitionRules[0] | null>(null);

  // États pour Factures
  const [factures, setFactures] = useState([
    {
      id: 'fact-001',
      numero: 'INV-2024-001',
      date: '2024-01-01',
      echeance: '2024-01-31',
      partenaire: 'CGECI',
      montant: 250000,
      statut: 'paye' as const,
    },
    {
      id: 'fact-002',
      numero: 'INV-2024-002',
      date: '2024-01-01',
      echeance: '2024-01-31',
      partenaire: 'FormaPro',
      montant: 450000,
      statut: 'envoye' as const,
    },
    {
      id: 'fact-003',
      numero: 'INV-2024-003',
      date: '2024-01-15',
      echeance: '2024-02-15',
      partenaire: 'FinanceCI',
      montant: 180000,
      statut: 'brouillon' as const,
    },
  ]);
  const [isFactureDrawerOpen, setIsFactureDrawerOpen] = useState(false);
  const [selectedFacture, setSelectedFacture] = useState<typeof factures[0] | null>(null);
  const [isViewFactureModalOpen, setIsViewFactureModalOpen] = useState(false);
  const [factureToView, setFactureToView] = useState<typeof factures[0] | null>(null);

  // États pour Payouts
  const [payouts, setPayouts] = useState([
    {
      id: 'payout-001',
      date: '2024-01-10',
      reference: 'PAY-001',
      partenaire: 'CGECI',
      periode: 'Décembre 2023',
      methode: 'Virement' as const,
      montant: 250000,
      statut: 'complete' as const,
    },
    {
      id: 'payout-002',
      date: '2024-01-15',
      reference: 'PAY-002',
      partenaire: 'FormaPro',
      periode: 'Décembre 2023',
      methode: 'Virement' as const,
      montant: 450000,
      statut: 'en_cours' as const,
    },
    {
      id: 'payout-003',
      date: '2024-01-20',
      reference: 'PAY-003',
      partenaire: 'FIPME',
      periode: 'Janvier 2024',
      methode: 'Mobile Money' as const,
      montant: 180000,
      statut: 'en_attente' as const,
    },
  ]);
  const [isPayoutDrawerOpen, setIsPayoutDrawerOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<typeof payouts[0] | null>(null);
  const [isViewPayoutModalOpen, setIsViewPayoutModalOpen] = useState(false);
  const [payoutToView, setPayoutToView] = useState<typeof payouts[0] | null>(null);

  // États pour Réconciliation
  const [reconciliations, setReconciliations] = useState([
    {
      id: 'recon-001',
      periode: 'Janvier 2024',
      dateDebut: '2024-01-01',
      dateFin: '2024-01-31',
      totalRevenus: 2500000,
      totalPayouts: 880000,
      variance: null as number | null,
      statut: 'complete' as const,
      notes: null as string | null,
    },
    {
      id: 'recon-002',
      periode: 'Décembre 2023',
      dateDebut: '2023-12-01',
      dateFin: '2023-12-31',
      totalRevenus: 3200000,
      totalPayouts: 1150000,
      variance: 25000,
      statut: 'ecart_detecte' as const,
      notes: 'Écart sur reversement FormaPro',
    },
    {
      id: 'recon-003',
      periode: 'Février 2024',
      dateDebut: '2024-02-01',
      dateFin: '2024-02-29',
      totalRevenus: 0,
      totalPayouts: 0,
      variance: null as number | null,
      statut: 'en_cours' as const,
      notes: null as string | null,
    },
    {
      id: 'recon-004',
      periode: 'Mars 2024',
      dateDebut: '2024-03-01',
      dateFin: '2024-03-31',
      totalRevenus: 0,
      totalPayouts: 0,
      variance: null as number | null,
      statut: 'en_attente' as const,
      notes: null as string | null,
    },
  ]);
  const [isViewReconciliationModalOpen, setIsViewReconciliationModalOpen] = useState(false);
  const [reconciliationToView, setReconciliationToView] = useState<typeof reconciliations[0] | null>(null);

  // Handler pour démarrer une réconciliation
  const handleStartReconciliation = (reconciliation: typeof reconciliations[0]) => {
    setReconciliations(prev =>
      prev.map(r => (r.id === reconciliation.id ? { ...r, statut: 'en_cours' as const } : r))
    );
    showToast(`Réconciliation "${reconciliation.periode}" démarrée`, 'success');
  };

  // États pour Audit
  const [auditLogs] = useState([
    {
      id: 'audit-001',
      horodatage: '2024-01-15 14:32:00',
      utilisateur: 'admin@cpu-pme.ci',
      action: 'CREATE' as const,
      entite: 'Payout',
      idEntite: 'PAY-003',
      details: 'Création payout FIPME 180,000 FCFA',
      ip: '192.168.1.100',
    },
    {
      id: 'audit-002',
      horodatage: '2024-01-15 14:30:00',
      utilisateur: 'finance@cpu-pme.ci',
      action: 'UPDATE' as const,
      entite: 'Invoice',
      idEntite: 'INV-2024-002',
      details: 'Statut changé: draft → sent',
      ip: '192.168.1.101',
    },
    {
      id: 'audit-003',
      horodatage: '2024-01-15 10:00:00',
      utilisateur: 'admin@cpu-pme.ci',
      action: 'CREATE' as const,
      entite: 'RevenueShare',
      idEntite: '5',
      details: 'Nouvelle règle: CPU-PME Marketplace 100%',
      ip: '192.168.1.100',
    },
    {
      id: 'audit-004',
      horodatage: '2024-01-14 16:45:00',
      utilisateur: 'system',
      action: 'RECONCILE' as const,
      entite: 'Reconciliation',
      idEntite: '1',
      details: 'Réconciliation Janvier 2024 terminée',
      ip: '127.0.0.1',
    },
  ]);

  // Handler pour exporter les logs d'audit
  const handleExportAuditLogs = () => {
    try {
      const csvContent = `Horodatage,Utilisateur,Action,Entité,ID,Détails,IP\n${auditLogs.map(log => 
        `${log.horodatage},${log.utilisateur},${log.action},${log.entite},${log.idEntite},"${log.details}",${log.ip}`
      ).join('\n')}`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit-logs_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Logs d\'audit exportés avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de l\'export des logs', 'error');
    }
  };

  // Données mock pour le Ledger
  const mockLedgerTransactions = [
    {
      id: 'ledger-001',
      date: '2024-01-15',
      type: 'credit' as const,
      categorie: 'Abonnement',
      description: 'Abonnement Or - SARL tech',
      partenaire: 'CPU-PME',
      reference: 'TXN-001',
      montant: 500000,
      statut: 'completé' as const,
    },
    {
      id: 'ledger-002',
      date: '2024-01-15',
      type: 'debit' as const,
      categorie: 'Reversement',
      description: 'Commission fédération CGECI',
      partenaire: 'CGECI',
      reference: 'TXN-002',
      montant: 50000,
      statut: 'completé' as const,
    },
    {
      id: 'ledger-003',
      date: '2024-01-14',
      type: 'credit' as const,
      categorie: 'Formation',
      description: 'Inscription CPU Académie',
      partenaire: '',
      reference: 'TXN-003',
      montant: 150000,
      statut: 'completé' as const,
    },
    {
      id: 'ledger-004',
      date: '2024-01-14',
      type: 'credit' as const,
      categorie: 'Marketplace',
      description: 'Commission vente',
      partenaire: '',
      reference: 'TXN-004',
      montant: 25000,
      statut: 'en_attente' as const,
    },
    {
      id: 'ledger-005',
      date: '2024-01-13',
      type: 'debit' as const,
      categorie: 'Reversement',
      description: 'Payout partenaire formation',
      partenaire: 'FormaPro',
      reference: 'TXN-005',
      montant: 75000,
      statut: 'completé' as const,
    },
  ];
  const [filterType, setFilterType] = useState<FilterType>('toutes');
  const [rules, setRules] = useState<GatingRule[]>(mockGatingRules);
  const [selectedRule, setSelectedRule] = useState<GatingRule | null>(null);
  const [isRuleDrawerOpen, setIsRuleDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<GatingRule | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [gatingRulesViewMode, setGatingRulesViewMode] = useState<'table' | 'cards'>('table');
  
  // États pour Plans & Quotas
  const [plans, setPlans] = useState<Plan[]>(mockPlans);
  const [activePlanSubTab, setActivePlanSubTab] = useState<'plans' | 'quotas' | 'fonctionnalites'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isPlanDrawerOpen, setIsPlanDrawerOpen] = useState(false);
  const [quotas, setQuotas] = useState<Quota[]>(mockQuotas);
  const [features, setFeatures] = useState<Feature[]>(mockFeatures);
  
  // États pour Templates
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [templateFilter, setTemplateFilter] = useState<TemplateType | 'tous'>('tous');
  const [templatesViewMode, setTemplatesViewMode] = useState<'table' | 'grid'>('table');
  
  // États pour Notifications
  const [notificationChannels, setNotificationChannels] = useState<NotificationChannel[]>(mockNotificationChannels);
  const [activeNotificationTab, setActiveNotificationTab] = useState<NotificationSubTab>('canaux');
  const [smtpConfig, setSmtpConfig] = useState({
    server: 'smtp.cpu-pme.ci',
    port: 587,
    senderEmail: 'noreply@cpu-pme.ci',
    senderName: 'CPU-PME Côte d\'Ivoire',
    encryption: 'TLS',
    replyTo: 'support@cpu-pme.ci',
  });
  
  // États pour Partenaires
  const [partenaires, setPartenaires] = useState<Partenaire[]>(mockPartenaires);
  const [partenaireFilter, setPartenaireFilter] = useState<PartenaireType | 'tous'>('tous');
  
  // États pour Modules
  const [moduleConfigs, setModuleConfigs] = useState<ModuleConfig[]>(mockModuleConfigs);
  const [advancedConfig, setAdvancedConfig] = useState({
    maintenanceMode: false,
    disableRegistrations: false,
    readOnlyMode: false,
  });
  
  type NotificationSubTab = 'canaux' | 'regles' | 'planification';

  // Filtrer les règles
  const filteredRules = useMemo(() => {
    let filtered = rules;

    // Filtre par type
    if (filterType !== 'toutes') {
      filtered = filtered.filter(r => r.type === filterType);
    }

    // Filtre par recherche
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.nom.toLowerCase().includes(query) ||
        r.id.toLowerCase().includes(query) ||
        moduleLabels[r.module].toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [rules, filterType, searchQuery]);

  // Statistiques
  const stats = useMemo(() => {
    return {
      actives: rules.filter(r => r.actif).length,
      desactivees: rules.filter(r => !r.actif).length,
      bloquantes: rules.filter(r => r.action === 'bloquer').length,
    };
  }, [rules]);

  // Compteurs par type
  const typeCounts = useMemo(() => {
    return {
      toutes: rules.length,
      plan: rules.filter(r => r.type === 'plan').length,
      kyc: rules.filter(r => r.type === 'kyc').length,
      badge: rules.filter(r => r.type === 'badge').length,
    };
  }, [rules]);

  // Handlers
  const handleAddRule = () => {
    setSelectedRule(null);
    setIsRuleDrawerOpen(true);
  };

  const handleEditRule = (rule: GatingRule) => {
    setSelectedRule(rule);
    setIsRuleDrawerOpen(true);
  };

  const handleDeleteRule = (rule: GatingRule) => {
    setRuleToDelete(rule);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteRule = () => {
    if (ruleToDelete) {
      setRules(prev => prev.filter(r => r.id !== ruleToDelete.id));
      showToast('Règle supprimée avec succès', 'success');
      setIsDeleteModalOpen(false);
      setRuleToDelete(null);
    }
  };

  const toggleRuleActive = (ruleId: string) => {
    setRules(prev =>
      prev.map(r => (r.id === ruleId ? { ...r, actif: !r.actif } : r))
    );
    const rule = rules.find(r => r.id === ruleId);
    showToast(
      rule?.actif ? 'Règle désactivée' : 'Règle activée',
      'success'
    );
  };

  const handleSaveRule = (ruleData: Omit<GatingRule, 'id'> & { id?: string }) => {
    if (selectedRule) {
      // Modifier
      setRules(prev =>
        prev.map(r => (r.id === selectedRule.id ? { ...ruleData, id: selectedRule.id } as GatingRule : r))
      );
      showToast('Règle modifiée avec succès', 'success');
    } else {
      // Créer
      const newRule: GatingRule = {
        ...ruleData,
        id: `GR-${String(rules.length + 1).padStart(3, '0')}`,
      } as GatingRule;
      setRules(prev => [...prev, newRule]);
      showToast('Règle créée avec succès', 'success');
    }
    setIsRuleDrawerOpen(false);
    setSelectedRule(null);
  };

  // Action badge colors
  const getActionBadgeColor = (action: GatingAction) => {
    switch (action) {
      case 'autoriser':
        return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'limiter':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      case 'bloquer':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  // Handlers pour Plans & Quotas
  const handleTogglePlan = (planId: string) => {
    setPlans(prev => {
      const updated = prev.map(p => {
        if (p.id === planId) {
          const newState = !p.actif;
          showToast(
            `Plan ${planLabels[p.type]} ${newState ? 'activé' : 'désactivé'}`,
            'success'
          );
          return { ...p, actif: newState };
        }
        return p;
      });
      return updated;
    });
  };

  const handleEditPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsPlanDrawerOpen(true);
  };

  const handleAddPlan = () => {
    setSelectedPlan(null);
    setIsPlanDrawerOpen(true);
  };

  const handleSavePlan = (planData: Omit<Plan, 'id'> & { id?: string }) => {
    if (selectedPlan) {
      // Modifier
      setPlans(prev =>
        prev.map(p => (p.id === selectedPlan.id ? { ...planData, id: selectedPlan.id } as Plan : p))
      );
      showToast('Plan modifié avec succès', 'success');
    } else {
      // Créer
      const newPlan: Plan = {
        ...planData,
        id: `plan-${planData.type}-${Date.now()}`,
      } as Plan;
      setPlans(prev => [...prev, newPlan]);
      showToast('Plan créé avec succès', 'success');
    }
    setIsPlanDrawerOpen(false);
    setSelectedPlan(null);
  };

  const handleToggleFeature = (featureId: string, planType: 'basic' | 'argent' | 'or' | 'institutionnel') => {
    setFeatures(prev =>
      prev.map(f => {
        if (f.id === featureId) {
          return { ...f, [planType]: !f[planType] };
        }
        return f;
      })
    );
    const feature = features.find(f => f.id === featureId);
    if (feature) {
      showToast(
        `Fonctionnalité "${featureLabels[feature.type]}" ${!feature[planType] ? 'activée' : 'désactivée'} pour le plan ${planLabels[planType]}`,
        'success'
      );
    }
  };

  const handleUpdateQuota = (quotaId: string, planType: 'basic' | 'argent' | 'or' | 'institutionnel', value: number | 'illimite') => {
    setQuotas(prev =>
      prev.map(q => {
        if (q.id === quotaId) {
          return { ...q, [planType]: value };
        }
        return q;
      })
    );
    const quota = quotas.find(q => q.id === quotaId);
    if (quota) {
      showToast(
        `Quota "${quotaLabels[quota.type]}" mis à jour pour le plan ${planLabels[planType]}`,
        'success'
      );
    }
  };

  // Handlers pour Templates
  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'tous') return templates;
    return templates.filter(t => t.type === templateFilter);
  }, [templates, templateFilter]);

  // Handlers pour Partenaires
  const filteredPartenaires = useMemo(() => {
    if (partenaireFilter === 'tous') return partenaires;
    return partenaires.filter(p => p.type === partenaireFilter);
  }, [partenaires, partenaireFilter]);

  const partenaireStats = useMemo(() => {
    return {
      propriete_intellectuelle: partenaires.filter(p => p.type === 'propriete_intellectuelle').length,
      certification: partenaires.filter(p => p.type === 'certification').length,
      finance: partenaires.filter(p => p.type === 'finance').length,
      institution: partenaires.filter(p => p.type === 'institution').length,
      technologie: partenaires.filter(p => p.type === 'technologie').length,
    };
  }, [partenaires]);

  // Handlers pour Modules
  const handleToggleModule = (moduleId: string) => {
    setModuleConfigs(prev => prev.map(m => m.id === moduleId ? { ...m, actif: !m.actif } : m));
  };

  // Handlers pour l'export des graphiques financiers
  const handleExportChart = (chartName: string, data: any) => {
    try {
      // Convertir les données en CSV
      let csvContent = '';
      
      // Si data a une structure avec période/filtre et data array
      if (data.period || data.periode || data.filtre) {
        // En-tête avec métadonnées
        const metadata = data.period || data.periode || data.filtre;
        csvContent += `Période/Filtre,${metadata}\n`;
        csvContent += '\n';
      }
      
      // Convertir le tableau de données en CSV
      if (data.data && Array.isArray(data.data)) {
        if (data.data.length > 0) {
          // En-têtes CSV
          const headers = Object.keys(data.data[0]);
          csvContent += headers.join(',') + '\n';
          
          // Lignes de données
          data.data.forEach((row: any) => {
            const values = headers.map(header => {
              const value = row[header];
              // Gérer les valeurs qui contiennent des virgules ou des guillemets
              if (value === null || value === undefined) return '';
              const stringValue = String(value);
              if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
              }
              return stringValue;
            });
            csvContent += values.join(',') + '\n';
          });
        }
      } else if (Array.isArray(data)) {
        // Si data est directement un tableau
        if (data.length > 0) {
          const headers = Object.keys(data[0]);
          csvContent += headers.join(',') + '\n';
          data.forEach((row: any) => {
            const values = headers.map(header => {
              const value = row[header];
              if (value === null || value === undefined) return '';
              const stringValue = String(value);
              if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
              }
              return stringValue;
            });
            csvContent += values.join(',') + '\n';
          });
        }
      } else {
        // Structure simple : convertir en CSV ligne par ligne
        const entries = Object.entries(data);
        csvContent += 'Clé,Valeur\n';
        entries.forEach(([key, value]) => {
          const stringValue = String(value);
          const escapedValue = stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')
            ? `"${stringValue.replace(/"/g, '""')}"`
            : stringValue;
          csvContent += `${key},${escapedValue}\n`;
        });
      }
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${chartName}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast(`Données de "${chartName}" exportées en CSV avec succès`, 'success');
    } catch (error) {
      showToast('Erreur lors de l\'export', 'error');
    }
  };

  // Données mock pour les exports
  const getRevenusReversementsData = () => ({
    periode: revenusReversementsFilter,
    data: [
      { mois: 'Jul', revenus: 2500000, reversements: 600000, net: 1900000 },
      { mois: 'Août', revenus: 2800000, reversements: 550000, net: 2250000 },
      { mois: 'Sept', revenus: 3000000, reversements: 580000, net: 2420000 },
      { mois: 'Oct', revenus: 3200000, reversements: 600000, net: 2600000 },
      { mois: 'Nov', revenus: 3400000, reversements: 620000, net: 2780000 },
      { mois: 'Déc', revenus: 3600000, reversements: 650000, net: 2950000 },
      { mois: 'Jan', revenus: 3500000, reversements: 600000, net: 2900000 },
    ],
  });

  const getTransactionsData = () => ({
    periode: transactionsFilter,
    data: [
      { date: '10 Jan', credits: 420000, debits: 90000 },
      { date: '11 Jan', credits: 360000, debits: 108000 },
      { date: '12 Jan', credits: 450000, debits: 72000 },
      { date: '13 Jan', credits: 510000, debits: 120000 },
      { date: '14 Jan', credits: 480000, debits: 96000 },
      { date: '15 Jan', credits: 570000, debits: 84000 },
      { date: '16 Jan', credits: 420000, debits: 102000 },
    ],
  });

  const getRevenusModuleData = () => ({
    periode: revenusModuleFilter,
    data: [
      { module: 'Abonnements', pourcentage: 48, montant: 1200000 },
      { module: 'Formation', pourcentage: 26, montant: 650000 },
      { module: 'Marketplace', pourcentage: 14, montant: 350000 },
      { module: 'Financement', pourcentage: 8, montant: 200000 },
      { module: 'Événements', pourcentage: 4, montant: 100000 },
    ],
  });

  const getReversementsPartenaireData = () => ({
    periode: reversementsPartenaireFilter,
    data: [
      { partenaire: 'CGECI', pourcentage: 33, montant: 450000 },
      { partenaire: 'FormaPro', pourcentage: 28, montant: 380000 },
      { partenaire: 'BPME', pourcentage: 20, montant: 280000 },
      { partenaire: 'FinanceCI', pourcentage: 11, montant: 150000 },
      { partenaire: 'Autres', pourcentage: 9, montant: 120000 },
    ],
  });

  const getMethodesPaiementData = () => ({
    periode: methodesPaiementFilter,
    data: [
      { methode: 'Virement bancaire', pourcentage: 65 },
      { methode: 'Mobile Money', pourcentage: 25 },
      { methode: 'Chèque', pourcentage: 10 },
    ],
  });

  const getFacturesData = () => ({
    filtre: facturesFilter,
    data: [
      { statut: 'Payées', montant: 7800000, nombre: 45 },
      { statut: 'Envoyées', montant: 1500000, nombre: 12 },
      { statut: 'Brouillon', montant: 2000000, nombre: 5 },
      { statut: 'En retard', montant: 1000000, nombre: 2 },
    ],
  });

  const getReconciliationsData = () => ({
    periode: reconciliationsFilter,
    taux: 83,
    data: [
      { mois: 'Août', revenus: 2500000, payouts: 1000000, ecart: 0 },
      { mois: 'Sept', revenus: 2800000, payouts: 1100000, ecart: 0 },
      { mois: 'Oct', revenus: 3000000, payouts: 1200000, ecart: 0 },
      { mois: 'Nov', revenus: 3200000, payouts: 1300000, ecart: 0 },
      { mois: 'Déc', revenus: 3400000, payouts: 1400000, ecart: 0 },
      { mois: 'Jan', revenus: 3500000, payouts: 1200000, ecart: 0 },
    ],
  });

  // Handlers pour les règles de répartition
  const handleAddRepartitionRule = () => {
    setSelectedRepartitionRule(null);
    setIsRepartitionRuleDrawerOpen(true);
  };

  const handleEditRepartitionRule = (rule: typeof repartitionRules[0]) => {
    setSelectedRepartitionRule(rule);
    setIsRepartitionRuleDrawerOpen(true);
  };

  const handleDeleteRepartitionRule = (rule: typeof repartitionRules[0]) => {
    setRepartitionRuleToDelete(rule);
    setIsDeleteRepartitionRuleModalOpen(true);
  };

  const confirmDeleteRepartitionRule = () => {
    if (repartitionRuleToDelete) {
      setRepartitionRules(prev => prev.filter(r => r.id !== repartitionRuleToDelete.id));
      showToast('Règle de répartition supprimée avec succès', 'success');
      setIsDeleteRepartitionRuleModalOpen(false);
      setRepartitionRuleToDelete(null);
    }
  };

  const handleSaveRepartitionRule = (ruleData: {
    partenaire: string;
    type: 'federation' | 'prestataire' | 'plateforme';
    module: string;
    pourcentage: number;
    montantMin: number;
    montantMax: number | null;
    statut: 'actif' | 'inactif';
    id?: string;
  }) => {
    if (selectedRepartitionRule) {
      // Modifier
      setRepartitionRules(prev =>
        prev.map(r => (r.id === selectedRepartitionRule.id ? { ...ruleData, id: selectedRepartitionRule.id, statut: ruleData.statut as 'actif' } as typeof repartitionRules[0] : r))
      );
      showToast('Règle de répartition modifiée avec succès', 'success');
    } else {
      // Ajouter
      const newRule = {
        ...ruleData,
        id: `rep-${Date.now()}`,
        statut: ruleData.statut as 'actif',
      } as typeof repartitionRules[0];
      setRepartitionRules(prev => [...prev, newRule]);
      showToast('Règle de répartition ajoutée avec succès', 'success');
    }
    setIsRepartitionRuleDrawerOpen(false);
    setSelectedRepartitionRule(null);
  };

  // Handlers pour les factures
  const handleAddFacture = () => {
    setSelectedFacture(null);
    setIsFactureDrawerOpen(true);
  };

  const handleEditFacture = (facture: typeof factures[0]) => {
    setSelectedFacture(facture);
    setIsFactureDrawerOpen(true);
  };

  const handleViewFacture = (facture: typeof factures[0]) => {
    setFactureToView(facture);
    setIsViewFactureModalOpen(true);
  };

  const handleDownloadFacture = (facture: typeof factures[0]) => {
    try {
      // Créer un nouveau document PDF
      const doc = new jsPDF();
      
      // Couleurs
      const primaryColorR = 16;
      const primaryColorG = 185;
      const primaryColorB = 129;
      const textColorR = 51;
      const textColorG = 65;
      const textColorB = 85;
      const lightGrayR = 241;
      const lightGrayG = 245;
      const lightGrayB = 249;
      
      // En-tête avec fond coloré
      doc.setFillColor(primaryColorR, primaryColorG, primaryColorB);
      doc.rect(0, 0, 210, 40, 'F');
      
      // Titre
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('FACTURE', 105, 20, { align: 'center' });
      
      // Numéro de facture
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`N° ${facture.numero}`, 105, 30, { align: 'center' });
      
      // Informations de la facture
      let yPos = 55;
      doc.setTextColor(textColorR, textColorG, textColorB);
      doc.setFontSize(10);
      
      // Section Informations
      doc.setFillColor(lightGrayR, lightGrayG, lightGrayB);
      doc.rect(10, yPos - 5, 190, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.text('INFORMATIONS DE LA FACTURE', 15, yPos);
      
      yPos += 15;
      doc.setFont('helvetica', 'normal');
      
      // Date et Échéance
      doc.text(`Date d'émission: ${facture.date}`, 15, yPos);
      doc.text(`Date d'échéance: ${facture.echeance}`, 110, yPos);
      
      yPos += 10;
      doc.text(`Partenaire: ${facture.partenaire}`, 15, yPos);
      
      yPos += 10;
      doc.text(`Statut: ${facture.statut === 'paye' ? 'Payé' : facture.statut === 'envoye' ? 'Envoyé' : 'Brouillon'}`, 15, yPos);
      
      // Section Montant
      yPos += 20;
      doc.setFillColor(lightGrayR, lightGrayG, lightGrayB);
      doc.rect(10, yPos - 5, 190, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.text('MONTANT', 15, yPos);
      
      yPos += 15;
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(primaryColorR, primaryColorG, primaryColorB);
      doc.text(`Montant total: ${facture.montant.toLocaleString('fr-FR')} FCFA`, 15, yPos);
      
      // Pied de page
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.setFont('helvetica', 'italic');
      doc.text('CPU-PME Côte d\'Ivoire - Facture générée le ' + new Date().toLocaleDateString('fr-FR'), 105, pageHeight - 10, { align: 'center' });
      
      // Sauvegarder le PDF
      doc.save(`${facture.numero}.pdf`);
      showToast(`Facture ${facture.numero} téléchargée en PDF avec succès`, 'success');
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      showToast('Erreur lors de la génération du PDF', 'error');
    }
  };

  const handleSaveFacture = (factureData: {
    numero: string;
    date: string;
    echeance: string;
    partenaire: string;
    montant: number;
    statut: 'paye' | 'envoye' | 'brouillon';
    id?: string;
  }) => {
    if (selectedFacture) {
      // Modifier
      setFactures(prev =>
        prev.map(f => (f.id === selectedFacture.id ? { ...factureData, id: selectedFacture.id } as typeof factures[0] : f))
      );
      showToast('Facture modifiée avec succès', 'success');
    } else {
      // Ajouter
      const newFacture = {
        ...factureData,
        id: `fact-${Date.now()}`,
      } as typeof factures[0];
      setFactures(prev => [...prev, newFacture]);
      showToast('Facture créée avec succès', 'success');
    }
    setIsFactureDrawerOpen(false);
    setSelectedFacture(null);
  };

  // Handlers pour les payouts
  const handleAddPayout = () => {
    setSelectedPayout(null);
    setIsPayoutDrawerOpen(true);
  };

  const handleEditPayout = (payout: typeof payouts[0]) => {
    setSelectedPayout(payout);
    setIsPayoutDrawerOpen(true);
  };

  const handleViewPayout = (payout: typeof payouts[0]) => {
    setPayoutToView(payout);
    setIsViewPayoutModalOpen(true);
  };

  const handleSavePayout = (payoutData: {
    date: string;
    reference: string;
    partenaire: string;
    periode: string;
    methode: 'Virement' | 'Mobile Money';
    montant: number;
    statut: 'complete' | 'en_cours' | 'en_attente';
    id?: string;
  }) => {
    if (selectedPayout) {
      // Modifier
      setPayouts(prev =>
        prev.map(p => (p.id === selectedPayout.id ? { ...payoutData, id: selectedPayout.id } as typeof payouts[0] : p))
      );
      showToast('Payout modifié avec succès', 'success');
    } else {
      // Ajouter
      const newPayout = {
        ...payoutData,
        id: `payout-${Date.now()}`,
      } as typeof payouts[0];
      setPayouts(prev => [...prev, newPayout]);
      showToast('Payout créé avec succès', 'success');
    }
    setIsPayoutDrawerOpen(false);
    setSelectedPayout(null);
  };

  return (
    <div className="space-y-6" role="main" aria-label="Page Gating & Paramètres">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            Console de Gating & Paramètres
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Règles business, quotas, templates et partenaires
          </p>
        </div>
      </header>

      {/* Onglets principaux */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        {/* Menu mobile */}
        <div className="sm:hidden">
          <select
            value={activeMainTab}
            onChange={(e) => setActiveMainTab(e.target.value as MainTabType)}
            className="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 mb-2"
          >
            {mainTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              );
            })}
          </select>
        </div>
        
        {/* Menu desktop */}
        <nav className="hidden sm:flex gap-4 sm:gap-6 lg:gap-8 flex-wrap">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveMainTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenu selon l'onglet actif */}
        {activeMainTab === 'gating_rules' && (
          <div className="space-y-6">
            {/* Section Règles de Gating */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <div className="p-3 sm:p-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Règles de Gating
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Configurez les règles d'accès par plan, KYC et badges
                    </p>
                  </div>
                  <Button
                    onClick={handleAddRule}
                    variant="primary"
                    className="gap-2 text-xs sm:text-sm"
                    size="sm"
                  >
                    <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Nouvelle règle</span>
                    <span className="sm:hidden">Nouveau</span>
                  </Button>
                </div>
              </div>

              {/* Filtres par type */}
              <div className="px-3 sm:px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex gap-2 flex-wrap">
                  {(['toutes', 'plan', 'kyc', 'badge'] as FilterType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        filterType === type
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {type === 'toutes'
                        ? `Toutes (${typeCounts.toutes})`
                        : `Par ${typeLabels[type]} (${typeCounts[type]})`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recherche et Toggle Vue */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      placeholder="Rechercher par ID, nom, module..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-center gap-2 p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                    <button
                      onClick={() => setGatingRulesViewMode('table')}
                      className={`p-2 rounded transition-colors ${
                        gatingRulesViewMode === 'table'
                          ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                      title="Vue tableau"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setGatingRulesViewMode('cards')}
                      className={`p-2 rounded transition-colors ${
                        gatingRulesViewMode === 'cards'
                          ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                      title="Vue cartes"
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Tableau */}
              {gatingRulesViewMode === 'table' && (
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <table className="w-full min-w-[800px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Règle
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Module
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Condition
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Priorité
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Actif
                      </th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-3 sm:px-6 py-8 sm:py-12 text-center text-slate-500 dark:text-slate-400">
                          Aucune règle trouvée
                        </td>
                      </tr>
                    ) : (
                      filteredRules.map((rule) => (
                        <tr
                          key={rule.id}
                          className="hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all duration-150 cursor-pointer"
                        >
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {rule.nom}
                            </div>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <Badge variant="outline" className="text-xs">
                              {typeLabels[rule.type]}
                            </Badge>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {moduleLabels[rule.module]}
                            </span>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4">
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {rule.condition}
                              {rule.valeur && ` (${rule.valeur})`}
                            </span>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <Badge
                              variant="outline"
                              className={`text-xs border ${getActionBadgeColor(rule.action)}`}
                            >
                              {actionLabels[rule.action]}
                            </Badge>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {rule.priorite}
                            </span>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <button
                              onClick={() => toggleRuleActive(rule.id)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                                rule.actif
                                  ? 'bg-emerald-600 dark:bg-emerald-500'
                                  : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  rule.actif ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditRule(rule)}
                                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                title="Modifier"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteRule(rule)}
                                className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              )}

              {/* Vue Cartes */}
              {gatingRulesViewMode === 'cards' && (
                <div className="p-6">
                  {filteredRules.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                      Aucune règle trouvée
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredRules.map((rule) => {
                        const typeColor = rule.type === 'plan' ? 'bg-blue-500' : rule.type === 'kyc' ? 'bg-purple-500' : 'bg-orange-500';
                        return (
                          <div
                            key={rule.id}
                            className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden"
                          >
                            {/* Header coloré */}
                            <div className={`h-1.5 ${typeColor}`} />
                            
                            <div className="p-5">
                              {/* Header avec nom et badge */}
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                                    {rule.nom}
                                  </h3>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                    {rule.id}
                                  </p>
                                </div>
                                <Badge variant="outline" className="text-xs ml-2">
                                  {typeLabels[rule.type]}
                                </Badge>
                              </div>

                              {/* Détails */}
                              <div className="space-y-2 mb-4">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-slate-600 dark:text-slate-400">Module:</span>
                                  <span className="font-medium text-slate-900 dark:text-slate-100">
                                    {moduleLabels[rule.module]}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-slate-600 dark:text-slate-400">Condition:</span>
                                  <span className="font-medium text-slate-900 dark:text-slate-100 text-right max-w-[60%] truncate">
                                    {rule.condition}
                                    {rule.valeur && ` (${rule.valeur})`}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-slate-600 dark:text-slate-400">Priorité:</span>
                                  <span className="font-medium text-slate-900 dark:text-slate-100">
                                    {rule.priorite}
                                  </span>
                                </div>
                              </div>

                              {/* Badge Action */}
                              <div className="mb-4">
                                <Badge
                                  variant="outline"
                                  className={`text-xs border ${getActionBadgeColor(rule.action)}`}
                                >
                                  {actionLabels[rule.action]}
                                </Badge>
                              </div>

                              {/* Footer avec toggle et actions */}
                              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                                <button
                                  onClick={() => toggleRuleActive(rule.id)}
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${
                                    rule.actif
                                      ? 'bg-emerald-600 dark:bg-emerald-500'
                                      : 'bg-slate-200 dark:bg-slate-700'
                                  }`}
                                  title={rule.actif ? 'Désactiver' : 'Activer'}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                      rule.actif ? 'translate-x-5' : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEditRule(rule)}
                                    className="p-1.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                    title="Modifier"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteRule(rule)}
                                    className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                    title="Supprimer"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cartes de résumé */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Règles actives
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {stats.actives}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Règles désactivées
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {stats.desactivees}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800">
                    <XCircle className="h-6 w-6 text-slate-400 dark:text-slate-500" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Règles bloquantes
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {stats.bloquantes}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900/30">
                    <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Onglet Plans & Quotas */}
      {activeMainTab === 'plans_quotas' && (
        <PlansQuotasTab
          plans={plans}
          quotas={quotas}
          features={features}
          activeSubTab={activePlanSubTab}
          onSubTabChange={setActivePlanSubTab}
          onTogglePlan={handleTogglePlan}
          onEditPlan={handleEditPlan}
          onAddPlan={handleAddPlan}
          onToggleFeature={handleToggleFeature}
          onUpdateQuota={handleUpdateQuota}
        />
      )}

      {/* Onglet Templates */}
      {activeMainTab === 'templates' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                    Templates
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Gérez les modèles d'emails, SMS et notifications
                  </p>
                </div>
                <Button variant="primary" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Nouveau template
                </Button>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                  <div className="flex items-center gap-3">
                    <MailIcon className="h-6 w-6 text-blue-400" />
                    <div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {templates.filter(t => t.type === 'email').length}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Templates Email</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-6 w-6 text-green-400" />
                    <div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {templates.filter(t => t.type === 'sms').length}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Templates SMS</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                  <div className="flex items-center gap-3">
                    <Bell className="h-6 w-6 text-orange-400" />
                    <div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {templates.filter(t => t.type === 'notification').length}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Templates Notification</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters et Toggle Vue */}
            <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setTemplateFilter('tous')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      templateFilter === 'tous'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    Tous ({templates.length})
                  </button>
                  <button
                    onClick={() => setTemplateFilter('email')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      templateFilter === 'email'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    Emails ({templates.filter(t => t.type === 'email').length})
                  </button>
                  <button
                    onClick={() => setTemplateFilter('sms')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      templateFilter === 'sms'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    SMS ({templates.filter(t => t.type === 'sms').length})
                  </button>
                  <button
                    onClick={() => setTemplateFilter('notification')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      templateFilter === 'notification'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    Notifications ({templates.filter(t => t.type === 'notification').length})
                  </button>
                </div>
                <div className="flex items-center gap-2 p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                  <button
                    onClick={() => setTemplatesViewMode('table')}
                    className={`p-2 rounded transition-colors ${
                      templatesViewMode === 'table'
                        ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                    title="Vue tableau"
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setTemplatesViewMode('grid')}
                    className={`p-2 rounded transition-colors ${
                      templatesViewMode === 'grid'
                        ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                    title="Vue grille"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Templates Table */}
            {templatesViewMode === 'table' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Nom</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Variables</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Modifié</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {filteredTemplates.map((template) => (
                    <tr key={template.id} className="hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all duration-150 cursor-pointer">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {template.nom}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            template.type === 'email'
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200'
                              : template.type === 'sms'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200'
                              : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200'
                          }`}
                        >
                          {templateTypeLabels[template.type]}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {templateCategoryLabels[template.categorie]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {template.variables.slice(0, 3).map((varName, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {varName}
                            </Badge>
                          ))}
                          {template.variables.length > 3 && (
                            <span className="text-xs text-slate-500">+{template.variables.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-600 dark:text-slate-400">{template.modifieLe}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-blue-600">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600">
                            <Copy className="h-4 w-4" />
                          </button>
                          <button className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}

            {/* Templates Grid */}
            {templatesViewMode === 'grid' && (
              <div className="p-6">
                {filteredTemplates.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    Aucun template trouvé
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTemplates.map((template) => {
                      const typeColor = template.type === 'email' ? 'bg-blue-500' : template.type === 'sms' ? 'bg-green-500' : 'bg-orange-500';
                      const typeIconColor = template.type === 'email' ? 'text-blue-600 dark:text-blue-400' : template.type === 'sms' ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400';
                      return (
                        <div
                          key={template.id}
                          className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden"
                        >
                          {/* Header coloré */}
                          <div className={`h-1.5 ${typeColor}`} />
                          
                          <div className="p-5">
                            {/* Header avec nom et badge */}
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  {template.type === 'email' && <MailIcon className={`h-5 w-5 ${typeIconColor}`} />}
                                  {template.type === 'sms' && <MessageSquare className={`h-5 w-5 ${typeIconColor}`} />}
                                  {template.type === 'notification' && <Bell className={`h-5 w-5 ${typeIconColor}`} />}
                                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {template.nom}
                                  </h3>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                  {template.id}
                                </p>
                              </div>
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  template.type === 'email'
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200'
                                    : template.type === 'sms'
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200'
                                    : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200'
                                }`}
                              >
                                {templateTypeLabels[template.type]}
                              </Badge>
                            </div>

                            {/* Catégorie */}
                            <div className="mb-3">
                              <span className="text-xs text-slate-500 dark:text-slate-400">Catégorie:</span>
                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 ml-1">
                                {templateCategoryLabels[template.categorie]}
                              </span>
                            </div>

                            {/* Variables */}
                            <div className="mb-4">
                              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                                Variables ({template.variables.length}):
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {template.variables.slice(0, 4).map((varName, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                    {varName}
                                  </Badge>
                                ))}
                                {template.variables.length > 4 && (
                                  <span className="text-xs text-slate-500">+{template.variables.length - 4}</span>
                                )}
                              </div>
                            </div>

                            {/* Date de modification */}
                            <div className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                              Modifié: {template.modifieLe}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                              <button className="flex-1 p-2 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors" title="Voir">
                                <Eye className="h-4 w-4 mx-auto" />
                              </button>
                              <button className="flex-1 p-2 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" title="Copier">
                                <Copy className="h-4 w-4 mx-auto" />
                              </button>
                              <button className="flex-1 p-2 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" title="Modifier">
                                <Edit2 className="h-4 w-4 mx-auto" />
                              </button>
                              <button className="flex-1 p-2 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors" title="Supprimer">
                                <Trash2 className="h-4 w-4 mx-auto" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Onglet Notifications */}
      {activeMainTab === 'notifications' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                  Configuration des Notifications
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Gérez les canaux et règles d'envoi des alertes
                </p>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex gap-2">
                {(['canaux', 'regles', 'planification'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveNotificationTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeNotificationTab === tab
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {tab === 'canaux' ? 'Canaux' : tab === 'regles' ? 'Règles d\'envoi' : 'Planification'}
                  </button>
                ))}
              </div>
            </div>

            {activeNotificationTab === 'canaux' && (
              <div className="p-6">
                {/* Channel Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {notificationChannels.map((channel) => (
                    <div key={channel.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            channel.type === 'email'
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 border-blue-200'
                              : channel.type === 'sms'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 border-green-200'
                              : channel.type === 'push'
                              ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 border-orange-200'
                              : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {channel.type}
                        </Badge>
                        <button
                          onClick={() => setNotificationChannels(prev => prev.map(c => c.id === channel.id ? { ...c, actif: !c.actif } : c))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            channel.actif
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              channel.actif ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">{channel.nom}</h3>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-4">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        <span>Actif</span>
                      </div>
                      <Button variant="outline" className="w-full gap-2">
                        <Settings className="h-4 w-4" />
                        Configurer
                      </Button>
                    </div>
                  ))}
                </div>

                {/* SMTP Configuration */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Configuration SMTP
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Paramètres du serveur d'envoi d'emails
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Serveur SMTP
                      </label>
                      <input
                        type="text"
                        value={smtpConfig.server}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, server: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Email expéditeur
                      </label>
                      <input
                        type="email"
                        value={smtpConfig.senderEmail}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, senderEmail: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Port
                      </label>
                      <input
                        type="number"
                        value={smtpConfig.port}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, port: Number(e.target.value) })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Nom expéditeur
                      </label>
                      <input
                        type="text"
                        value={smtpConfig.senderName}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, senderName: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Encryption
                      </label>
                      <select
                        value={smtpConfig.encryption}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, encryption: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        <option value="TLS">TLS</option>
                        <option value="SSL">SSL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Reply-to
                      </label>
                      <input
                        type="email"
                        value={smtpConfig.replyTo}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, replyTo: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <Button variant="outline">Tester la connexion</Button>
                    <Button variant="primary">Sauvegarder</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Onglet Partenaires */}
      {activeMainTab === 'partenaires' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                    Partenaires
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Gérez les partenaires PI, certifications et financement
                  </p>
                </div>
                <Button variant="primary" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Nouveau partenaire
                </Button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {(['propriete_intellectuelle', 'certification', 'finance', 'institution', 'technologie'] as PartenaireType[]).map((type) => (
                  <div key={type} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                    <div className="flex items-center gap-3">
                      {type === 'propriete_intellectuelle' && <Shield className="h-6 w-6 text-slate-400" />}
                      {type === 'certification' && <Award className="h-6 w-6 text-slate-400" />}
                      {type === 'finance' && <Wallet className="h-6 w-6 text-slate-400" />}
                      {type === 'institution' && <Building2 className="h-6 w-6 text-slate-400" />}
                      {type === 'technologie' && <Globe className="h-6 w-6 text-slate-400" />}
                      <div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {partenaireStats[type]}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {partenaireTypeLabels[type].split(' ')[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setPartenaireFilter('tous')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    partenaireFilter === 'tous'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  Tous ({partenaires.length})
                </button>
                {(['propriete_intellectuelle', 'certification', 'finance', 'institution', 'technologie'] as PartenaireType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPartenaireFilter(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      partenaireFilter === type
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {partenaireTypeLabels[type]} ({partenaireStats[type]})
                  </button>
                ))}
              </div>
            </div>

            {/* Partenaires Grid */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPartenaires.map((partenaire) => (
                  <div key={partenaire.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                          {partenaire.type === 'propriete_intellectuelle' && <Shield className="h-5 w-5 text-slate-400" />}
                          {partenaire.type === 'certification' && <Award className="h-5 w-5 text-slate-400" />}
                          {partenaire.type === 'finance' && <Wallet className="h-5 w-5 text-slate-400" />}
                          {partenaire.type === 'institution' && <Building2 className="h-5 w-5 text-slate-400" />}
                          {partenaire.type === 'technologie' && <Globe className="h-5 w-5 text-slate-400" />}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-slate-100">{partenaire.nom}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{partenaireTypeLabels[partenaire.type]}</p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          partenaire.statut === 'actif'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 border-emerald-200'
                            : partenaire.statut === 'en_attente'
                            ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 border-orange-200'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 border-slate-200'
                        }`}
                      >
                        {partenaire.statut === 'actif' ? 'Actif' : partenaire.statut === 'en_attente' ? 'En attente' : 'Inactif'}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{partenaire.nomComplet}</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {partenaire.tags.map((tag, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-4">
                      {partenaire.siteWeb && (
                        <a href={partenaire.siteWeb} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-emerald-600">
                          <Globe className="h-4 w-4" />
                          Site
                        </a>
                      )}
                      {partenaire.email && (
                        <a href={`mailto:${partenaire.email}`} className="flex items-center gap-1 hover:text-emerald-600">
                          <MailIcon className="h-4 w-4" />
                          Email
                        </a>
                      )}
                    </div>
                    {partenaire.dateFinContrat && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                        Contrat jusqu'au {partenaire.dateFinContrat}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Edit2 className="h-4 w-4" />
                        Modifier
                      </Button>
                      <button className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onglet Modules */}
      {activeMainTab === 'modules' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                  Paramètres Modules
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Configuration par module métier
                </p>
              </div>
            </div>

            {/* Module Cards */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {moduleConfigs.map((module) => (
                  <div key={module.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
                    <div className="flex items-center justify-between mb-3">
                      {module.nom === 'Marketplace' && <ShoppingCart className="h-6 w-6 text-slate-400" />}
                      {module.nom === 'Appels d\'offres' && <FileText className="h-6 w-6 text-slate-400" />}
                      {module.nom === 'Financement' && <Wallet className="h-6 w-6 text-slate-400" />}
                      {module.nom === 'Formation' && <GraduationCap className="h-6 w-6 text-slate-400" />}
                      {module.nom === 'Événements' && <Calendar className="h-6 w-6 text-slate-400" />}
                      {module.nom === 'Incubateur' && <Rocket className="h-6 w-6 text-slate-400" />}
                      <button
                        onClick={() => handleToggleModule(module.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          module.actif
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            module.actif ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">{module.nom}</h3>
                  </div>
                ))}
              </div>
            </div>

            {/* Module List */}
            <div className="p-6">
              <div className="space-y-2">
                {moduleConfigs.map((module) => (
                  <div key={module.id} className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
                    <div className="flex items-center gap-3">
                      {module.nom === 'Marketplace' && <ShoppingCart className="h-5 w-5 text-emerald-500" />}
                      {module.nom === 'Appels d\'offres' && <FileText className="h-5 w-5 text-emerald-500" />}
                      {module.nom === 'Financement' && <Wallet className="h-5 w-5 text-emerald-500" />}
                      {module.nom === 'Formation' && <GraduationCap className="h-5 w-5 text-emerald-500" />}
                      {module.nom === 'Événements' && <Calendar className="h-5 w-5 text-emerald-500" />}
                      {module.nom === 'Incubateur' && <Rocket className="h-5 w-5 text-emerald-500" />}
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-100">{module.nom}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{module.nombreParametres} paramètres</p>
                      </div>
                    </div>
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>

            {/* Advanced Config */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-amber-50 dark:bg-amber-900/10">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                  Configuration avancée
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Paramètres système nécessitant une attention particulière
                </p>
              </div>
              <div className="space-y-4">
                {(['maintenanceMode', 'disableRegistrations', 'readOnlyMode'] as const).map((key) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {key === 'maintenanceMode' ? 'Mode maintenance global' : key === 'disableRegistrations' ? 'Désactiver inscriptions' : 'Mode lecture seule'}
                      </p>
                    </div>
                    <button
                      onClick={() => setAdvancedConfig(prev => ({ ...prev, [key]: !prev[key] }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        advancedConfig[key]
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          advancedConfig[key] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onglet Finances */}
      {activeMainTab === 'finances' && (
        <div className="space-y-6">
          {/* Cartes de résumé */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Revenus Total */}
            <div className="group relative rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 hover:shadow-lg hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Revenus Total</span>
                <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/50 transition-colors">
                  <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">675 000</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">FCFA</p>
              <div className="flex items-center gap-1 mt-2">
                <ArrowUp className="h-3 w-3 text-emerald-500" />
                <span className="text-xs text-emerald-500 font-medium">↑ 12.5% (30 jours)</span>
              </div>
              {/* Mini graphique de tendance */}
              <div className="mt-3 h-8 flex items-end gap-0.5">
                {[3, 5, 4, 7, 6, 8, 10].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-emerald-500 dark:bg-emerald-400 rounded-t"
                    style={{ height: `${(h / 10) * 100}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Reversements */}
            <div className="group relative rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 hover:shadow-lg hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Reversements</span>
                <div className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                  <ArrowDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">250 000</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">FCFA</p>
              <div className="flex items-center gap-1 mt-2">
                <ArrowDown className="h-3 w-3 text-red-500" />
                <span className="text-xs text-red-500 font-medium">↓ 5.2% (30 jours)</span>
              </div>
              {/* Mini graphique de tendance */}
              <div className="mt-3 h-8 flex items-end gap-0.5">
                {[4, 3, 5, 4, 3, 4, 2].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-red-500 dark:bg-red-400 rounded-t"
                    style={{ height: `${(h / 10) * 100}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Revenu Net */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Revenu Net</span>
                <ArrowUp className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">425 000</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">FCFA</p>
              <div className="flex items-center gap-1 mt-2">
                <ArrowUp className="h-3 w-3 text-emerald-500" />
                <span className="text-xs text-emerald-500">↑ 8.1% (30 jours)</span>
              </div>
            </div>

            {/* En Attente */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">En Attente</span>
                <Clock className="h-4 w-4 text-yellow-500" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">75 000</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">FCFA</p>
            </div>

            {/* Factures */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Factures</span>
                <FileTextIcon className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">120</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">factures ce mois</p>
            </div>

            {/* Réconciliations */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Réconciliations</span>
                <RefreshCw className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">98%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">taux de réconciliation</p>
            </div>
          </div>

          {/* Sous-onglets */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
              {/* Menu mobile */}
              <div className="sm:hidden p-3">
                <select
                  value={activeFinanceSubTab}
                  onChange={(e) => setActiveFinanceSubTab(e.target.value as typeof activeFinanceSubTab)}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {[
                    { id: 'dashboard' as const, label: 'Dashboard' },
                    { id: 'ledger' as const, label: 'Ledger' },
                    { id: 'repartition' as const, label: 'Répartition' },
                    { id: 'factures' as const, label: 'Factures' },
                    { id: 'payouts' as const, label: 'Payouts' },
                    { id: 'reconciliation' as const, label: 'Réconciliation' },
                    { id: 'audit' as const, label: 'Audit' },
                  ].map((tab) => (
                    <option key={tab.id} value={tab.id}>
                      {tab.label}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Menu desktop */}
              <nav className="hidden sm:flex gap-1 sm:gap-2 flex-wrap px-2 sm:px-4">
                {([
                  { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
                  { id: 'ledger' as const, label: 'Ledger', icon: BookOpen },
                  { id: 'repartition' as const, label: 'Répartition', icon: Share2 },
                  { id: 'factures' as const, label: 'Factures', icon: Receipt },
                  { id: 'payouts' as const, label: 'Payouts', icon: CreditCard },
                  { id: 'reconciliation' as const, label: 'Réconciliation', icon: RefreshCw },
                  { id: 'audit' as const, label: 'Audit', icon: CheckSquare },
                ] as const).map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeFinanceSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveFinanceSubTab(tab.id)}
                      className={`relative flex items-center gap-2 py-3 px-3 sm:px-4 rounded-t-lg whitespace-nowrap transition-all duration-200 ${
                        isActive
                          ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <Icon className={`h-4 w-4 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                      <span className={`text-sm font-medium ${isActive ? 'font-semibold' : ''}`}>
                        {tab.label}
                      </span>
                      {/* Indicateur actif - ligne en bas */}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-emerald-600 dark:from-emerald-400 dark:to-emerald-500 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Contenu du sous-onglet Dashboard */}
            {activeFinanceSubTab === 'dashboard' && (
              <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
                {/* Header */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard Financier</h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Vue d'ensemble des revenus et reversements</p>
                </div>

                {/* Graphiques côte à côte */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {/* Graphique Évolution Revenus & Reversements */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-500" />
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">Évolution Revenus & Reversements</h3>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Tendance sur les 7 derniers mois</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <select className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                          <option>7 derniers mois</option>
                          <option>12 derniers mois</option>
                          <option>Annuel</option>
                        </select>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Exporter</span>
                        </Button>
                      </div>
                    </div>
                    {/* Graphique combiné */}
                    <div 
                      className="relative h-64"
                      onMouseLeave={() => setRevenusReversementsTooltip(prev => ({ ...prev, visible: false }))}
                    >
                      {/* Axes */}
                      <div className="absolute inset-0 border-b border-l border-slate-200 dark:border-slate-700">
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          <span>3.6M</span>
                          <span>2.7M</span>
                          <span>1.8M</span>
                          <span>900K</span>
                          <span className="pb-1">0</span>
                        </div>
                        {/* Chart area */}
                        <div className="absolute left-12 right-4 top-4 bottom-8">
                          <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                            {/* Zone verte (area chart) pour Revenus */}
                            <path
                              d="M 0,80 L 16.67,70 L 33.33,50 L 50,40 L 66.67,30 L 83.33,25 L 100,35 L 100,100 L 0,100 Z"
                              fill="rgba(16, 185, 129, 0.2)"
                            />
                            {/* Ligne verte pour Revenus */}
                            <path
                              d="M 0,80 L 16.67,70 L 33.33,50 L 50,40 L 66.67,30 L 83.33,25 L 100,35"
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="2"
                            />
                            {/* Barres bleues pour Reversements */}
                            {getRevenusReversementsData().data.map((item, idx) => {
                              const maxValue = 3600000;
                              const reversementsPercent = (item.reversements / maxValue) * 100;
                              const totalItems = getRevenusReversementsData().data.length;
                              const xPos = (idx / (totalItems - 1)) * 100;
                              
                              return (
                                <rect
                                  key={idx}
                                  x={`${Math.max(0, xPos - 3.5)}%`}
                                  y={`${100 - reversementsPercent}%`}
                                  width="7%"
                                  height={`${reversementsPercent}%`}
                                  fill="#3b82f6"
                                  className="pointer-events-none"
                                />
                              );
                            })}
                            {/* Ligne violette pour Net avec marqueurs */}
                            <path
                              d="M 0,75 L 16.67,65 L 33.33,45 L 50,35 L 66.67,25 L 83.33,20 L 100,30"
                              fill="none"
                              stroke="#8b5cf6"
                              strokeWidth="2"
                            />
                            {/* Zones de détection pour tooltips */}
                            {getRevenusReversementsData().data.map((item, idx) => {
                              const xPositions = [0, 16.67, 33.33, 50, 66.67, 83.33, 100];
                              const xPos = xPositions[idx] || 0;
                              const months = ['Jul', 'Août', 'Sept', 'Oct', 'Nov', 'Déc', 'Jan'];
                              
                              return (
                                <g key={idx}>
                                  <rect
                                    x={`${xPos - 7}%`}
                                    y="0%"
                                    width="14%"
                                    height="100%"
                                    fill="transparent"
                                    className="cursor-pointer"
                                    onMouseEnter={(e) => {
                                      const rect = e.currentTarget.closest('svg')?.getBoundingClientRect();
                                      if (rect) {
                                        setRevenusReversementsTooltip({
                                          visible: true,
                                          x: rect.left + (xPos / 100) * rect.width,
                                          y: rect.top + rect.height / 2,
                                          data: item,
                                        });
                                      }
                                    }}
                                    onMouseMove={(e) => {
                                      setRevenusReversementsTooltip(prev => ({
                                        ...prev,
                                        x: e.clientX,
                                        y: e.clientY,
                                      }));
                                    }}
                                  />
                                </g>
                              );
                            })}
                            {/* Marqueurs circulaires */}
                            {[0, 16.67, 33.33, 50, 66.67, 83.33, 100].map((x, idx) => (
                              <circle
                                key={idx}
                                cx={`${x}%`}
                                cy={`${[75, 65, 45, 35, 25, 20, 30][idx]}%`}
                                r="1.5"
                                fill="#8b5cf6"
                                className="pointer-events-none"
                              />
                            ))}
                          </svg>
                        </div>
                        {/* X-axis labels */}
                        <div className="absolute left-12 right-4 bottom-0 flex justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          {getRevenusReversementsData().data.map((item, idx) => {
                            const months = ['Jul', 'Août', 'Sept', 'Oct', 'Nov', 'Déc', 'Jan'];
                            return (
                              <span 
                                key={idx} 
                                className="absolute" 
                                style={{ left: `${(idx / 6) * 100}%`, transform: 'translateX(-50%)' }}
                              >
                                {item.mois}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Tooltip */}
                      {revenusReversementsTooltip.visible && revenusReversementsTooltip.data && (
                        <div
                          className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                          style={{
                            left: `${revenusReversementsTooltip.x + 10}px`,
                            top: `${revenusReversementsTooltip.y - 100}px`,
                            transform: 'translateY(-100%)',
                          }}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                            {revenusReversementsTooltip.data.mois}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded-full bg-emerald-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Revenus: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {revenusReversementsTooltip.data.revenus.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded-full bg-blue-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Reversements: <span className="font-semibold text-blue-600 dark:text-blue-400">
                                  {revenusReversementsTooltip.data.reversements.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded-full bg-purple-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Net: <span className="font-semibold text-purple-600 dark:text-purple-400">
                                  {revenusReversementsTooltip.data.net.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Légende */}
                    <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                        <span className="text-xs text-slate-600 dark:text-slate-400">Revenus</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                        <span className="text-xs text-slate-600 dark:text-slate-400">Reversements</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                        <span className="text-xs text-slate-600 dark:text-slate-400">Net</span>
                      </div>
                    </div>
                  </div>

                  {/* Graphique Transactions Journalières */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">Transactions Journalières</h3>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Crédits vs Débits (7 derniers jours)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() => setIsTransactionsFilterOpen(true)}
                        >
                          <Filter className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Filtrer</span>
                        </Button>
                        <select
                          value={transactionsFilter}
                          onChange={(e) => setTransactionsFilter(e.target.value)}
                          className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option>7 derniers jours</option>
                          <option>30 derniers jours</option>
                          <option>90 derniers jours</option>
                        </select>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() => handleExportChart('Transactions Journalières', getTransactionsData())}
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Exporter</span>
                        </Button>
                      </div>
                    </div>
                    {/* Graphique en barres groupées */}
                    <div 
                      className="relative h-64"
                      onMouseLeave={() => setTransactionsTooltip(prev => ({ ...prev, visible: false }))}
                    >
                      <div className="absolute inset-0 border-b border-l border-slate-200 dark:border-slate-700">
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          <span>600K</span>
                          <span>450K</span>
                          <span>300K</span>
                          <span>150K</span>
                          <span className="pb-1">0</span>
                        </div>
                        {/* Chart area */}
                        <div className="absolute left-12 right-4 top-4 bottom-8">
                          <svg 
                            viewBox="0 0 100 100" 
                            className="w-full h-full" 
                            preserveAspectRatio="none"
                          >
                            {/* Barres groupées - Crédits (vert) et Débits (rouge) */}
                            {getTransactionsData().data.map((item, idx) => {
                              const maxValue = 600000; // 600K max
                              const creditsPercent = (item.credits / maxValue) * 100;
                              const debitsPercent = (item.debits / maxValue) * 100;
                              const totalItems = getTransactionsData().data.length;
                              const barWidth = (100 / totalItems) * 0.35; // 35% de l'espace pour chaque groupe de barres
                              const gap = (100 / totalItems) * 0.05; // 5% d'espace entre les groupes
                              const groupWidth = barWidth * 2 + gap; // Largeur totale du groupe
                              const xPos = (idx / totalItems) * 100 + (100 / totalItems / 2) - (groupWidth / 2);
                              
                              return (
                                <g 
                                  key={idx}
                                  onMouseEnter={(e) => {
                                    const rect = e.currentTarget.closest('svg')?.getBoundingClientRect();
                                    if (rect) {
                                      setTransactionsTooltip({
                                        visible: true,
                                        x: rect.left + ((idx + 0.5) / totalItems) * rect.width,
                                        y: rect.top + rect.height / 2,
                                        data: item,
                                      });
                                    }
                                  }}
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.closest('svg')?.getBoundingClientRect();
                                    if (rect) {
                                      setTransactionsTooltip(prev => ({
                                        ...prev,
                                        x: e.clientX,
                                        y: e.clientY,
                                      }));
                                    }
                                  }}
                                  onMouseLeave={() => {
                                    setTransactionsTooltip(prev => ({ ...prev, visible: false }));
                                  }}
                                >
                                  {/* Zone invisible pour détecter le survol sur tout le groupe */}
                                  <rect
                                    x={`${xPos}%`}
                                    y="0%"
                                    width={`${groupWidth}%`}
                                    height="100%"
                                    fill="transparent"
                                    className="cursor-pointer"
                                  />
                                  {/* Barre Crédits (vert) */}
                                  <rect
                                    x={`${xPos}%`}
                                    y={`${100 - creditsPercent}%`}
                                    width={`${barWidth}%`}
                                    height={`${creditsPercent}%`}
                                    fill="#10b981"
                                    className="pointer-events-none"
                                  />
                                  {/* Barre Débits (rouge) */}
                                  <rect
                                    x={`${xPos + barWidth + gap}%`}
                                    y={`${100 - debitsPercent}%`}
                                    width={`${barWidth}%`}
                                    height={`${debitsPercent}%`}
                                    fill="#ef4444"
                                    className="pointer-events-none"
                                  />
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                        {/* X-axis labels */}
                        <div className="absolute left-12 right-4 bottom-0 flex justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          {getTransactionsData().data.map((item, idx) => {
                            const totalItems = getTransactionsData().data.length;
                            return (
                              <span 
                                key={idx} 
                                className="absolute" 
                                style={{ left: `${((idx + 0.5) / totalItems) * 100}%`, transform: 'translateX(-50%)' }}
                              >
                                {item.date}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Tooltip */}
                      {transactionsTooltip.visible && transactionsTooltip.data && (
                        <div
                          className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                          style={{
                            left: `${transactionsTooltip.x + 10}px`,
                            top: `${transactionsTooltip.y - 100}px`,
                            transform: 'translateY(-100%)',
                          }}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                            {transactionsTooltip.data.date}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded bg-emerald-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Crédits: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {transactionsTooltip.data.credits.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded bg-red-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Débits: <span className="font-semibold text-red-600 dark:text-red-400">
                                  {transactionsTooltip.data.debits.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Légende */}
                    <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded bg-emerald-500"></div>
                        <span className="text-xs text-slate-600 dark:text-slate-400">Crédits</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded bg-red-500"></div>
                        <span className="text-xs text-slate-600 dark:text-slate-400">Débits</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Graphiques en camembert - 3 sur la même ligne */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Revenus par Module */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Revenus par Module</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Répartition des sources de revenus</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setIsRevenusModuleFilterOpen(true)}
                          >
                            <Filter className="h-3.5 w-3.5" />
                            Filtrer
                          </Button>
                          <select
                            value={revenusModuleFilter}
                            onChange={(e) => setRevenusModuleFilter(e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            <option>Annuel</option>
                            <option>6 derniers mois</option>
                            <option>12 derniers mois</option>
                          </select>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => handleExportChart('Revenus par Module', getRevenusModuleData())}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Exporter
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-6">
                      {/* Donut chart */}
                      <div 
                        className="relative w-48 h-48"
                        onMouseLeave={() => setRevenusModuleTooltip(prev => ({ ...prev, visible: false }))}
                      >
                        <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                          <circle cx="50" cy="50" r="35" fill="none" stroke="#e5e7eb" strokeWidth="30" />
                          {getRevenusModuleData().data.map((item, idx, arr) => {
                            const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899'];
                            const circumference = 2 * Math.PI * 35;
                            const offset = arr.slice(0, idx).reduce((sum, prev) => sum + (prev.pourcentage * circumference / 100), 0);
                            const length = item.pourcentage * circumference / 100;
                            const gap = 2;
                            
                            return (
                              <circle
                                key={idx}
                                cx="50"
                                cy="50"
                                r="35"
                                fill="none"
                                stroke={colors[idx]}
                                strokeWidth="30"
                                strokeDasharray={`${length - gap} ${circumference}`}
                                strokeDashoffset={`-${offset + gap / 2}`}
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.closest('div')?.getBoundingClientRect();
                                  if (rect) {
                                    setRevenusModuleTooltip({
                                      visible: true,
                                      x: rect.left + rect.width / 2,
                                      y: rect.top + rect.height / 2,
                                      data: item,
                                    });
                                  }
                                }}
                                onMouseMove={(e) => {
                                  setRevenusModuleTooltip(prev => ({
                                    ...prev,
                                    x: e.clientX,
                                    y: e.clientY,
                                  }));
                                }}
                              />
                            );
                          })}
                        </svg>
                        
                        {/* Tooltip */}
                        {revenusModuleTooltip.visible && revenusModuleTooltip.data && (
                          <div
                            className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                            style={{
                              left: `${revenusModuleTooltip.x + 10}px`,
                              top: `${revenusModuleTooltip.y - 100}px`,
                              transform: 'translateY(-100%)',
                            }}
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                              {revenusModuleTooltip.data.module}
                            </div>
                            <div className="space-y-2">
                              <div className="text-sm text-slate-700 dark:text-slate-300">
                                Pourcentage: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {revenusModuleTooltip.data.pourcentage}%
                                </span>
                              </div>
                              <div className="text-sm text-slate-700 dark:text-slate-300">
                                Montant: <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {revenusModuleTooltip.data.montant.toLocaleString()} FCFA
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Légende */}
                      <div className="w-full space-y-3">
                        {getRevenusModuleData().data.map((item, idx) => {
                          const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-pink-500'];
                          return (
                            <div 
                              key={idx} 
                              className="flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 rounded -m-2"
                              onMouseEnter={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setRevenusModuleTooltip({
                                  visible: true,
                                  x: rect.left + rect.width,
                                  y: rect.top + rect.height / 2,
                                  data: item,
                                });
                              }}
                              onMouseLeave={() => setRevenusModuleTooltip(prev => ({ ...prev, visible: false }))}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`h-3 w-3 rounded-full ${colors[idx]}`}></div>
                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.module}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.pourcentage}%</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">{item.montant.toLocaleString()} FCFA</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Reversements par Partenaire */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Reversements par Partenaire</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Distribution des paiements</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setIsReversementsPartenaireFilterOpen(true)}
                          >
                            <Filter className="h-3.5 w-3.5" />
                            Filtrer
                          </Button>
                          <select
                            value={reversementsPartenaireFilter}
                            onChange={(e) => setReversementsPartenaireFilter(e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            <option>Annuel</option>
                            <option>6 derniers mois</option>
                            <option>12 derniers mois</option>
                          </select>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => handleExportChart('Reversements par Partenaire', getReversementsPartenaireData())}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Exporter
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-6">
                      {/* Donut chart */}
                      <div 
                        className="relative w-48 h-48"
                        onMouseLeave={() => setReversementsPartenaireTooltip(prev => ({ ...prev, visible: false }))}
                      >
                        <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                          <circle cx="50" cy="50" r="35" fill="none" stroke="#e5e7eb" strokeWidth="30" />
                          {getReversementsPartenaireData().data.map((item, idx, arr) => {
                            const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#6b7280'];
                            const circumference = 2 * Math.PI * 35;
                            const offset = arr.slice(0, idx).reduce((sum, prev) => sum + (prev.pourcentage * circumference / 100), 0);
                            const length = item.pourcentage * circumference / 100;
                            const gap = 2;
                            
                            return (
                              <circle
                                key={idx}
                                cx="50"
                                cy="50"
                                r="35"
                                fill="none"
                                stroke={colors[idx]}
                                strokeWidth="30"
                                strokeDasharray={`${length - gap} ${circumference}`}
                                strokeDashoffset={`-${offset + gap / 2}`}
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.closest('div')?.getBoundingClientRect();
                                  if (rect) {
                                    setReversementsPartenaireTooltip({
                                      visible: true,
                                      x: rect.left + rect.width / 2,
                                      y: rect.top + rect.height / 2,
                                      data: item,
                                    });
                                  }
                                }}
                                onMouseMove={(e) => {
                                  setReversementsPartenaireTooltip(prev => ({
                                    ...prev,
                                    x: e.clientX,
                                    y: e.clientY,
                                  }));
                                }}
                              />
                            );
                          })}
                        </svg>
                        
                        {/* Tooltip */}
                        {reversementsPartenaireTooltip.visible && reversementsPartenaireTooltip.data && (
                          <div
                            className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                            style={{
                              left: `${reversementsPartenaireTooltip.x + 10}px`,
                              top: `${reversementsPartenaireTooltip.y - 100}px`,
                              transform: 'translateY(-100%)',
                            }}
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                              {reversementsPartenaireTooltip.data.partenaire}
                            </div>
                            <div className="space-y-2">
                              <div className="text-sm text-slate-700 dark:text-slate-300">
                                Pourcentage: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {reversementsPartenaireTooltip.data.pourcentage}%
                                </span>
                              </div>
                              <div className="text-sm text-slate-700 dark:text-slate-300">
                                Montant: <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {reversementsPartenaireTooltip.data.montant.toLocaleString()} FCFA
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Légende */}
                      <div className="w-full space-y-3">
                        {getReversementsPartenaireData().data.map((item, idx) => {
                          const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-slate-500'];
                          return (
                            <div 
                              key={idx} 
                              className="flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 rounded -m-2"
                              onMouseEnter={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setReversementsPartenaireTooltip({
                                  visible: true,
                                  x: rect.left + rect.width,
                                  y: rect.top + rect.height / 2,
                                  data: item,
                                });
                              }}
                              onMouseLeave={() => setReversementsPartenaireTooltip(prev => ({ ...prev, visible: false }))}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`h-3 w-3 rounded-full ${colors[idx]}`}></div>
                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.partenaire}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.pourcentage}%</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">{item.montant.toLocaleString()} FCFA</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Méthodes de Paiement */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Méthodes de Paiement</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Répartition des modes de règlement</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setIsMethodesPaiementFilterOpen(true)}
                          >
                            <Filter className="h-3.5 w-3.5" />
                            Filtrer
                          </Button>
                          <select
                            value={methodesPaiementFilter}
                            onChange={(e) => setMethodesPaiementFilter(e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            <option>Annuel</option>
                            <option>6 derniers mois</option>
                            <option>12 derniers mois</option>
                          </select>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => handleExportChart('Méthodes de Paiement', getMethodesPaiementData())}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Exporter
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-6">
                      {/* Donut chart */}
                      <div 
                        className="relative w-48 h-48"
                        onMouseLeave={() => setMethodesPaiementTooltip(prev => ({ ...prev, visible: false }))}
                      >
                        <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                          <circle cx="50" cy="50" r="35" fill="none" stroke="#e5e7eb" strokeWidth="30" />
                          {getMethodesPaiementData().data.map((item, idx, arr) => {
                            const colors = ['#10b981', '#3b82f6', '#f59e0b'];
                            const circumference = 2 * Math.PI * 35;
                            const offset = arr.slice(0, idx).reduce((sum, prev) => sum + (prev.pourcentage * circumference / 100), 0);
                            const length = item.pourcentage * circumference / 100;
                            const gap = 2;
                            
                            return (
                              <circle
                                key={idx}
                                cx="50"
                                cy="50"
                                r="35"
                                fill="none"
                                stroke={colors[idx]}
                                strokeWidth="30"
                                strokeDasharray={`${length - gap} ${circumference}`}
                                strokeDashoffset={`-${offset + gap / 2}`}
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.closest('div')?.getBoundingClientRect();
                                  if (rect) {
                                    setMethodesPaiementTooltip({
                                      visible: true,
                                      x: rect.left + rect.width / 2,
                                      y: rect.top + rect.height / 2,
                                      data: item,
                                    });
                                  }
                                }}
                                onMouseMove={(e) => {
                                  setMethodesPaiementTooltip(prev => ({
                                    ...prev,
                                    x: e.clientX,
                                    y: e.clientY,
                                  }));
                                }}
                              />
                            );
                          })}
                        </svg>
                        
                        {/* Tooltip */}
                        {methodesPaiementTooltip.visible && methodesPaiementTooltip.data && (
                          <div
                            className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                            style={{
                              left: `${methodesPaiementTooltip.x + 10}px`,
                              top: `${methodesPaiementTooltip.y - 100}px`,
                              transform: 'translateY(-100%)',
                            }}
                          >
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                              {methodesPaiementTooltip.data.methode}
                            </div>
                            <div className="text-sm text-slate-700 dark:text-slate-300">
                              Pourcentage: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {methodesPaiementTooltip.data.pourcentage}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Légende */}
                      <div className="w-full space-y-3">
                        {getMethodesPaiementData().data.map((item, idx) => {
                          const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-amber-500'];
                          return (
                            <div 
                              key={idx} 
                              className="flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 rounded -m-2"
                              onMouseEnter={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setMethodesPaiementTooltip({
                                  visible: true,
                                  x: rect.left + rect.width,
                                  y: rect.top + rect.height / 2,
                                  data: item,
                                });
                              }}
                              onMouseLeave={() => setMethodesPaiementTooltip(prev => ({ ...prev, visible: false }))}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`h-3 w-3 rounded-full ${colors[idx]}`}></div>
                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.methode}</span>
                              </div>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.pourcentage}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Graphiques État des Factures et Historique Réconciliations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* État des Factures */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">État des Factures</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Répartition par statut</p>
                    </div>
                    {/* Graphique en barres horizontales */}
                    <div 
                      className="relative h-64 mb-4"
                      onMouseLeave={() => setFacturesTooltip(prev => ({ ...prev, visible: false }))}
                    >
                      <div className="absolute inset-0 border-t border-r border-slate-200 dark:border-slate-700">
                        {/* X-axis labels */}
                        <div className="absolute top-0 left-0 right-0 h-8 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 px-2">
                          <span>0</span>
                          <span>2.5M</span>
                          <span>5.0M</span>
                          <span>7.5M</span>
                          <span>10.0M</span>
                        </div>
                        {/* Chart area */}
                        <div className="absolute left-0 right-0 top-8 bottom-0 px-4 py-4">
                          <div className="h-full flex flex-col justify-between gap-4">
                            {getFacturesData().data.map((item, idx) => {
                              const maxValue = 10000000; // 10M
                              const widthPercent = (item.montant / maxValue) * 100;
                              const colors = {
                                'Payées': 'bg-emerald-500',
                                'Envoyées': 'bg-blue-500',
                                'Brouillon': 'bg-slate-400',
                                'En retard': 'bg-red-500',
                              };
                              const color = colors[item.statut as keyof typeof colors] || 'bg-slate-400';
                              
                              return (
                                <div 
                                  key={idx}
                                  className="relative cursor-pointer"
                                  onMouseEnter={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    setFacturesTooltip({
                                      visible: true,
                                      x: rect.left + rect.width / 2,
                                      y: rect.top + rect.height / 2,
                                      data: item,
                                    });
                                  }}
                                  onMouseMove={(e) => {
                                    setFacturesTooltip(prev => ({
                                      ...prev,
                                      x: e.clientX,
                                      y: e.clientY,
                                    }));
                                  }}
                                >
                                  <div className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 w-20">{item.statut}</span>
                                    <div className="flex-1 h-8 bg-slate-100 dark:bg-slate-800 rounded relative overflow-hidden">
                                      <div className={`absolute left-0 top-0 bottom-0 ${color} rounded transition-opacity hover:opacity-80`} style={{ width: `${widthPercent}%` }}></div>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 w-16 text-right">{(item.montant / 1000000).toFixed(1)}M</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                      
                      {/* Tooltip */}
                      {facturesTooltip.visible && facturesTooltip.data && (
                        <div
                          className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                          style={{
                            left: `${facturesTooltip.x + 10}px`,
                            top: `${facturesTooltip.y - 100}px`,
                            transform: 'translateY(-100%)',
                          }}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                            {facturesTooltip.data.statut}
                          </div>
                          <div className="space-y-2">
                            <div className="text-sm text-slate-700 dark:text-slate-300">
                              Montant: <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {facturesTooltip.data.montant.toLocaleString()} FCFA
                              </span>
                            </div>
                            <div className="text-sm text-slate-700 dark:text-slate-300">
                              Nombre: <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {facturesTooltip.data.nombre} facture{facturesTooltip.data.nombre > 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Résumé */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">45 factures</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Payées</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">12 factures</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Envoyées</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-slate-400"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">5 factures</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Brouillon</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-red-500"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">2 factures</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">En retard</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Historique Réconciliations */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Historique Réconciliations</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Revenus vs Payouts avec écarts</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setIsReconciliationsFilterOpen(true)}
                          >
                            <Filter className="h-3.5 w-3.5" />
                            Filtrer
                          </Button>
                          <select
                            value={reconciliationsFilter}
                            onChange={(e) => setReconciliationsFilter(e.target.value)}
                            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            <option>6 derniers mois</option>
                            <option>12 derniers mois</option>
                            <option>Annuel</option>
                          </select>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => handleExportChart('Historique Réconciliations', getReconciliationsData())}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Exporter
                          </Button>
                        </div>
                      </div>
                    </div>
                    {/* Graphique en ligne */}
                    <div 
                      className="relative h-64 mb-4"
                      onMouseLeave={() => setReconciliationsTooltip(prev => ({ ...prev, visible: false }))}
                    >
                      <div className="absolute inset-0 border-b border-l border-slate-200 dark:border-slate-700">
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          <span>3.6M</span>
                          <span>2.7M</span>
                          <span>1.8M</span>
                          <span>900K</span>
                          <span className="pb-1">0</span>
                        </div>
                        {/* Chart area */}
                        <div className="absolute left-12 right-4 top-4 bottom-8">
                          <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                            {/* Ligne Revenus (vert) */}
                            <path
                              d="M 0,30 L 20,25 L 40,20 L 60,15 L 80,17 L 100,30"
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="2"
                              className="pointer-events-none"
                            />
                            {/* Ligne Payouts (bleu) */}
                            <path
                              d="M 0,72 L 20,68 L 40,63 L 60,58 L 80,60 L 100,67"
                              fill="none"
                              stroke="#3b82f6"
                              strokeWidth="2"
                              className="pointer-events-none"
                            />
                            {/* Ligne Écart (rouge en pointillés) */}
                            <path
                              d="M 0,95 L 20,95 L 40,95 L 60,95 L 80,95 L 100,95"
                              fill="none"
                              stroke="#ef4444"
                              strokeWidth="1.5"
                              strokeDasharray="2,2"
                              className="pointer-events-none"
                            />
                            {/* Zones de détection pour tooltips */}
                            {getReconciliationsData().data.map((item, idx) => {
                              const xPositions = [0, 20, 40, 60, 80, 100];
                              const xPos = xPositions[idx] || 0;
                              const maxValue = 3600000;
                              const revenusPercent = 100 - (item.revenus / maxValue) * 100;
                              const payoutsPercent = 100 - (item.payouts / maxValue) * 100;
                              
                              return (
                                <g key={idx}>
                                  <rect
                                    x={`${xPos - 8}%`}
                                    y="0%"
                                    width="16%"
                                    height="100%"
                                    fill="transparent"
                                    className="cursor-pointer"
                                    onMouseEnter={(e) => {
                                      const rect = e.currentTarget.closest('svg')?.getBoundingClientRect();
                                      if (rect) {
                                        setReconciliationsTooltip({
                                          visible: true,
                                          x: rect.left + (xPos / 100) * rect.width,
                                          y: rect.top + rect.height / 2,
                                          data: item,
                                        });
                                      }
                                    }}
                                    onMouseMove={(e) => {
                                      setReconciliationsTooltip(prev => ({
                                        ...prev,
                                        x: e.clientX,
                                        y: e.clientY,
                                      }));
                                    }}
                                  />
                                </g>
                              );
                            })}
                            {/* Marqueurs pour Revenus */}
                            {[0, 20, 40, 60, 80, 100].map((x, idx) => (
                              <circle key={`rev-${idx}`} cx={`${x}%`} cy={`${[30, 25, 20, 15, 17, 30][idx]}%`} r="1.5" fill="#10b981" className="pointer-events-none" />
                            ))}
                            {/* Marqueurs pour Payouts */}
                            {[0, 20, 40, 60, 80, 100].map((x, idx) => (
                              <circle key={`pay-${idx}`} cx={`${x}%`} cy={`${[72, 68, 63, 58, 60, 67][idx]}%`} r="1.5" fill="#3b82f6" className="pointer-events-none" />
                            ))}
                          </svg>
                        </div>
                        {/* X-axis labels */}
                        <div className="absolute left-12 right-4 bottom-0 flex justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                          {getReconciliationsData().data.map((item, idx) => {
                            const totalItems = getReconciliationsData().data.length;
                            return (
                              <span 
                                key={idx} 
                                className="absolute" 
                                style={{ left: `${(idx / (totalItems - 1)) * 100}%`, transform: 'translateX(-50%)' }}
                              >
                                {item.mois}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Tooltip */}
                      {reconciliationsTooltip.visible && reconciliationsTooltip.data && (
                        <div
                          className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-3 pointer-events-none min-w-[180px]"
                          style={{
                            left: `${reconciliationsTooltip.x + 10}px`,
                            top: `${reconciliationsTooltip.y - 100}px`,
                            transform: 'translateY(-100%)',
                          }}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                            {reconciliationsTooltip.data.mois}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded-full bg-emerald-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Revenus: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {reconciliationsTooltip.data.revenus.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <div className="h-3 w-3 rounded-full bg-blue-500 flex-shrink-0"></div>
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Payouts: <span className="font-semibold text-blue-600 dark:text-blue-400">
                                  {reconciliationsTooltip.data.payouts.toLocaleString()} FCFA
                                </span>
                              </span>
                            </div>
                            {reconciliationsTooltip.data.ecart > 0 && (
                              <div className="flex items-center gap-2.5">
                                <div className="h-3 w-3 border-2 border-dashed border-red-500 bg-transparent flex-shrink-0"></div>
                                <span className="text-sm text-slate-700 dark:text-slate-300">
                                  Écart: <span className="font-semibold text-red-600 dark:text-red-400">
                                    {reconciliationsTooltip.data.ecart.toLocaleString()} FCFA
                                  </span>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Légende et taux de réconciliation */}
                    <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-center gap-6">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                          <span className="text-xs text-slate-600 dark:text-slate-400">Revenus</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                          <span className="text-xs text-slate-600 dark:text-slate-400">Payouts</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 border-2 border-dashed border-red-500 bg-transparent"></div>
                          <span className="text-xs text-slate-600 dark:text-slate-400">Écart</span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Taux de réconciliation</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">83%</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sans écarts significatifs</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Ledger */}
            {activeFinanceSubTab === 'ledger' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Grand Livre (Ledger)</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Historique de toutes les transactions financières</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => {
                          const csvData = mockLedgerTransactions.map(t => ({
                            Date: t.date,
                            Type: t.type === 'credit' ? 'Crédit' : 'Débit',
                            Catégorie: t.categorie,
                            Description: t.description,
                            Partenaire: t.partenaire || '',
                            Référence: t.reference,
                            Montant: `${t.type === 'credit' ? '+' : '-'}${t.montant.toLocaleString()} FCFA`,
                            Statut: t.statut === 'completé' ? 'Complété' : 'En attente',
                          }));
                          handleExportChart('Grand Livre', csvData);
                        }}
                      >
                        <Download className="h-4 w-4" />
                        Exporter
                      </Button>
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => showToast('Fonctionnalité d\'import à venir', 'info')}
                      >
                        <Upload className="h-4 w-4" />
                        Importer
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Tableau Grand Livre */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Catégorie
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Partenaire
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Référence
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Montant
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Statut
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {mockLedgerTransactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100">
                              {transaction.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className={`flex items-center gap-1.5 text-sm font-medium ${
                                transaction.type === 'credit'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-red-600 dark:text-red-400'
                              }`}>
                                {transaction.type === 'credit' ? (
                                  <ArrowUp className="h-4 w-4" />
                                ) : (
                                  <ArrowDown className="h-4 w-4" />
                                )}
                                <span>{transaction.type === 'credit' ? 'Crédit' : 'Débit'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {transaction.categorie}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-900 dark:text-slate-100">
                              {transaction.description}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {transaction.partenaire || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                                {transaction.reference}
                              </code>
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${
                              transaction.type === 'credit'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}>
                              {transaction.type === 'credit' ? '+' : '-'}{transaction.montant.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={transaction.statut === 'completé' ? 'green' : 'orange'}
                                className="text-xs"
                              >
                                {transaction.statut === 'completé' ? 'Complété' : 'En attente'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Répartition */}
            {activeFinanceSubTab === 'repartition' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Règles de Répartition</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Configuration du partage des revenus avec les partenaires</p>
                    </div>
                    <Button
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddRepartitionRule}
                    >
                      <Plus className="h-4 w-4" />
                      Nouvelle règle
                    </Button>
                  </div>
                </div>

                {/* Tableau des règles de répartition */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Partenaire
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Module
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Pourcentage
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Montant Min
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Montant Max
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Statut
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {repartitionRules.map((rule) => (
                          <tr key={rule.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                              {rule.partenaire}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="gray" className="text-xs">
                                {rule.type === 'federation' ? 'Fédération' : rule.type === 'prestataire' ? 'Prestataire' : 'Plateforme'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {rule.module}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                              {rule.pourcentage}%
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {rule.montantMin.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {rule.montantMax ? `${rule.montantMax.toLocaleString('fr-FR')} FCFA` : '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="green" className="text-xs">
                                Actif
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleEditRepartitionRule(rule)}
                                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                  title="Modifier"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteRepartitionRule(rule)}
                                  className="p-1.5 text-red-400 hover:text-red-600 dark:hover:text-red-500 transition-colors"
                                  title="Supprimer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Factures */}
            {activeFinanceSubTab === 'factures' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Factures</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Gestion des factures partenaires</p>
                    </div>
                    <Button
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddFacture}
                    >
                      <Plus className="h-4 w-4" />
                      Nouvelle facture
                    </Button>
                  </div>
                </div>

                {/* Tableau des factures */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            N° facture
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Échéance
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Partenaire
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Montant
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Statut
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {factures.map((facture) => (
                          <tr key={facture.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                                {facture.numero}
                              </code>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100">
                              {facture.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {facture.echeance}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                              {facture.partenaire}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {facture.montant.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={
                                  facture.statut === 'paye' 
                                    ? 'green' 
                                    : facture.statut === 'envoye' 
                                    ? 'blue' 
                                    : 'orange'
                                }
                                className="text-xs"
                              >
                                {facture.statut === 'paye' ? 'Payé' : facture.statut === 'envoye' ? 'Envoyé' : 'Brouillon'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleViewFacture(facture)}
                                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                  title="Voir détails"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDownloadFacture(facture)}
                                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                  title="Télécharger"
                                >
                                  <Download className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Payouts */}
            {activeFinanceSubTab === 'payouts' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Payouts (Reversements)</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Gestion des paiements vers les partenaires</p>
                    </div>
                    <Button
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddPayout}
                    >
                      <Plus className="h-4 w-4" />
                      Nouveau payout
                    </Button>
                  </div>
                </div>

                {/* Tableau des payouts */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Référence
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Partenaire
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Période
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Méthode
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Montant
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Statut
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {payouts.map((payout) => (
                          <tr key={payout.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100">
                              {payout.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                                {payout.reference}
                              </code>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                              {payout.partenaire}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {payout.periode}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {payout.methode}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {payout.montant.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={
                                  payout.statut === 'complete' 
                                    ? 'green' 
                                    : payout.statut === 'en_cours' 
                                    ? 'blue' 
                                    : 'orange'
                                }
                                className="text-xs"
                              >
                                {payout.statut === 'complete' ? 'Complété' : payout.statut === 'en_cours' ? 'En cours' : 'En attente'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleViewPayout(payout)}
                                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                  title="Voir détails"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Réconciliation */}
            {activeFinanceSubTab === 'reconciliation' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Réconciliation</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Vérification et rapprochement des comptes</p>
                    </div>
                  </div>
                </div>

                {/* Tableau des réconciliations */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Période
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Dates
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Total Revenus
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Total Payouts
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Variance
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Statut
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Notes
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {reconciliations.map((reconciliation) => (
                          <tr key={reconciliation.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                              {reconciliation.periode}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {reconciliation.dateDebut} → {reconciliation.dateFin}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                              {reconciliation.totalRevenus.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600 dark:text-blue-400">
                              {reconciliation.totalPayouts.toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-600 dark:text-slate-400">
                              {reconciliation.variance !== null ? (
                                <span className="text-red-600 dark:text-red-400">
                                  {reconciliation.variance.toLocaleString('fr-FR')} FCFA
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={
                                  reconciliation.statut === 'complete' 
                                    ? 'green' 
                                    : reconciliation.statut === 'ecart_detecte' 
                                    ? 'red' 
                                    : reconciliation.statut === 'en_attente'
                                    ? 'orange'
                                    : 'gray'
                                }
                                className="text-xs"
                              >
                                {reconciliation.statut === 'complete' ? 'Complété' : reconciliation.statut === 'ecart_detecte' ? 'Écart détecté' : reconciliation.statut === 'en_attente' ? 'En attente' : 'En cours'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 max-w-xs truncate">
                              {reconciliation.notes || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {reconciliation.statut === 'en_attente' ? (
                                  <button
                                    onClick={() => handleStartReconciliation(reconciliation)}
                                    className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1.5"
                                    title="Démarrer la réconciliation"
                                  >
                                    <Play className="h-3.5 w-3.5" />
                                    Démarrer
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setReconciliationToView(reconciliation);
                                      setIsViewReconciliationModalOpen(true);
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                    title="Voir détails"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet Audit */}
            {activeFinanceSubTab === 'audit' && (
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Journal d'Audit</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Historique de toutes les actions sur le module financier</p>
                    </div>
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={handleExportAuditLogs}
                    >
                      <Download className="h-4 w-4" />
                      Exporter les logs
                    </Button>
                  </div>
                </div>

                {/* Tableau des logs d'audit */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Horodatage
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Utilisateur
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Action
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Entité
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            ID
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            Détails
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            IP
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {log.horodatage}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100">
                              {log.utilisateur}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={log.action === 'CREATE' ? 'green' : 'gray'}
                                className="text-xs"
                              >
                                {log.action}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                              {log.entite}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                                {log.idEntite}
                              </code>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                              {log.details}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                              {log.ip}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Drawer pour créer/modifier une règle */}
      <Drawer
        isOpen={isRuleDrawerOpen}
        onClose={() => {
          setIsRuleDrawerOpen(false);
          setSelectedRule(null);
        }}
        title={selectedRule ? 'Modifier la règle' : 'Nouvelle règle'}
        size="lg"
      >
        <GatingRuleForm
          rule={selectedRule}
          onSave={handleSaveRule}
          onCancel={() => {
            setIsRuleDrawerOpen(false);
            setSelectedRule(null);
          }}
        />
      </Drawer>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setRuleToDelete(null);
        }}
        onConfirm={confirmDeleteRule}
        title="Supprimer la règle"
        message={`Êtes-vous sûr de vouloir supprimer la règle "${ruleToDelete?.nom}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        variant="danger"
      />

      {/* Drawer pour créer/modifier un plan */}
      <Drawer
        isOpen={isPlanDrawerOpen}
        onClose={() => {
          setIsPlanDrawerOpen(false);
          setSelectedPlan(null);
        }}
        title={selectedPlan ? 'Modifier le plan' : 'Nouveau plan'}
        size="lg"
      >
        <PlanForm
          plan={selectedPlan}
          onSave={handleSavePlan}
          onCancel={() => {
            setIsPlanDrawerOpen(false);
            setSelectedPlan(null);
          }}
        />
      </Drawer>

      {/* Drawer pour créer/modifier une règle de répartition */}
      <Drawer
        isOpen={isRepartitionRuleDrawerOpen}
        onClose={() => {
          setIsRepartitionRuleDrawerOpen(false);
          setSelectedRepartitionRule(null);
        }}
        title={selectedRepartitionRule ? 'Modifier la règle de répartition' : 'Nouvelle règle de répartition'}
        size="lg"
      >
        <RepartitionRuleForm
          rule={selectedRepartitionRule}
          onSave={handleSaveRepartitionRule}
          onCancel={() => {
            setIsRepartitionRuleDrawerOpen(false);
            setSelectedRepartitionRule(null);
          }}
        />
      </Drawer>

      {/* Modal de confirmation de suppression de règle de répartition */}
      <ConfirmModal
        isOpen={isDeleteRepartitionRuleModalOpen}
        onClose={() => {
          setIsDeleteRepartitionRuleModalOpen(false);
          setRepartitionRuleToDelete(null);
        }}
        onConfirm={confirmDeleteRepartitionRule}
        title="Supprimer la règle de répartition"
        message={`Êtes-vous sûr de vouloir supprimer la règle de répartition pour "${repartitionRuleToDelete?.partenaire}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        variant="danger"
      />

      {/* Drawer pour créer/modifier une facture */}
      <Drawer
        isOpen={isFactureDrawerOpen}
        onClose={() => {
          setIsFactureDrawerOpen(false);
          setSelectedFacture(null);
        }}
        title={selectedFacture ? 'Modifier la facture' : 'Nouvelle facture'}
        size="lg"
      >
        <FactureForm
          facture={selectedFacture}
          onSave={handleSaveFacture}
          onCancel={() => {
            setIsFactureDrawerOpen(false);
            setSelectedFacture(null);
          }}
        />
      </Drawer>

      {/* Modal pour voir les détails d'une facture */}
      {isViewFactureModalOpen && factureToView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setIsViewFactureModalOpen(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Détails de la facture</h3>
                <button
                  onClick={() => setIsViewFactureModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">N° Facture</label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{factureToView.numero}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Partenaire</label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{factureToView.partenaire}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Date</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{factureToView.date}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Échéance</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{factureToView.echeance}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Montant</label>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">{factureToView.montant.toLocaleString('fr-FR')} FCFA</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Statut</label>
                  <div className="mt-1">
                    <Badge
                      variant={
                        factureToView.statut === 'paye' 
                          ? 'green' 
                          : factureToView.statut === 'envoye' 
                          ? 'blue' 
                          : 'orange'
                      }
                      className="text-xs"
                    >
                      {factureToView.statut === 'paye' ? 'Payé' : factureToView.statut === 'envoye' ? 'Envoyé' : 'Brouillon'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsViewFactureModalOpen(false)}
              >
                Fermer
              </Button>
              <Button
                className="gap-2"
                onClick={() => {
                  handleDownloadFacture(factureToView);
                  setIsViewFactureModalOpen(false);
                }}
              >
                <Download className="h-4 w-4" />
                Télécharger
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer pour créer/modifier un payout */}
      <Drawer
        isOpen={isPayoutDrawerOpen}
        onClose={() => {
          setIsPayoutDrawerOpen(false);
          setSelectedPayout(null);
        }}
        title={selectedPayout ? 'Modifier le payout' : 'Nouveau payout'}
        size="lg"
      >
        <PayoutForm
          payout={selectedPayout}
          onSave={handleSavePayout}
          onCancel={() => {
            setIsPayoutDrawerOpen(false);
            setSelectedPayout(null);
          }}
        />
      </Drawer>

      {/* Modal pour voir les détails d'un payout */}
      {isViewPayoutModalOpen && payoutToView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setIsViewPayoutModalOpen(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Détails du payout</h3>
                <button
                  onClick={() => setIsViewPayoutModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Référence</label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{payoutToView.reference}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Partenaire</label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{payoutToView.partenaire}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Date</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{payoutToView.date}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Période</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{payoutToView.periode}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Méthode</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{payoutToView.methode}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Montant</label>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">{payoutToView.montant.toLocaleString('fr-FR')} FCFA</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Statut</label>
                  <div className="mt-1">
                    <Badge
                      variant={
                        payoutToView.statut === 'complete' 
                          ? 'green' 
                          : payoutToView.statut === 'en_cours' 
                          ? 'blue' 
                          : 'orange'
                      }
                      className="text-xs"
                    >
                      {payoutToView.statut === 'complete' ? 'Complété' : payoutToView.statut === 'en_cours' ? 'En cours' : 'En attente'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsViewPayoutModalOpen(false)}
              >
                Fermer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal pour voir les détails d'une réconciliation */}
      {isViewReconciliationModalOpen && reconciliationToView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setIsViewReconciliationModalOpen(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Détails de la réconciliation</h3>
                <button
                  onClick={() => setIsViewReconciliationModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Période</label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{reconciliationToView.periode}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Dates</label>
                  <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                    {reconciliationToView.dateDebut} → {reconciliationToView.dateFin}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Revenus</label>
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {reconciliationToView.totalRevenus.toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Payouts</label>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-1">
                    {reconciliationToView.totalPayouts.toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Variance</label>
                  <p className={`text-lg font-bold mt-1 ${reconciliationToView.variance !== null ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}>
                    {reconciliationToView.variance !== null ? `${reconciliationToView.variance.toLocaleString('fr-FR')} FCFA` : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Statut</label>
                  <div className="mt-1">
                    <Badge
                      variant={
                        reconciliationToView.statut === 'complete' 
                          ? 'green' 
                          : reconciliationToView.statut === 'ecart_detecte' 
                          ? 'red' 
                          : reconciliationToView.statut === 'en_attente'
                          ? 'orange'
                          : 'gray'
                      }
                      className="text-xs"
                    >
                      {reconciliationToView.statut === 'complete' ? 'Complété' : reconciliationToView.statut === 'ecart_detecte' ? 'Écart détecté' : reconciliationToView.statut === 'en_attente' ? 'En attente' : 'En cours'}
                    </Badge>
                  </div>
                </div>
                {reconciliationToView.notes && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Notes</label>
                    <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{reconciliationToView.notes}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsViewReconciliationModalOpen(false)}
              >
                Fermer
              </Button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

// Composant formulaire pour créer/modifier un payout
function PayoutForm({
  payout,
  onSave,
  onCancel,
}: {
  payout: {
    id: string;
    date: string;
    reference: string;
    partenaire: string;
    periode: string;
    methode: 'Virement' | 'Mobile Money';
    montant: number;
    statut: 'complete' | 'en_cours' | 'en_attente';
  } | null;
  onSave: (payoutData: {
    date: string;
    reference: string;
    partenaire: string;
    periode: string;
    methode: 'Virement' | 'Mobile Money';
    montant: number;
    statut: 'complete' | 'en_cours' | 'en_attente';
    id?: string;
  }) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    date: payout?.date || '',
    reference: payout?.reference || '',
    partenaire: payout?.partenaire || '',
    periode: payout?.periode || '',
    methode: (payout?.methode || 'Virement') as 'Virement' | 'Mobile Money',
    montant: payout?.montant || 0,
    statut: (payout?.statut || 'en_attente') as 'complete' | 'en_cours' | 'en_attente',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const partenaires = ['CGECI', 'FIPME', 'FormalPro', 'FinanceCI', 'CPU-PME', 'BPME', 'Autres'];
  const periodes = ['Janvier 2024', 'Décembre 2023', 'Novembre 2023', 'Octobre 2023', 'Septembre 2023', 'Août 2023'];

  // Générer automatiquement la référence si nouveau
  useEffect(() => {
    if (!payout && !formData.reference) {
      const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
      setFormData(prev => ({ ...prev, reference: `PAY-${random}` }));
    }
  }, [payout]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Référence *
          </label>
          <input
            type="text"
            value={formData.reference}
            onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
            disabled={!!payout}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Partenaire *
          </label>
          <select
            value={formData.partenaire}
            onChange={(e) => setFormData({ ...formData, partenaire: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="">Sélectionner un partenaire</option>
            {partenaires.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Date *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Période *
          </label>
          <select
            value={formData.periode}
            onChange={(e) => setFormData({ ...formData, periode: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="">Sélectionner une période</option>
            {periodes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Méthode *
          </label>
          <select
            value={formData.methode}
            onChange={(e) => setFormData({ ...formData, methode: e.target.value as 'Virement' | 'Mobile Money' })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="Virement">Virement</option>
            <option value="Mobile Money">Mobile Money</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Montant (FCFA) *
          </label>
          <input
            type="number"
            min="0"
            step="1000"
            value={formData.montant}
            onChange={(e) => setFormData({ ...formData, montant: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Statut *
          </label>
          <select
            value={formData.statut}
            onChange={(e) => setFormData({ ...formData, statut: e.target.value as 'complete' | 'en_cours' | 'en_attente' })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="complete">Complété</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {payout ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}

// Composant formulaire pour créer/modifier un plan
function PlanForm({
  plan,
  onSave,
  onCancel,
}: {
  plan: Plan | null;
  onSave: (planData: Omit<Plan, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    type: (plan?.type || 'basic') as PlanType,
    prix: plan?.prix || 0,
    abonnes: plan?.abonnes || 0,
    actif: plan?.actif ?? true,
    fonctionnalites: plan?.fonctionnalites || [],
  });

  const [newFonctionnalite, setNewFonctionnalite] = useState('');

  const handleAddFonctionnalite = () => {
    if (newFonctionnalite.trim()) {
      setFormData({
        ...formData,
        fonctionnalites: [...formData.fonctionnalites, newFonctionnalite.trim()],
      });
      setNewFonctionnalite('');
    }
  };

  const handleRemoveFonctionnalite = (index: number) => {
    setFormData({
      ...formData,
      fonctionnalites: formData.fonctionnalites.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const planData: Omit<Plan, 'id'> & { id?: string } = {
      type: formData.type,
      prix: formData.prix,
      abonnes: formData.abonnes,
      actif: formData.actif,
      fonctionnalites: formData.fonctionnalites,
    };
    onSave(planData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Type de plan *
        </label>
        <select
          required
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as PlanType })}
          disabled={!!plan} // Ne peut pas changer le type lors de l'édition
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {Object.entries(planLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {plan && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Le type de plan ne peut pas être modifié lors de l'édition
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Prix mensuel (XOF) *
          </label>
          <input
            type="number"
            required
            min="0"
            value={formData.prix}
            onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Ex: 5000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Nombre d'abonnés
          </label>
          <input
            type="number"
            min="0"
            value={formData.abonnes}
            onChange={(e) => setFormData({ ...formData, abonnes: Number(e.target.value) })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Ex: 100"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Fonctionnalités *
        </label>
        <div className="space-y-3">
          {/* Liste des fonctionnalités */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            {formData.fonctionnalites.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                Aucune fonctionnalité ajoutée
              </p>
            ) : (
              formData.fonctionnalites.map((feat, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  <span className="flex-1 text-sm text-slate-900 dark:text-slate-100">{feat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFonctionnalite(index)}
                    className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Ajouter une fonctionnalité */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newFonctionnalite}
              onChange={(e) => setNewFonctionnalite(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddFonctionnalite();
                }
              }}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ajouter une fonctionnalité..."
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleAddFonctionnalite}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Ajouter
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="plan-actif"
          checked={formData.actif}
          onChange={(e) => setFormData({ ...formData, actif: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
        />
        <label htmlFor="plan-actif" className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Plan actif
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" variant="primary">
          {plan ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}

// Composant formulaire pour créer/modifier une règle de répartition
function RepartitionRuleForm({
  rule,
  onSave,
  onCancel,
}: {
  rule: {
    id: string;
    partenaire: string;
    type: 'federation' | 'prestataire' | 'plateforme';
    module: string;
    pourcentage: number;
    montantMin: number;
    montantMax: number | null;
    statut: 'actif' | 'inactif';
  } | null;
  onSave: (ruleData: {
    partenaire: string;
    type: 'federation' | 'prestataire' | 'plateforme';
    module: string;
    pourcentage: number;
    montantMin: number;
    montantMax: number | null;
    statut: 'actif' | 'inactif';
    id?: string;
  }) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    partenaire: rule?.partenaire || '',
    type: (rule?.type || 'federation') as 'federation' | 'prestataire' | 'plateforme',
    module: rule?.module || '',
    pourcentage: rule?.pourcentage || 0,
    montantMin: rule?.montantMin || 0,
    montantMax: rule?.montantMax || null as number | null,
    statut: (rule?.statut || 'actif') as 'actif' | 'inactif',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ruleData = {
      partenaire: formData.partenaire,
      type: formData.type,
      module: formData.module,
      pourcentage: formData.pourcentage,
      montantMin: formData.montantMin,
      montantMax: formData.montantMax,
      statut: formData.statut,
    };
    onSave(ruleData);
  };

  const modules = ['Abonnements', 'Formation', 'Financement', 'Marketplace', 'Appels d\'offres', 'Incubateur', 'Événements', 'Data Hub', 'Made in CI'];
  const partenaires = ['CGECI', 'FIPME', 'FormalPro', 'FinanceCI', 'CPU-PME', 'BPME', 'Autres'];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Partenaire *
          </label>
          <select
            value={formData.partenaire}
            onChange={(e) => setFormData({ ...formData, partenaire: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="">Sélectionner un partenaire</option>
            {partenaires.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as 'federation' | 'prestataire' | 'plateforme' })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="federation">Fédération</option>
            <option value="prestataire">Prestataire</option>
            <option value="plateforme">Plateforme</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Module *
          </label>
          <select
            value={formData.module}
            onChange={(e) => setFormData({ ...formData, module: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="">Sélectionner un module</option>
            {modules.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Pourcentage (%) *
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={formData.pourcentage}
            onChange={(e) => setFormData({ ...formData, pourcentage: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Montant Minimum (FCFA) *
          </label>
          <input
            type="number"
            min="0"
            value={formData.montantMin}
            onChange={(e) => setFormData({ ...formData, montantMin: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Montant Maximum (FCFA)
          </label>
          <input
            type="number"
            min="0"
            value={formData.montantMax || ''}
            onChange={(e) => setFormData({ ...formData, montantMax: e.target.value ? parseFloat(e.target.value) : null })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Laisser vide pour illimité"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Statut *
          </label>
          <select
            value={formData.statut}
            onChange={(e) => setFormData({ ...formData, statut: e.target.value as 'actif' | 'inactif' })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {rule ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}

// Composant formulaire pour créer/modifier une facture
function FactureForm({
  facture,
  onSave,
  onCancel,
}: {
  facture: {
    id: string;
    numero: string;
    date: string;
    echeance: string;
    partenaire: string;
    montant: number;
    statut: 'paye' | 'envoye' | 'brouillon';
  } | null;
  onSave: (factureData: {
    numero: string;
    date: string;
    echeance: string;
    partenaire: string;
    montant: number;
    statut: 'paye' | 'envoye' | 'brouillon';
    id?: string;
  }) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    numero: facture?.numero || '',
    date: facture?.date || '',
    echeance: facture?.echeance || '',
    partenaire: facture?.partenaire || '',
    montant: facture?.montant || 0,
    statut: (facture?.statut || 'brouillon') as 'paye' | 'envoye' | 'brouillon',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const partenaires = ['CGECI', 'FIPME', 'FormalPro', 'FinanceCI', 'CPU-PME', 'BPME', 'Autres'];

  // Générer automatiquement le numéro de facture si nouveau
  useEffect(() => {
    if (!facture && !formData.numero) {
      const year = new Date().getFullYear();
      const month = String(new Date().getMonth() + 1).padStart(2, '0');
      const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
      setFormData(prev => ({ ...prev, numero: `INV-${year}-${random}` }));
    }
  }, [facture]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            N° Facture *
          </label>
          <input
            type="text"
            value={formData.numero}
            onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
            disabled={!!facture}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Partenaire *
          </label>
          <select
            value={formData.partenaire}
            onChange={(e) => setFormData({ ...formData, partenaire: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="">Sélectionner un partenaire</option>
            {partenaires.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Date *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Échéance *
          </label>
          <input
            type="date"
            value={formData.echeance}
            onChange={(e) => setFormData({ ...formData, echeance: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Montant (FCFA) *
          </label>
          <input
            type="number"
            min="0"
            step="1000"
            value={formData.montant}
            onChange={(e) => setFormData({ ...formData, montant: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Statut *
          </label>
          <select
            value={formData.statut}
            onChange={(e) => setFormData({ ...formData, statut: e.target.value as 'paye' | 'envoye' | 'brouillon' })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="brouillon">Brouillon</option>
            <option value="envoye">Envoyé</option>
            <option value="paye">Payé</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {facture ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}

// Composant formulaire pour créer/modifier une règle
function GatingRuleForm({
  rule,
  onSave,
  onCancel,
}: {
  rule: GatingRule | null;
  onSave: (ruleData: Omit<GatingRule, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    nom: rule?.nom || '',
    type: (rule?.type || 'plan') as GatingRuleType,
    module: (rule?.module || 'marketplace') as GatingModule,
    condition: rule?.condition || '',
    action: (rule?.action || 'autoriser') as GatingAction,
    valeur: rule?.valeur?.toString() || '',
    priorite: rule?.priorite || 1,
    actif: rule?.actif ?? true,
    description: rule?.description || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ruleData: Omit<GatingRule, 'id'> & { id?: string } = {
      nom: formData.nom,
      type: formData.type,
      module: formData.module,
      condition: formData.condition,
      action: formData.action,
      priorite: formData.priorite,
      actif: formData.actif,
      description: formData.description,
      ...(formData.valeur && { valeur: formData.action === 'limiter' ? Number(formData.valeur) : formData.valeur }),
    };
    onSave(ruleData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Nom de la règle *
        </label>
        <input
          type="text"
          required
          value={formData.nom}
          onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Ex: Accès Marketplace Premium"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Type *
          </label>
          <select
            required
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as GatingRuleType })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="plan">Plan</option>
            <option value="kyc">KYC</option>
            <option value="badge">Badge</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Module *
          </label>
          <select
            required
            value={formData.module}
            onChange={(e) => setFormData({ ...formData, module: e.target.value as GatingModule })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {Object.entries(moduleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Condition *
        </label>
        <input
          type="text"
          required
          value={formData.condition}
          onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Ex: plan -> Argent, kyc_level -> reinforced"
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Format: plan → Argent, kyc_level → standard, has_badge: exporter
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Action *
          </label>
          <select
            required
            value={formData.action}
            onChange={(e) => setFormData({ ...formData, action: e.target.value as GatingAction })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="autoriser">Autoriser</option>
            <option value="limiter">Limiter</option>
            <option value="bloquer">Bloquer</option>
          </select>
        </div>

        {formData.action === 'limiter' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Valeur (Limite) *
            </label>
            <input
              type="number"
              required={formData.action === 'limiter'}
              value={formData.valeur}
              onChange={(e) => setFormData({ ...formData, valeur: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ex: 5"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Priorité *
          </label>
          <input
            type="number"
            required
            min="1"
            value={formData.priorite}
            onChange={(e) => setFormData({ ...formData, priorite: Number(e.target.value) })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          rows={3}
          placeholder="Description de la règle..."
        />
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="actif"
          checked={formData.actif}
          onChange={(e) => setFormData({ ...formData, actif: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
        />
        <label htmlFor="actif" className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Règle active
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" variant="primary">
          {rule ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}

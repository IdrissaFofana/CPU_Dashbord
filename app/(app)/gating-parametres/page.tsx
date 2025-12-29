'use client';

/**
 * Page Gating & Paramètres - Configuration des règles d'accès aux modules
 * Gestion des règles de gating par plan, KYC et badges
 */

import React, { useState, useMemo, useCallback } from 'react';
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

type MainTabType = 'gating_rules' | 'plans_quotas' | 'templates' | 'notifications' | 'partenaires' | 'modules';
type FilterType = 'toutes' | 'plan' | 'kyc' | 'badge';

const mainTabs = [
  { id: 'gating_rules' as MainTabType, label: 'Gating Rules', icon: Lock },
  { id: 'plans_quotas' as MainTabType, label: 'Plans & Quotas', icon: Briefcase },
  { id: 'templates' as MainTabType, label: 'Templates', icon: Mail },
  { id: 'notifications' as MainTabType, label: 'Notifications', icon: Bell },
  { id: 'partenaires' as MainTabType, label: 'Partenaires', icon: Handshake },
  { id: 'modules' as MainTabType, label: 'Modules', icon: Settings },
];

export default function GatingParametresPage() {
  const { toasts, showToast, removeToast } = useToast();
  
  // États
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>('gating_rules');
  const [filterType, setFilterType] = useState<FilterType>('toutes');
  const [rules, setRules] = useState<GatingRule[]>(mockGatingRules);
  const [selectedRule, setSelectedRule] = useState<GatingRule | null>(null);
  const [isRuleDrawerOpen, setIsRuleDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<GatingRule | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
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
        <nav className="flex gap-4 sm:gap-8 overflow-x-auto scrollbar-hide">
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
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Règles de Gating
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Configurez les règles d'accès par plan, KYC et badges
                    </p>
                  </div>
                  <Button
                    onClick={handleAddRule}
                    variant="primary"
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Nouvelle règle
                  </Button>
                </div>
              </div>

              {/* Filtres par type */}
              <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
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

              {/* Recherche */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder="Rechercher par ID, nom, module..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Tableau */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Règle
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Module
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Condition
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Priorité
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Actif
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {filteredRules.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                          Aucune règle trouvée
                        </td>
                      </tr>
                    ) : (
                      filteredRules.map((rule) => (
                        <tr
                          key={rule.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {rule.nom}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant="outline" className="text-xs">
                              {typeLabels[rule.type]}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {moduleLabels[rule.module]}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {rule.condition}
                              {rule.valeur && ` (${rule.valeur})`}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge
                              variant="outline"
                              className={`text-xs border ${getActionBadgeColor(rule.action)}`}
                            >
                              {actionLabels[rule.action]}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {rule.priorite}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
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
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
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

            {/* Filters */}
            <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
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
            </div>

            {/* Templates Table */}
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
                    <tr key={template.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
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

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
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

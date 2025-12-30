'use client';

import React from 'react';
import { Users, DollarSign, Crown, Building2, Edit2, Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  type Plan, 
  planLabels, 
  type PlanType,
  type Quota,
  quotaLabels,
  moduleLabels,
  type Feature,
  featureLabels,
} from './data';

interface PlansQuotasTabProps {
  plans: Plan[];
  quotas: Quota[];
  features: Feature[];
  activeSubTab: 'plans' | 'quotas' | 'fonctionnalites';
  onSubTabChange: (tab: 'plans' | 'quotas' | 'fonctionnalites') => void;
  onTogglePlan: (planId: string) => void;
  onEditPlan: (plan: Plan) => void;
  onAddPlan: () => void;
  onToggleFeature: (featureId: string, planType: 'basic' | 'argent' | 'or' | 'institutionnel') => void;
  onUpdateQuota: (quotaId: string, planType: 'basic' | 'argent' | 'or' | 'institutionnel', value: number | 'illimite') => void;
}

const planBorderColors: Record<PlanType, string> = {
  basic: 'border-t-slate-200',
  argent: 'border-t-blue-400',
  or: 'border-t-orange-400',
  cooperative: 'border-t-blue-500',
  federation: 'border-t-purple-400',
  institutionnel: 'border-t-emerald-400',
};

export function PlansQuotasTab({
  plans,
  quotas,
  features,
  activeSubTab,
  onSubTabChange,
  onTogglePlan,
  onEditPlan,
  onAddPlan,
  onToggleFeature,
  onUpdateQuota,
}: PlansQuotasTabProps) {
  const stats = {
    totalAbonnes: plans.reduce((sum, p) => sum + p.abonnes, 0),
    revenusMensuels: plans.reduce((sum, p) => sum + (p.prix ? p.prix * p.abonnes : 0), 0),
    plansOr: plans.find(p => p.type === 'or')?.abonnes || 0,
    institutionnels: plans.find(p => p.type === 'institutionnel')?.abonnes || 0,
  };

  // Section Quotas
  if (activeSubTab === 'quotas') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Quota
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Module
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Basic
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Argent
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Or
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Institutionnel
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {quotas.map((quota) => (
                  <tr key={quota.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {quotaLabels[quota.type]}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {moduleLabels[quota.module]}
                      </span>
                    </td>
                    {(['basic', 'argent', 'or', 'institutionnel'] as const).map((planType) => {
                      const value = quota[planType];
                      const isUnlimited = value === 'illimite';
                      return (
                        <td key={planType} className="px-6 py-4 whitespace-nowrap text-center">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              isUnlimited
                                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isUnlimited ? 'Illimité' : value}
                          </Badge>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Section Fonctionnalités
  if (activeSubTab === 'fonctionnalites') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Fonctionnalité
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Basic
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Argent
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Or
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                    Institutionnel
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {features.map((feature) => (
                  <tr key={feature.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {featureLabels[feature.type]}
                      </div>
                    </td>
                    {(['basic', 'argent', 'or', 'institutionnel'] as const).map((planType) => (
                      <td key={planType} className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => onToggleFeature(feature.id, planType)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            feature[planType]
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              feature[planType] ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Section Plans (défaut)

  return (
    <div className="space-y-6">
      {/* Section Plans & Quotas */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                Plans & Quotas
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Gérez les plans d'abonnement et leurs quotas
              </p>
            </div>
            <Button onClick={onAddPlan} variant="primary" className="gap-2">
              <Plus className="h-4 w-4" />
              Nouveau plan
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.totalAbonnes}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Total abonnés</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center gap-3">
                <DollarSign className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {(stats.revenusMensuels / 1000000).toFixed(1)}M XOF
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Revenus mensuels</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center gap-3">
                <Crown className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.plansOr}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Plans Or</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.institutionnels}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Institutionnels</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="flex gap-2">
            {(['plans', 'quotas', 'fonctionnalites'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => onSubTabChange(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeSubTab === tab
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                {tab === 'plans' ? 'Plans' : tab === 'quotas' ? 'Quotas' : 'Fonctionnalités'}
              </button>
            ))}
          </div>
        </div>

        {/* Plan Cards */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => {
              const isPremium = plan.type === 'or' || plan.type === 'institutionnel';
              const isPopular = plan.type === 'or';
              return (
              <div
                key={plan.id}
                className={`group relative rounded-xl border-t-4 border ${planBorderColors[plan.type]} border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden ${
                  isPremium ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
                } ${
                  plan.type === 'or' ? 'ring-orange-200 dark:ring-orange-900/50' : 
                  plan.type === 'institutionnel' ? 'ring-emerald-200 dark:ring-emerald-900/50' : ''
                }`}
              >
                {/* Badge POPULAIRE pour le plan Or */}
                {isPopular && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg">
                      POPULAIRE
                    </span>
                  </div>
                )}

                {/* Toggle */}
                <div className="absolute top-4 right-4 z-10">
                  <button
                    onClick={() => onTogglePlan(plan.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200 ${
                      plan.actif
                        ? 'bg-emerald-600 dark:bg-emerald-500 shadow-md'
                        : 'bg-slate-200 dark:bg-slate-700'
                    } hover:scale-105`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                        plan.actif ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Crown icon for Or plan */}
                {plan.type === 'or' && (
                  <div className="absolute top-16 left-4 z-10">
                    <div className="p-2 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 shadow-lg">
                      <Crown className="h-5 w-5 text-white" />
                    </div>
                  </div>
                )}

                <div className={`p-6 ${isPopular ? 'pt-16' : 'pt-12'}`}>
                  <h3 className={`text-lg font-bold mb-2 ${
                    isPremium 
                      ? 'bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}>
                    {planLabels[plan.type]}
                  </h3>
                  <div className="mb-4">
                    <div className={`text-2xl font-bold ${
                      isPremium 
                        ? 'bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}>
                      {plan.prix === 0 ? 'Gratuit' : `${plan.prix.toLocaleString()} XOF`}
                    </div>
                    {plan.prix > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        / mois
                      </p>
                    )}
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {plan.abonnes} abonnés
                    </p>
                  </div>

                  <div className="space-y-2 mb-4 max-h-[400px] overflow-y-auto">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Fonctionnalités incluses ({plan.fonctionnalites.length})
                    </p>
                    <div className="space-y-1.5 pr-2">
                      {plan.fonctionnalites.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Check className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className={`w-full gap-2 transition-all duration-200 ${
                      isPremium 
                        ? 'hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 dark:hover:from-orange-900/20 dark:hover:to-amber-900/20 hover:border-orange-300 dark:hover:border-orange-700'
                        : 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-300 dark:hover:border-emerald-700'
                    }`}
                    onClick={() => onEditPlan(plan)}
                  >
                    <Edit2 className="h-4 w-4" />
                    Modifier
                  </Button>
                </div>
              </div>
            );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}


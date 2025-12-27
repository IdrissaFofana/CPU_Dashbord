'use client';

/**
 * Composant pour afficher les statistiques KYC
 */

import { TrendingUp } from 'lucide-react';
import type { KYCRequest } from '@/app/(app)/kyc-conformite/data';

interface KYCStatsCardsProps {
  stats: {
    total: number;
    enAttente: number;
    enRevue: number;
    approuve: number;
    rejete: number;
    moyenneScore: number;
  };
  kycStats: {
    prioriteHaute: number;
  };
}

export function KYCStatsCards({ stats, kycStats }: KYCStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{stats.total}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Total</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">{stats.enAttente}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">En attente</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">{stats.enRevue}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">En revue</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">{stats.approuve}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Approuvées</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">{stats.rejete}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Rejetées</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">{kycStats.prioriteHaute}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Priorité haute</div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex items-center gap-1">
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.moyenneScore}%</div>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Score moyen</div>
      </div>
    </div>
  );
}


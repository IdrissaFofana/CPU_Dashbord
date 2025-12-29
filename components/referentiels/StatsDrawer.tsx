'use client';

import { BarChart3, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';

interface StatsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stats: {
    total: number;
    actifs: number;
    inactifs: number;
    createdThisMonth: number;
    updatedThisMonth: number;
  };
  type: string;
}

export function StatsDrawer({ isOpen, onClose, stats, type }: StatsDrawerProps) {
  const activePercentage = stats.total > 0 ? Math.round((stats.actifs / stats.total) * 100) : 0;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={`Statistiques - ${type}`} size="md">
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-4 w-4 text-slate-500" />
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Total</p>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</p>
          </div>
          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Actifs</p>
            </div>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.actifs}</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{activePercentage}%</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-slate-500" />
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Inactifs</p>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.inactifs}</p>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-4 w-4 text-blue-500" />
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Créés ce mois</p>
            </div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.createdThisMonth}</p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
            Modifiés ce mois
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.updatedThisMonth}</p>
        </div>
      </div>
    </Drawer>
  );
}


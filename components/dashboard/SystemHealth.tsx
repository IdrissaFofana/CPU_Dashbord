'use client';

import { TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { mockSystemMetrics } from './data';

export interface SystemMetric {
  label: string;
  value: string | number;
  status: 'good' | 'warning' | 'error';
  progress?: number; // 0-100
}

interface SystemHealthProps {
  metrics?: SystemMetric[];
  uptime?: number;
  activeIncidents?: number;
  status?: 'attention' | 'normal';
  loading?: boolean;
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'good':
      return 'bg-emerald-500';
    case 'warning':
      return 'bg-orange-500';
    case 'error':
      return 'bg-red-500';
    default:
      return 'bg-slate-500';
  }
};

const getStatusTextColor = (status: string): string => {
  switch (status) {
    case 'good':
      return 'text-emerald-600';
    case 'warning':
      return 'text-orange-600';
    case 'error':
      return 'text-red-600';
    default:
      return 'text-slate-600';
  }
};

export const SystemHealth = ({
  metrics = mockSystemMetrics,
  uptime = 99.9,
  activeIncidents = 0,
  status = 'normal',
  loading = false,
}: SystemHealthProps) => {
  if (loading) {
    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
        <div className="text-center text-sm text-slate-500 dark:text-slate-400">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">Santé Système</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Métriques temps réel</p>
        </div>
        {status === 'attention' && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            <span>Attention</span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* Métriques avec barres de progression */}
        <div className="space-y-3">
          {metrics.map((metric, index) => {
            const statusDarkColor = metric.status === 'good' ? 'text-emerald-400' : metric.status === 'warning' ? 'text-orange-400' : 'text-red-400';
            const statusDarkBg = metric.status === 'good' ? 'bg-emerald-500' : metric.status === 'warning' ? 'bg-orange-500' : 'bg-red-500';
            return (
              <div key={index}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{metric.label}</span>
                  <span className={`text-xs font-semibold ${getStatusTextColor(metric.status)} ${statusDarkColor}`}>
                    {metric.value}
                  </span>
                </div>
                {metric.progress !== undefined && (
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getStatusColor(metric.status)} ${statusDarkBg} transition-all duration-300`}
                      style={{ width: `${Math.min(metric.progress, 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Métriques principales */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{uptime}%</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Uptime 30j</p>
          </div>
          <div>
            <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{activeIncidents}</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Incidents actifs</p>
          </div>
        </div>
      </div>
    </div>
  );
};


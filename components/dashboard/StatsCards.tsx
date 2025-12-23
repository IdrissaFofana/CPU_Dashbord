'use client';

import { TrendingUp } from 'lucide-react';

export interface StatCardProps {
  /**
   * Valeur principale à afficher
   */
  value: string | number;
  
  /**
   * Label sous la valeur
   */
  label: string;
  
  /**
   * Afficher une icône de tendance (graphique vert)
   */
  showTrend?: boolean;
  
  /**
   * Classe CSS supplémentaire
   */
  className?: string;
}

export const StatCard = ({ value, label, showTrend = false, className = '' }: StatCardProps) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        {showTrend && (
          <svg 
            className="h-4 w-4 text-emerald-600 dark:text-emerald-400" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M3 13l4-4 4 4 6-6 3 3v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6z" 
            />
          </svg>
        )}
        <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </span>
      </div>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center font-normal">
        {label}
      </p>
    </div>
  );
};

export interface StatsCardsProps {
  /**
   * Données des statistiques
   */
  stats: StatCardProps[];
  
  /**
   * Classe CSS supplémentaire
   */
  className?: string;
}

export const StatsCards = ({ stats, className = '' }: StatsCardsProps) => {
  return (
    <div className={`rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 sm:p-5 lg:p-6 ${className}`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {stats.map((stat, index) => (
          <StatCard
            key={index}
            value={stat.value}
            label={stat.label}
            showTrend={stat.showTrend}
          />
        ))}
      </div>
    </div>
  );
};


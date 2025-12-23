'use client';

import { ComponentType } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface CardKPIProps {
  /**
   * Titre de la carte
   */
  title: string;
  
  /**
   * Valeur principale à afficher
   */
  value: string | number;
  
  /**
   * Texte descriptif sous la valeur
   */
  description?: string;
  
  /**
   * Pourcentage de changement (positif ou négatif)
   */
  trend?: {
    value: number;
    label?: string;
    isPositive?: boolean;
  };
  
  /**
   * Icône à afficher en haut à droite
   */
  icon?: ComponentType<{ className?: string }>;
  
  /**
   * Couleur de l'icône (bg-{color}-100)
   */
  iconColor?: 'green' | 'orange' | 'gray' | 'blue' | 'purple';
  
  /**
   * Couleur de fond de la carte
   */
  backgroundColor?: 'white' | 'green' | 'orange';
  
  /**
   * Classe CSS supplémentaire
   */
  className?: string;
}

export const CardKPI = ({
  title,
  value,
  description,
  trend,
  icon: Icon,
  iconColor = 'gray',
  backgroundColor = 'white',
  className = '',
}: CardKPIProps) => {
  const iconBgColors = {
    green: 'bg-emerald-100 dark:bg-emerald-900/30',
    orange: 'bg-amber-100 dark:bg-amber-900/30',
    gray: 'bg-slate-100 dark:bg-slate-800/50',
    blue: 'bg-blue-100 dark:bg-blue-900/30',
    purple: 'bg-purple-100 dark:bg-purple-900/30',
  };

  const iconTextColors = {
    green: 'text-emerald-700 dark:text-emerald-400',
    orange: 'text-amber-700 dark:text-amber-400',
    gray: 'text-slate-700 dark:text-slate-300',
    blue: 'text-blue-700 dark:text-blue-400',
    purple: 'text-purple-700 dark:text-purple-400',
  };

  const cardBgColors = {
    white: 'bg-white dark:bg-slate-900/50',
    green: 'bg-emerald-50/30 dark:bg-emerald-950/40',
    orange: 'bg-amber-50/30 dark:bg-amber-950/40',
  };

  const iconColorClass = iconBgColors[iconColor] || iconBgColors.gray;
  const iconTextClass = iconTextColors[iconColor] || iconTextColors.gray;
  const cardBgClass = cardBgColors[backgroundColor] || cardBgColors.white;
  const isPositiveTrend = trend?.isPositive !== undefined ? trend.isPositive : (trend?.value ?? 0) >= 0;
  const trendColor = isPositiveTrend ? 'text-emerald-600' : 'text-red-600';

  return (
    <article
      className={`group relative rounded-xl border border-slate-200/60 dark:border-slate-800/60 ${cardBgClass} p-4 sm:p-5 transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-lg ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 tracking-wide uppercase">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-none tracking-tight">
            {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg ${iconColorClass} flex-shrink-0 transition-colors duration-200`}>
            <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${iconTextClass}`} />
          </div>
        )}
      </div>

      {description && (
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-1 font-normal">
          {description}
        </p>
      )}

      {trend && (
        <div className="flex items-center gap-1.5 pt-1">
          {isPositiveTrend ? (
            <TrendingUp className={`h-3.5 w-3.5 ${trendColor} dark:text-emerald-400 flex-shrink-0`} strokeWidth={2.5} />
          ) : (
            <TrendingDown className={`h-3.5 w-3.5 ${trendColor} dark:text-red-400 flex-shrink-0`} strokeWidth={2.5} />
          )}
          <span className={`text-xs font-semibold ${trendColor} ${isPositiveTrend ? 'dark:text-emerald-400' : 'dark:text-red-400'} tracking-tight`}>
            {isPositiveTrend ? '+' : ''}{trend.value.toFixed(1)}%
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">
            {trend.label || 'vs mois dernier'}
          </span>
        </div>
      )}
    </article>
  );
};


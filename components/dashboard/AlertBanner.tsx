'use client';

import { AlertCircle, ChevronRight } from 'lucide-react';

export interface AlertItem {
  /**
   * Texte de l'alerte
   */
  text: string;
}

export interface AlertBannerProps {
  /**
   * Nombre total d'alertes critiques
   */
  count: number;
  
  /**
   * Liste des alertes détaillées
   */
  alerts: AlertItem[];
  
  /**
   * Fonction appelée au clic sur "Voir les alertes"
   */
  onViewAlerts?: () => void;
  
  /**
   * Classe CSS supplémentaire
   */
  className?: string;
}

export const AlertBanner = ({
  count,
  alerts,
  onViewAlerts,
  className = '',
}: AlertBannerProps) => {
  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 rounded-lg border border-red-200 dark:border-red-800/50 bg-pink-50 dark:bg-red-950/30 p-4 ${className}`}
    >
      {/* Icône d'alerte - Carrée avec coins arrondis */}
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-pink-100 dark:bg-red-900/40">
        <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-red-500 dark:border-red-600 bg-pink-50 dark:bg-red-950/20">
          <span className="text-lg font-bold text-red-600 dark:text-red-400 leading-none">!</span>
        </div>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 w-full">
        <div className="flex-1 min-w-0">
          {/* Message principal */}
          <h3 className="text-sm sm:text-base font-bold text-red-600 dark:text-red-400 mb-0.5">
            {count} alerte{count > 1 ? 's' : ''} critique{count > 1 ? 's' : ''}
          </h3>

          {/* Détails des alertes - Sur une seule ligne */}
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 sm:line-clamp-none">
            {alerts.map((alert, index) => (
              <span key={index}>
                {alert.text}
                {index < alerts.length - 1 && <span className="mx-2 text-slate-400 dark:text-slate-500">•</span>}
              </span>
            ))}
          </p>
        </div>

        {/* Lien "Voir les alertes" */}
        {onViewAlerts && (
          <button
            onClick={onViewAlerts}
            className="flex items-center gap-1 text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors flex-shrink-0 self-start sm:self-center cursor-pointer"
          >
            Voir les alertes
            <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        )}
      </div>
    </div>
  );
};


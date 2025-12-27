'use client';

/**
 * Skeleton loader pour la page Référentiels
 */

import { Skeleton } from '@/components/ui/Skeleton';

export function ReferentielsSkeleton() {
  return (
    <div className="space-y-6" role="main" aria-label="Chargement Référentiels">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <Skeleton variant="text" width={200} height={32} className="mb-2" />
          <Skeleton variant="text" width={350} height={16} />
        </div>
        <Skeleton variant="text" width={120} height={40} />
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-3 sm:p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
            <Skeleton variant="text" width={60} height={20} className="mb-2" />
            <Skeleton variant="text" width={40} height={28} className="mb-1" />
            <Skeleton variant="text" width={80} height={12} />
          </div>
        ))}
      </div>

      {/* Barre de recherche */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Skeleton variant="text" width="100%" height={40} className="sm:flex-1" />
        <Skeleton variant="text" width={100} height={40} />
      </div>

      {/* Contenu */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
        <div className="p-4 sm:p-6">
          <Skeleton variant="text" width="100%" height={200} />
        </div>
      </div>
    </div>
  );
}


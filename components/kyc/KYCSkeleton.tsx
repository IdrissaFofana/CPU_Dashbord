'use client';

/**
 * Skeleton loader pour la page KYC
 */

import { Skeleton } from '@/components/ui/Skeleton';

export function KYCSkeleton() {
  return (
    <div className="space-y-6" role="main" aria-label="Chargement KYC & Conformité">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <Skeleton variant="text" width={200} height={32} className="mb-2" />
          <Skeleton variant="text" width={350} height={16} />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton variant="text" width={100} height={32} />
          <Skeleton variant="text" width={100} height={32} />
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <Skeleton variant="text" width={60} height={32} className="mb-2" />
            <Skeleton variant="text" width={80} height={14} />
          </div>
        ))}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Skeleton variant="text" width="100%" height={40} className="sm:flex-1" />
        <Skeleton variant="text" width={100} height={40} />
        <Skeleton variant="text" width={100} height={40} />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* En-tête du tableau */}
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} variant="text" width={100} height={16} />
            ))}
          </div>
        </div>
        {/* Lignes */}
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="border-b border-slate-100 dark:border-slate-800 p-4">
            <div className="flex items-center gap-4">
              <Skeleton variant="text" width={120} height={16} />
              <Skeleton variant="text" width={200} height={16} />
              <Skeleton variant="text" width={100} height={24} />
              <Skeleton variant="text" width={80} height={24} />
              <Skeleton variant="text" width={100} height={24} />
              <Skeleton variant="text" width={80} height={24} />
              <Skeleton variant="text" width={60} height={24} />
              <Skeleton variant="text" width={100} height={16} />
              <Skeleton variant="text" width={120} height={32} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


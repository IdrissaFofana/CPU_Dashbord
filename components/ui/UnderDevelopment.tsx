'use client';

import { Construction, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

export interface UnderDevelopmentProps {
  /**
   * Titre de la page
   */
  title: string;
  
  /**
   * Description optionnelle
   */
  description?: string;
  
  /**
   * Icône de la page
   */
  icon?: LucideIcon;
  
  /**
   * Classe CSS supplémentaire
   */
  className?: string;
}

export const UnderDevelopment = ({
  title,
  description,
  icon: Icon,
  className = '',
}: UnderDevelopmentProps) => {
  return (
    <div className={`flex flex-col items-center justify-center min-h-[60vh] px-4 ${className}`}>
      {/* Icône principale */}
      <div className="relative mb-8">
        <div className="flex h-24 w-24 sm:h-32 sm:w-32 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/30 dark:to-emerald-800/20">
          {Icon ? (
            <Icon className="h-12 w-12 sm:h-16 sm:w-16 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
          ) : (
            <Construction className="h-12 w-12 sm:h-16 sm:w-16 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
          )}
        </div>
        {/* Badge en construction */}
        <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 dark:bg-amber-600 shadow-lg">
          <Construction className="h-5 w-5 text-white" strokeWidth={2} />
        </div>
      </div>

      {/* Titre */}
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 text-center mb-3">
        {title}
      </h1>

      {/* Message en développement */}
      <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-900/30 px-4 py-2 mb-4">
        <div className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse" />
        <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
          En cours de développement
        </span>
      </div>

      {/* Description */}
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 text-center max-w-md mb-8">
        {description || 'Cette fonctionnalité est actuellement en cours de développement. Elle sera disponible prochainement.'}
      </p>

      {/* Bouton retour */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 dark:bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 dark:hover:bg-emerald-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour au Cockpit
      </Link>

      {/* Décorations */}
      <div className="mt-12 flex items-center gap-3 text-slate-400 dark:text-slate-600">
        <div className="h-px w-8 bg-current" />
        <span className="text-xs">CPU-PME</span>
        <div className="h-px w-8 bg-current" />
      </div>
    </div>
  );
};


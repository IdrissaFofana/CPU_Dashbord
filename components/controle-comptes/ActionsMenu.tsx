'use client';

import {
  Building2,
  CreditCard,
  UserCheck,
  AlertTriangle,
  Ban,
  RefreshCw,
  GitMerge,
  MoreVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ActionsMenuProps {
  onChangerAffiliation: () => void;
  onChangerAbonnement: () => void;
  onChangerStatut: () => void;
  onSanctions: () => void;
  onBannir: () => void;
  onRecalculerDroits: () => void;
  onFusionnerDoublons: () => void;
}

export const ActionsMenu = ({
  onChangerAffiliation,
  onChangerAbonnement,
  onChangerStatut,
  onSanctions,
  onBannir,
  onRecalculerDroits,
  onFusionnerDoublons,
}: ActionsMenuProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700"
        onClick={onChangerAffiliation}
      >
        <Building2 className="h-5 w-5 mb-2 text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-semibold text-left">Changer affiliation</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Coop/Fédération</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-300 dark:hover:border-emerald-700"
        onClick={onChangerAbonnement}
      >
        <CreditCard className="h-5 w-5 mb-2 text-emerald-600 dark:text-emerald-400" />
        <span className="text-sm font-semibold text-left">Changer abonnement</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Upgrade/Downgrade</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-amber-50 dark:hover:bg-amber-900/20 hover:border-amber-300 dark:hover:border-amber-700"
        onClick={onChangerStatut}
      >
        <UserCheck className="h-5 w-5 mb-2 text-amber-600 dark:text-amber-400" />
        <span className="text-sm font-semibold text-left">Changer statut</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Active/Suspendu/Banni</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-orange-50 dark:hover:bg-orange-900/20 hover:border-orange-300 dark:hover:border-orange-700"
        onClick={onSanctions}
      >
        <AlertTriangle className="h-5 w-5 mb-2 text-orange-600 dark:text-orange-400" />
        <span className="text-sm font-semibold text-left">Sanctions</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Restrictions modules</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 dark:hover:border-red-700"
        onClick={onBannir}
      >
        <Ban className="h-5 w-5 mb-2 text-red-600 dark:text-red-400" />
        <span className="text-sm font-semibold text-left">Bannir</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Double-approbation</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 dark:hover:border-purple-700"
        onClick={onRecalculerDroits}
      >
        <RefreshCw className="h-5 w-5 mb-2 text-purple-600 dark:text-purple-400" />
        <span className="text-sm font-semibold text-left">Recalculer droits</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Modules & Quotas</span>
      </Button>

      <Button
        variant="outline"
        className="flex flex-col items-start h-auto py-4 px-4 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
        onClick={onFusionnerDoublons}
      >
        <GitMerge className="h-5 w-5 mb-2 text-slate-600 dark:text-slate-400" />
        <span className="text-sm font-semibold text-left">Fusionner doublons</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 text-left mt-1">Comptes similaires</span>
      </Button>
    </div>
  );
};


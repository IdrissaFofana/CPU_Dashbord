'use client';

import { Drawer } from '@/components/ui/Drawer';
import { CheckCircle2, Users, Building2, Crown, Sparkles, TrendingUp } from 'lucide-react';

interface PlansDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlansDrawer({ isOpen, onClose }: PlansDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Plans et Tarifs" size="xl">
      <div className="p-6 sm:p-8 space-y-12">
        {/* Plans Membres */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Plans Membres
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Pour les individus et entreprises
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {/* Plan Basic */}
            <div className="group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                  Basic
                </span>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">1 000</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">FCFA</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">/ mois</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  10 000 FCFA/an
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                  <span>Plan d'entrée</span>
                </div>
              </div>
            </div>

            {/* Plan Argent */}
            <div className="group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-slate-400 dark:hover:border-slate-600 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Argent
                </span>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">5 000</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">FCFA</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">/ mois</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  50 000 FCFA/an
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-slate-500" />
                  <span>Meilleur rapport qualité/prix</span>
                </div>
              </div>
            </div>

            {/* Plan Or - Mise en évidence */}
            <div className="group relative bg-gradient-to-br from-amber-50 via-amber-50/50 to-amber-100/30 dark:from-amber-950/40 dark:via-amber-950/30 dark:to-amber-900/20 rounded-xl border-2 border-amber-300 dark:border-amber-700 p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              {/* Badge Populaire */}
              <div className="absolute -top-3 right-4">
                <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-bold rounded-full bg-amber-500 text-white shadow-md">
                  POPULAIRE
                </span>
              </div>

              <div className="flex items-center justify-between mb-4 mt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-amber-200 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <Crown className="h-3.5 w-3.5" />
                  Or
                </span>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">10 000</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">FCFA</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">/ mois</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  100 000 FCFA/an
                </p>
              </div>

              <div className="pt-4 border-t border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400">
                  <Crown className="h-3.5 w-3.5" />
                  <span>Plan Premium</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white dark:bg-slate-900 px-4 text-sm text-slate-500 dark:text-slate-400">
              Plans Organisations
            </span>
          </div>
        </div>

        {/* Plans Organisations */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Plans Organisations
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Pour les coopératives, associations et fédérations
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Plan Coopérative / Association / GIE */}
            <div className="group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                  Coopérative / Association / GIE
                </span>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">17 500</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">FCFA</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">/ mois</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  210 000 FCFA/an
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                    Accès Basic inclus pour les membres
                  </p>
                </div>
              </div>
            </div>

            {/* Plan Fédération */}
            <div className="group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                  Fédération
                </span>
              </div>
              
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">30 000</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">FCFA</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">/ mois</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  360 000 FCFA/an
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                    Accès Basic inclus pour les membres
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}


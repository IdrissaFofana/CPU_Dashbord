'use client';

/**
 * Page principale du Cockpit - Dashboard Super Admin Global
 * Vue système globale du Hub CPU-PME avec tous les KPIs, alertes et actions
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { SkeletonDashboard } from '@/components/ui/Skeleton';
import { CardKPI } from '@/components/ui/CardKPI';
import { ActionCenter, SystemHealth, RecentActivity, StatsCards, AlertBanner } from '@/components';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { ToastContainer } from '@/components/ui/Toast';
import { useUsers } from '@/hooks/users';
import { useAuth } from '@/hooks/auth';
import { mockKPIData, mockAlerts, mockStatsCards } from '@/components/dashboard/data';
import { UniversalSearch, type SearchResult } from '@/components/dashboard/UniversalSearch';
import { ImpersonateMode, ImpersonateBanner } from '@/components/dashboard/ImpersonateMode';
import { useImpersonation } from '@/hooks/dashboard/useImpersonation';
import { useSearch } from '@/hooks/dashboard/useSearch';
import { useToast } from '@/hooks/dashboard/useToast';
import { useRefresh } from '@/hooks/dashboard/useRefresh';
import { RefreshCw, Download, Filter } from 'lucide-react';

// Types TypeScript
interface DashboardState {
  hasLoaded: boolean;
  isAlertsDrawerOpen: boolean;
  isImpersonateOpen: boolean;
  isLoadingKPIs: boolean;
  isLoadingActionCenter: boolean;
  error: string | null;
}

interface CustomEventMap {
  openUniversalSearch: CustomEvent;
  openImpersonate: CustomEvent;
}

declare global {
  interface WindowEventMap extends CustomEventMap {}
}

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { users, isLoadingUsers, fetchUsers } = useUsers();
  
  // Hooks personnalisés
  const { isSearchOpen, openSearch, closeSearch } = useSearch();
  const { 
    isImpersonating, 
    impersonateUser, 
    timeRemaining, 
    startImpersonation, 
    stopImpersonation,
    formatTimeRemaining 
  } = useImpersonation();
  const { toasts, showToast, removeToast } = useToast();

  // États locaux
  const [state, setState] = useState<DashboardState>({
    hasLoaded: false,
    isAlertsDrawerOpen: false,
    isImpersonateOpen: false,
    isLoadingKPIs: false,
    isLoadingActionCenter: false,
    error: null,
  });

  // Fonction de rafraîchissement des données
  const refreshData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoadingKPIs: true, isLoadingActionCenter: true, error: null }));
      await Promise.all([
        fetchUsers(),
        // Ici, vous pouvez ajouter d'autres appels API pour les KPIs, etc.
      ]);
      showToast('Données actualisées avec succès', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'actualisation des données';
      setState(prev => ({ ...prev, error: errorMessage }));
      showToast(errorMessage, 'error');
    } finally {
      setState(prev => ({ ...prev, isLoadingKPIs: false, isLoadingActionCenter: false }));
    }
  }, [fetchUsers, showToast]);

  const { lastUpdated, isRefreshing, refresh, formatLastUpdated } = useRefresh(refreshData);

  // Gestion de l'événement personnalisé pour ouvrir l'impersonation
  useEffect(() => {
    const handleOpenImpersonate = () => {
      setState(prev => ({ ...prev, isImpersonateOpen: true }));
    };

    window.addEventListener('openImpersonate', handleOpenImpersonate as EventListener);
    return () => {
      window.removeEventListener('openImpersonate', handleOpenImpersonate as EventListener);
    };
  }, []);

  // Charger les données au montage UNE SEULE FOIS et seulement si authentifié
  useEffect(() => {
    if (isAuthenticated && !state.hasLoaded && user) {
      setState(prev => ({ ...prev, hasLoaded: true }));
      
      // Charger les utilisateurs avec gestion d'erreur
      fetchUsers().catch((error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la récupération des utilisateurs';
        setState(prev => ({ ...prev, error: errorMessage }));
        showToast(errorMessage, 'error');
      });
    }
  }, [isAuthenticated, state.hasLoaded, user, fetchUsers, showToast]);

  // Mémoriser les KPIs pour éviter les re-renders inutiles
  const kpiData = useMemo(() => mockKPIData, []);

  // Mémoriser les alertes
  const alertsData = useMemo(() => mockAlerts, []);

  // Mémoriser les stats
  const statsData = useMemo(() => mockStatsCards, []);

  // Handler pour la sélection dans la recherche universelle
  const handleSearchSelect = useCallback((result: SearchResult) => {
    showToast(`Navigation vers ${result.type}: ${result.title}`, 'info');
    // Ici, vous pouvez ajouter la logique de navigation réelle
  }, [showToast]);

  // Handler pour démarrer l'impersonation avec validation
  const handleImpersonateStart = useCallback((userId: string, motif: string) => {
    if (!userId || !motif || motif.trim().length < 10) {
      showToast('Veuillez fournir un ID utilisateur valide et un motif d\'au moins 10 caractères', 'warning');
      return;
    }

    // Simuler la récupération des informations utilisateur
    const userName = 'Utilisateur Test'; // À remplacer par un appel API réel
    const userEmail = userId.includes('@') ? userId : `${userId}@cpupme.ci`;
    
    startImpersonation(userId, userName, userEmail);
    setState(prev => ({ ...prev, isImpersonateOpen: false }));
    showToast(`Impersonation démarrée pour ${userName}`, 'success');
  }, [startImpersonation, showToast]);

  // Handler pour arrêter l'impersonation
  const handleImpersonateStop = useCallback(() => {
    stopImpersonation();
    showToast('Impersonation arrêtée', 'info');
  }, [stopImpersonation, showToast]);

  // Handler pour exporter les données
  const handleExportData = useCallback((type: 'kpis' | 'alerts' | 'all') => {
    try {
      let data: any[] | { kpis: any[]; alerts: any[]; stats: any[] } = [];
      let filename = '';

      switch (type) {
        case 'kpis':
          data = kpiData;
          filename = 'cockpit-kpis.csv';
          break;
        case 'alerts':
          data = alertsData;
          filename = 'cockpit-alerts.csv';
          break;
        case 'all':
          data = { kpis: kpiData, alerts: alertsData, stats: statsData };
          filename = 'cockpit-complet.json';
          break;
      }

      if (type === 'all') {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // Export CSV - data est forcément un tableau ici
        const dataArray = data as any[];
        if (dataArray.length === 0) {
          showToast('Aucune donnée à exporter', 'warning');
          return;
        }
        const headers = Object.keys(dataArray[0] || {});
        const csv = [
          headers.join(','),
          ...dataArray.map(row => headers.map(header => {
            const value = (row as any)[header];
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
          }).join(','))
        ].join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }

      showToast(`Export ${type} réussi`, 'success');
    } catch (error) {
      showToast('Erreur lors de l\'export', 'error');
    }
  }, [kpiData, alertsData, statsData, showToast]);

  const isLoading = isLoadingUsers || state.isLoadingKPIs;

  if (isLoading && !state.hasLoaded) {
    return <SkeletonDashboard />;
  }

  return (
    <div className="space-y-6" role="main" aria-label="Tableau de bord Cockpit">
      {/* Bannière impersonation */}
      {isImpersonating && impersonateUser && (
        <ImpersonateBanner
          targetUser={impersonateUser}
          onStop={handleImpersonateStop}
          timeRemaining={timeRemaining}
        />
      )}

      {/* En-tête du dashboard */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Cockpit</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Vue système globale du Hub CPU-PME
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span 
              className={`h-2 w-2 rounded-full ${state.error ? 'bg-red-500' : 'bg-emerald-500'}`}
              aria-label={state.error ? 'Erreur' : 'Système opérationnel'}
            />
            <span className="hidden sm:inline" aria-live="polite" aria-atomic="true">
              Dernière mise à jour: {formatLastUpdated()}
            </span>
            <span className="sm:hidden" aria-live="polite" aria-atomic="true">
              {formatLastUpdated()}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={isRefreshing}
            className="gap-2"
            aria-label="Actualiser les données"
            title="Actualiser les données"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Actualiser</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportData('all')}
            className="gap-2"
            aria-label="Exporter les données"
            title="Exporter les données"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Exporter</span>
          </Button>
        </div>
      </header>

      {/* Message d'erreur */}
      {state.error && (
        <div 
          className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4"
          role="alert"
          aria-live="assertive"
        >
          <p className="text-sm text-red-700 dark:text-red-400">{state.error}</p>
        </div>
      )}

      {/* Grille des KPI */}
      <section 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        aria-label="Indicateurs de performance clés"
      >
        {state.isLoadingKPIs ? (
          <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400">
            Chargement des KPIs...
          </div>
        ) : (
          kpiData.map((kpi, index) => (
            <CardKPI
              key={`kpi-${index}`}
              title={kpi.title}
              value={kpi.value}
              description={kpi.description}
              trend={kpi.trend}
              icon={kpi.icon}
              iconColor={kpi.iconColor}
              backgroundColor={kpi.backgroundColor}
            />
          ))
        )}
      </section>

      {/* Bannière d'alertes critiques */}
      <AlertBanner
        count={alertsData.length}
        alerts={alertsData.map(alert => ({ text: alert.text }))}
        onViewAlerts={() => setState(prev => ({ ...prev, isAlertsDrawerOpen: true }))}
      />

      {/* Panneaux d'information */}
      <section 
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        aria-label="Panneaux d'information"
      >
        {/* Action Center - Prend 2 colonnes */}
        <div className="lg:col-span-2 space-y-2">
          {state.isLoadingActionCenter ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              Chargement de l'Action Center...
            </div>
          ) : (
            <>
              <ActionCenter />
              <StatsCards stats={statsData} />
            </>
          )}
        </div>

        {/* Colonne droite - SystemHealth et RecentActivity */}
        <div className="space-y-4">
          <SystemHealth />
          <RecentActivity />
        </div>
      </section>

      {/* Drawer des alertes */}
      <Drawer
        isOpen={state.isAlertsDrawerOpen}
        onClose={() => setState(prev => ({ ...prev, isAlertsDrawerOpen: false }))}
        title="Alertes Critiques"
        size="md"
        resizable={true}
      >
        <div className="p-4 sm:p-6">
          <div className="space-y-4" role="list" aria-label="Liste des alertes critiques">
            {alertsData.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-lg border border-red-200 dark:border-red-800 bg-pink-50 dark:bg-pink-900/20 p-4"
                role="listitem"
              >
                <div 
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-900/40"
                  aria-hidden="true"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-red-500 dark:border-red-600 bg-pink-50 dark:bg-pink-900/20">
                    <span className="text-sm font-bold text-red-600 dark:text-red-400 leading-none">!</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{alert.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Drawer>

      {/* Recherche universelle */}
      <UniversalSearch
        isOpen={isSearchOpen}
        onClose={closeSearch}
        onSelect={handleSearchSelect}
      />

      {/* Mode Impersonate */}
      {user && (
        <ImpersonateMode
          isOpen={state.isImpersonateOpen}
          onClose={() => setState(prev => ({ ...prev, isImpersonateOpen: false }))}
          onStart={handleImpersonateStart}
          currentUser={{
            id: user.id || '',
            name: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email || 'Admin',
            role: user.role || 'admin',
          }}
        />
      )}

      {/* Container des toasts */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}
    </div>
  );
};

export default DashboardPage;

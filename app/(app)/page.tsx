'use client';

import { useState, useEffect } from 'react';
import { SkeletonDashboard, SkeletonStats } from '@/components/ui/Skeleton';
import { CardKPI } from '@/components/ui/CardKPI';
import { ActionCenter, SystemHealth, RecentActivity, StatsCards, AlertBanner } from '@/components';
import { Drawer } from '@/components/ui/Drawer';
import { useUsers } from '@/hooks/users';
import { useAuth } from '@/hooks/auth';
import { mockKPIData, mockAlerts, mockStatsCards } from '@/components/dashboard/data';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { users, isLoadingUsers, fetchUsers } = useUsers();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isAlertsDrawerOpen, setIsAlertsDrawerOpen] = useState(false);
  
  const isLoading = isLoadingUsers;

  // Charger les données au montage UNE SEULE FOIS et seulement si authentifié
  useEffect(() => {
    if (isAuthenticated && !hasLoaded && user) {
      setHasLoaded(true);
      
      // Charger les utilisateurs
      fetchUsers().catch((error: unknown) => {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
      });
    }
  }, [isAuthenticated, hasLoaded, user, fetchUsers]);

  if (isLoading) {
    return <SkeletonDashboard />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête du dashboard */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Cockpit</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Vue système globale du Hub CPU-PME</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          <span className="hidden sm:inline">Dernière mise à jour: il y a 2 min</span>
          <span className="sm:hidden">Il y a 2 min</span>
        </div>
      </div>

      {/* Bannière d'alertes critiques */}
      <AlertBanner
        count={mockAlerts.length}
        alerts={mockAlerts.map(alert => ({ text: alert.text }))}
        onViewAlerts={() => setIsAlertsDrawerOpen(true)}
      />

      {/* Grille des KPI */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mockKPIData.map((kpi, index) => (
          <CardKPI
            key={index}
            title={kpi.title}
            value={kpi.value}
            description={kpi.description}
            trend={kpi.trend}
            icon={kpi.icon}
            iconColor={kpi.iconColor}
            backgroundColor={kpi.backgroundColor}
          />
        ))}
      </section>

      {/* Panneaux d'information */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Action Center - Prend 2 colonnes */}
        <div className="lg:col-span-2 space-y-2">
          <ActionCenter />
          <StatsCards
            stats={mockStatsCards}
          />
          </div>

        {/* Colonne droite - SystemHealth et RecentActivity */}
        <div className="space-y-4">
          <SystemHealth />
          <RecentActivity />
        </div>
      </section>

      {/* Drawer des alertes */}
      <Drawer
        isOpen={isAlertsDrawerOpen}
        onClose={() => setIsAlertsDrawerOpen(false)}
        title="Alertes Critiques"
        size="md"
        resizable={true}
      >
        <div className="p-4 sm:p-6">
          <div className="space-y-4">
            {mockAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-lg border border-red-200 dark:border-red-800 bg-pink-50 dark:bg-pink-900/20 p-4"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-900/40">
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
    </div>
  );
};

export default DashboardPage;


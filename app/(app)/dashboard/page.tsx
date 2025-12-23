'use client';

import { useState, useEffect } from 'react';
import { Skeleton, SkeletonStats } from '@/components/ui/Skeleton';
import { CardKPI } from '@/components/ui/CardKPI';
import { ActionCenter, SystemHealth, RecentActivity, StatsCards, AlertBanner } from '@/components';
import { Drawer } from '@/components/ui/Drawer';
import { useUsers } from '@/hooks/users';
import { useAuth } from '@/hooks/auth';
import { Users, FileCheck, Wallet, Store, Briefcase, Box, GraduationCap, Tag } from 'lucide-react';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { users, isLoadingUsers, fetchUsers } = useUsers();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isAlertsDrawerOpen, setIsAlertsDrawerOpen] = useState(false);
  
  const isLoading = isLoadingUsers;

  // Données des alertes
  const alertsData = [
    { id: '1', text: '5 dossiers KYC dépassent le SLA', type: 'kyc' },
    { id: '2', text: '2 litiges non assignés', type: 'litige' },
    { id: '3', text: '1 incident paiement', type: 'paiement' },
  ];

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

  // Données mockées pour les KPI (à remplacer par de vraies données plus tard)
  const kpiData = [
    {
      title: 'Membres',
      value: 12847,
      description: '4,521 actifs ce mois',
      trend: { value: 8.2, label: 'vs mois dernier', isPositive: true },
      icon: Users,
      iconColor: 'green' as const,
      backgroundColor: 'green' as const,
    },
    {
      title: 'KYC en attente',
      value: 47,
      description: '12 SLA dépassés',
      trend: { value: -15, label: 'vs semaine', isPositive: false },
      icon: FileCheck,
      iconColor: 'orange' as const,
      backgroundColor: 'orange' as const,
    },
    {
      title: 'Revenus du mois',
      value: '156.2M',
      description: 'FCFA - Abonnements + Marketplace',
      trend: { value: 23.5, label: 'vs mois dernier', isPositive: true },
      icon: Wallet,
      iconColor: 'green' as const,
      backgroundColor: 'green' as const,
    },
    {
      title: 'GMV Marketplace',
      value: '892.4M',
      description: 'FCFA - 2,341 transactions',
      trend: { value: 12.8, label: 'vs mois dernier', isPositive: true },
      icon: Store,
      iconColor: 'orange' as const,
      backgroundColor: 'orange' as const,
    },
    {
      title: 'Appels d\'Offres',
      value: 89,
      description: '23 en cours d\'attribution',
      trend: { value: 5.3, label: 'vs mois dernier', isPositive: true },
      icon: Briefcase,
      iconColor: 'gray' as const,
      backgroundColor: 'white' as const,
    },
    {
      title: 'Incubateur',
      value: 156,
      description: 'Projets actifs - 4 cohortes',
      trend: { value: 18, label: 'nouvelles candidatures', isPositive: true },
      icon: Box,
      iconColor: 'gray' as const,
      backgroundColor: 'white' as const,
    },
    {
      title: 'Formations',
      value: 2847,
      description: 'Inscriptions actives',
      trend: { value: 32.1, label: 'vs mois dernier', isPositive: true },
      icon: GraduationCap,
      iconColor: 'gray' as const,
      backgroundColor: 'white' as const,
    },
    {
      title: 'Labels Made in CI',
      value: 234,
      description: '18 audits en cours',
      trend: { value: 4.5, label: 'nouveaux ce mois', isPositive: true },
      icon: Tag,
      iconColor: 'gray' as const,
      backgroundColor: 'white' as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête du dashboard */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Cockpit</h1>
          <p className="text-sm text-slate-500 mt-1">Vue système globale du Hub CPU-PME</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>Dernière mise à jour: il y a 2 min</span>
        </div>
      </div>

      {/* Bannière d'alertes critiques */}
      <AlertBanner
        count={3}
        alerts={[
          { text: '5 dossiers KYC dépassent le SLA' },
          { text: '2 litiges non assignés' },
          { text: '1 incident paiement' },
        ]}
        onViewAlerts={() => setIsAlertsDrawerOpen(true)}
      />

      {/* Grille des KPI */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <SkeletonStats />
        ) : (
          kpiData.map((kpi, index) => (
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
          ))
        )}
      </section>

      {/* Panneaux d'information */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Action Center - Prend 2 colonnes */}
        <div className="lg:col-span-2 space-y-2">
          <ActionCenter />
          <StatsCards
            stats={[
              { value: '98.7%', label: 'Taux validation KYC', showTrend: true },
              { value: '4.8h', label: 'Temps moyen traitement' },
              { value: 1247, label: 'Actions ce mois' },
              { value: 14, label: 'Admins actifs' },
            ]}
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
        // resizable={true}
      >
        <div className="p-4 sm:p-6">
          <div className="space-y-4">
            {alertsData.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-pink-50 p-4"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-pink-100">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-red-500 bg-pink-50">
                    <span className="text-sm font-bold text-red-600 leading-none">!</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{alert.text}</p>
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

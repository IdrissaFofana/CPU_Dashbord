'use client';

import { useState, useEffect, useCallback } from 'react';
import { Skeleton, SkeletonStats } from '@/components/ui/Skeleton';
import { CardKPI } from '@/components/ui/CardKPI';
import { ActionCenter, SystemHealth, RecentActivity, StatsCards, AlertBanner } from '@/components';
import { Drawer } from '@/components/ui/Drawer';
import { useUsers } from '@/hooks/users';
import { useAuth } from '@/hooks/auth';
import { Users, FileCheck, Wallet, Store, Briefcase, Box, GraduationCap, Tag } from 'lucide-react';
import { UniversalSearch, type SearchResult } from '@/components/dashboard/UniversalSearch';
import { ImpersonateMode, ImpersonateBanner } from '@/components/dashboard/ImpersonateMode';
import { mockKPIData } from '@/components/dashboard/data';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { users, isLoadingUsers, fetchUsers } = useUsers();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isAlertsDrawerOpen, setIsAlertsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isImpersonateOpen, setIsImpersonateOpen] = useState(false);
  const [isImpersonating, setIsImpersonating] = useState(false);
  const [impersonateUser, setImpersonateUser] = useState<{ name: string; email: string } | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(7200); // 2h en secondes
  
  const isLoading = isLoadingUsers;

  // Gestion du raccourci clavier ⌘K et événements personnalisés
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        if (isSearchOpen) setIsSearchOpen(false);
        if (isImpersonateOpen) setIsImpersonateOpen(false);
      }
    };
    
    const handleOpenSearch = () => {
      setIsSearchOpen(true);
    };

    const handleOpenImpersonate = () => {
      setIsImpersonateOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('openUniversalSearch', handleOpenSearch);
    window.addEventListener('openImpersonate', handleOpenImpersonate);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('openUniversalSearch', handleOpenSearch);
      window.removeEventListener('openImpersonate', handleOpenImpersonate);
    };
  }, [isSearchOpen, isImpersonateOpen]);

  // Timer pour l'impersonation
  useEffect(() => {
    if (!isImpersonating) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setIsImpersonating(false);
          setImpersonateUser(null);
          return 7200;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isImpersonating]);

  const handleSearchSelect = useCallback((result: SearchResult) => {
    console.log('Résultat sélectionné:', result);
    // Ici on naviguerait vers la page correspondante
    // router.push(result.href || `/detail/${result.type}/${result.id}`);
  }, []);

  const handleImpersonateStart = useCallback((userId: string, motif: string) => {
    console.log('Démarrage impersonation:', { userId, motif });
    // Ici on appellerait l'API pour démarrer l'impersonation
    setIsImpersonating(true);
    setImpersonateUser({ name: 'Utilisateur Test', email: userId });
    setTimeRemaining(7200);
    setIsImpersonateOpen(false);
  }, []);

  const handleImpersonateStop = useCallback(() => {
    setIsImpersonating(false);
    setImpersonateUser(null);
    setTimeRemaining(7200);
  }, []);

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

  // Utiliser les KPIs depuis data.ts (inclut tous les nouveaux KPIs)
  const kpiData = mockKPIData;

  return (
    <div className="space-y-6">
      {/* Bannière impersonation */}
      {isImpersonating && impersonateUser && (
        <ImpersonateBanner
          targetUser={impersonateUser}
          onStop={handleImpersonateStop}
          timeRemaining={timeRemaining}
        />
      )}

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
        count={3}
        alerts={[
          { text: '5 dossiers KYC dépassent le SLA' },
          { text: '2 litiges non assignés' },
          { text: '1 incident paiement' },
        ]}
        onViewAlerts={() => setIsAlertsDrawerOpen(true)}
      />

      {/* Grille des KPI - Tous les KPIs incluant les nouveaux */}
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

      {/* Recherche universelle */}
      <UniversalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelect={handleSearchSelect}
      />

      {/* Mode Impersonate */}
      {user && (
        <ImpersonateMode
          isOpen={isImpersonateOpen}
          onClose={() => setIsImpersonateOpen(false)}
          onStart={handleImpersonateStart}
          currentUser={{
            id: user.id || '',
            name: user.name || (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email || 'Admin'),
            role: user.role || 'admin',
          }}
        />
      )}
    </div>
  );
};

export default DashboardPage;

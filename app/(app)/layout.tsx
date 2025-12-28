'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppShell } from '@/components';
import { useAuth } from '@/hooks';
import { sidebarItems, sidebarSections, sidebarBrand } from '@/lib/config/sidebar.config';

const getPageTitle = (pathname: string): string => {
  // Gérer les routes dynamiques
  if (pathname.startsWith('/pharmacies/')) {
    return 'Détails de la pharmacie';
  }
  if (pathname.startsWith('/fournisseurs/')) {
    return 'Détails du fournisseur';
  }
  if (pathname.startsWith('/produits/')) {
    return 'Détails du produit';
  }
  if (pathname.startsWith('/factures/')) {
    return 'Détails de la facture';
  }
  
  const titles: Record<string, string> = {
    '/': 'Cockpit',
    '/dashboard': 'Cockpit', // Pour la rétrocompatibilité
    '/controle-comptes': 'Contrôle Comptes',
    '/iam-securite': 'IAM & Sécurité',
    '/kyc-conformite': 'KYC & Conformité',
    '/referentiels': 'Référentiels',
    '/cms-site': 'CMS Site',
    '/gating-parametres': 'Gating & Paramètres',
    '/incubateur': 'Incubateur',
    '/marketplace': 'Marketplace',
    '/made-in-ci': 'Made in CI',
    '/appels-offres': 'Appels d\'Offres',
    '/financement': 'Financement',
    '/formation': 'Formation',
    '/evenements': 'Événements',
    '/data-hub': 'Data Hub',
    '/support-litiges': 'Support & Litiges',
    '/audit-historique': 'Audit & Historique',
    '/ops-sante': 'Ops & Santé',
  };
  return titles[pathname] || 'Dashboard';
};

const getPageSubtitle = (pathname: string): string => {
  // Gérer les routes dynamiques
  if (pathname.startsWith('/pharmacies/')) {
    return 'Informations détaillées et utilisateurs de la pharmacie';
  }
  if (pathname.startsWith('/fournisseurs/')) {
    return 'Informations détaillées du fournisseur';
  }
  if (pathname.startsWith('/produits/')) {
    return 'Informations détaillées du produit';
  }
  if (pathname.startsWith('/factures/')) {
    return 'Informations détaillées de la facture';
  }
  
  const subtitles: Record<string, string> = {
    '/': 'Vue d\'ensemble du système',
    '/dashboard': 'Vue d\'ensemble du système', // Pour la rétrocompatibilité
    '/controle-comptes': 'Gestion et contrôle des comptes utilisateurs',
    '/iam-securite': 'Identity and Access Management',
    '/kyc-conformite': 'Know Your Customer et conformité réglementaire',
    '/referentiels': 'Gestion des référentiels de données',
    '/cms-site': 'Gestion du contenu du site web',
    '/gating-parametres': 'Configuration et paramètres système',
    '/incubateur': 'Gestion des projets incubés',
    '/marketplace': 'Plateforme de marché',
    '/made-in-ci': 'Produits et services Made in Côte d\'Ivoire',
    '/appels-offres': 'Gestion des appels d\'offres',
    '/financement': 'Gestion des financements',
    '/formation': 'Gestion des formations',
    '/evenements': 'Gestion des événements et webinaires',
    '/data-hub': 'Centre de données et analytics',
    '/support-litiges': 'Support client et résolution des litiges',
    '/audit-historique': 'Journal d\'audit et traçabilité',
    '/ops-sante': 'Monitoring opérationnel et performances',
  };
  return subtitles[pathname] || '';
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${pathname}`);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-base text-slate-500">Chargement de votre session...</p>
      </div>
    );
  }

  const displayName =
    user?.name || (user?.firstName && user?.lastName)
      ? user?.name || `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()
      : user?.email;

  // Formater le rôle pour l'affichage
  const formatRole = (role?: string): string => {
    if (!role) return 'Utilisateur';
    const roleMap: Record<string, string> = {
      admin: 'Administrateur',
      pharmacien: 'Pharmacien',
      charge_factures: 'Chargé de factures',
      caissiere: 'Caissière',
      auditeur: 'Auditeur',
    };
    return roleMap[role] || role.charAt(0).toUpperCase() + role.slice(1);
  };

  const userRole = formatRole(user?.role);

  // Filtrer les sections de la sidebar selon le rôle
  const getFilteredSidebarSections = () => {
    // Pour l'instant, retourner toutes les sections
    // Vous pouvez ajouter une logique de filtrage selon le rôle ici
    return sidebarSections;
  };

  const filteredSidebarSections = getFilteredSidebarSections();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <AppShell
      sidebarSections={filteredSidebarSections}
      brandInitials={sidebarBrand.initials}
      brandTitle={sidebarBrand.title}
      brandSubtitle={sidebarBrand.subtitle}
      headerTitle={getPageTitle(pathname)}
      headerSubtitle={getPageSubtitle(pathname)}
      userName={displayName}
      userEmail={user?.email ?? 'admin@domaine.com'}
      userRole={userRole}
      onLogout={handleLogout}
    >
      {children}
    </AppShell>
  );
}


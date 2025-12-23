'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components';
import { useAuth } from '@/hooks';
import { sidebarItems, sidebarBrand } from '@/lib/config/sidebar.config';

export default function NotFound() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const displayName =
    user?.firstName || user?.lastName
      ? `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()
      : user?.email;

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const notFoundContent = (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <div className="space-y-4">
          <h1 className="text-9xl font-bold text-slate-900">404</h1>
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold text-slate-900">Page introuvable</h2>
            <p className="text-lg text-slate-500">
              Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Retour
          </button>
          <Link
            href="/dashboard"
            className="rounded-2xl border border-[color:var(--color-primary-700)] bg-[color:var(--color-primary-700)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[color:var(--color-primary-600)]"
          >
            Aller au tableau de bord
          </Link>
        </div>
      </div>
    </div>
  );

  // Si l'utilisateur est authentifié, utiliser AppShell avec sidebar
  if (isAuthenticated && !isLoading) {
    return (
      <AppShell
        sidebarItems={sidebarItems}
        brandInitials={sidebarBrand.initials}
        brandTitle={sidebarBrand.title}
        brandSubtitle={sidebarBrand.subtitle}
        headerTitle="Page introuvable"
        headerSubtitle="La page demandée n'existe pas"
        userName={displayName}
        userEmail={user?.email ?? 'admin@domaine.com'}
        onLogout={handleLogout}
      >
        {notFoundContent}
      </AppShell>
    );
  }

  // Sinon, afficher sans sidebar (pour les utilisateurs non authentifiés)
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      {notFoundContent}
    </div>
  );
}


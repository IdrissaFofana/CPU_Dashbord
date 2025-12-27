'use client';

import { ReactNode, useState, useEffect } from 'react';
import { Sidebar, SidebarItem, SidebarSection } from './Sidebar';
import { Header } from './Header';

interface AppShellProps {
  children: ReactNode;
  sidebarItems?: SidebarItem[];
  sidebarSections?: SidebarSection[];
  brandInitials?: string;
  brandTitle?: string;
  brandSubtitle?: string;
  headerTitle: string;
  headerSubtitle?: string;
  userName?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  onLogout?: () => void;
}

export const AppShell = ({
  children,
  sidebarItems,
  sidebarSections,
  brandInitials,
  brandTitle,
  brandSubtitle,
  headerTitle,
  headerSubtitle,
  userName,
  userEmail,
  userRole,
  onLogout,
}: AppShellProps) => {
  // Générer les initiales à partir du nom de l'utilisateur
  const getUserInitials = (name: string | null | undefined): string => {
    if (!name) return brandInitials || 'GT';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const userInitials = getUserInitials(userName);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fermer le menu mobile quand on passe en desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setIsSidebarCollapsed((prev) => !prev);
    } else {
      setIsMobileMenuOpen((prev) => !prev);
    }
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar
        items={sidebarItems}
        sections={sidebarSections}
        brandInitials={brandInitials}
        brandTitle={brandTitle}
        brandSubtitle={brandSubtitle}
        userInitials={userInitials}
        userName={userName}
        userRole={userRole}
        collapsed={isSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onMobileClose={closeMobileMenu}
        onToggleSidebar={toggleSidebar}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <Header
          title={headerTitle}
          subtitle={headerSubtitle}
          userName={userName}
          userEmail={userEmail}
          userRole={userRole}
          onLogout={onLogout}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          isMobileMenuOpen={isMobileMenuOpen}
        />
        <main className="flex flex-1 flex-col gap-4 px-3 py-4 sm:gap-6 sm:px-4 sm:py-6 lg:px-6 lg:py-8 bg-slate-50 dark:bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
};


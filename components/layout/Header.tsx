'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, User, ChevronLeft, ChevronRight, Menu, Palette, Check, Search, Shield, ChevronDown, UserCog } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSidebarColor } from '@/hooks/useSidebarColor';

interface HeaderProps {
  title: string;
  subtitle?: string;
  userName?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  onLogout?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  isMobileMenuOpen?: boolean;
  onImpersonate?: () => void;
}

export const Header = ({
  title,
  subtitle,
  userName = 'Administrateur',
  userEmail,
  userRole,
  onLogout,
  isSidebarCollapsed = false,
  onToggleSidebar,
  isMobileMenuOpen = false,
  onImpersonate,
}: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isColorMenuOpen, setIsColorMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { sidebarColor, setSidebarColor } = useSidebarColor();

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current || menuRef.current.contains(event.target as Node)) {
        return;
      }
      setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-20 flex flex-col gap-2 sm:gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-3 sm:pr-6 sm:pl-4 sm:py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
        {/* Section gauche : Barre de recherche */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {onToggleSidebar && (
            <>
              {/* Bouton mobile */}
              <button
                type="button"
                onClick={onToggleSidebar}
                className="p-1.5 sm:p-2 text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 flex-shrink-0 lg:hidden"
                aria-label={isMobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              >
                <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </>
          )}

          {/* Barre de recherche avec marge depuis la sidebar et centrée */}
          <div className="relative flex-1 min-w-0 max-w-md lg:ml-8 xl:ml-12 lg:mx-auto lg:max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Rechercher par ID, nom, téléphone, email, RCCM..."
                className="w-full pl-10 pr-20 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[color:var(--color-primary-600)] dark:focus:ring-emerald-600 focus:border-transparent transition-all duration-200 cursor-pointer"
                onClick={() => {
                  // Déclencher la recherche universelle via événement personnalisé
                  window.dispatchEvent(new CustomEvent('openUniversalSearch'));
                }}
                readOnly
              />
            {/* Icône clavier ⌘K */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 font-mono">⌘</kbd>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 font-mono">K</kbd>
            </div>
          </div>
        </div>

        {/* Section droite : Notifications + Profil */}
        <div className="flex items-center gap-2 sm:gap-3 text-slate-600 dark:text-slate-400 flex-shrink-0">
          <ThemeToggle />
          
          {/* Bouton Notifications avec badge */}
          <button
            type="button"
            className="relative rounded-full border border-slate-200 dark:border-slate-700 p-1.5 sm:p-2 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-red-500 flex items-center justify-center text-[10px] font-semibold text-white border-2 border-white dark:border-slate-900">
              12
            </span>
          </button>

          {/* Profil utilisateur */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 sm:gap-3 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 sm:px-3 sm:py-2 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {/* Avatar circulaire vert */}
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[color:var(--color-primary-700)] dark:bg-emerald-600 flex-shrink-0">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              
              {/* Informations utilisateur */}
              <div className="hidden sm:block text-left min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {userName || 'Admin Principal'}
                </p>
                <div className="flex items-center gap-1">
                  <Shield className="h-3 w-3 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {userRole === 'Administrateur' ? 'Super Admin' : userRole || 'Super Admin'}
                  </p>
                </div>
              </div>
              
              {/* Chevron dropdown */}
              <ChevronDown className="h-4 w-4 text-slate-400 dark:text-slate-500 hidden sm:block flex-shrink-0" />
            </button>
            {isMenuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-sm text-slate-700 dark:text-slate-300 shadow-lg z-50"
              >
                {userEmail && (
                  <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700">
                    {userEmail}
                  </div>
                )}
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700 mt-1"
                >
                  <User className="h-4 w-4" />
                  Profil
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onImpersonate) {
                      onImpersonate();
                    } else {
                      // Déclencher via événement personnalisé si pas de callback
                      window.dispatchEvent(new CustomEvent('openImpersonate'));
                    }
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <UserCog className="h-4 w-4" />
                  Voir comme...
                </button>

                {/* Sidebar Colors */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsColorMenuOpen(!isColorMenuOpen)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4" />
                      Couleur Sidebar
                    </div>
                    <ChevronRight className={`h-4 w-4 transition-transform ${isColorMenuOpen ? 'rotate-90' : ''}`} />
                  </button>
                  
                  {isColorMenuOpen && (
                    <div className="mt-1 ml-2 border-l-2 border-slate-200 dark:border-slate-700 pl-2 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSidebarColor('green');
                          setIsColorMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full bg-gradient-to-b from-emerald-600 to-emerald-800 border border-emerald-700" />
                          <span>Vert</span>
                        </div>
                        {sidebarColor === 'green' && <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSidebarColor('dark');
                          setIsColorMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 border border-slate-600" />
                          <span>Noir</span>
                        </div>
                        {sidebarColor === 'dark' && <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-700 mt-2 pt-2">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                  >
                    Déconnexion
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};


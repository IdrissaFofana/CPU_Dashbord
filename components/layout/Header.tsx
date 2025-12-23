'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, User, ChevronLeft, ChevronRight, Menu, Palette, Check } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSidebarColor } from '@/hooks/useSidebarColor';

interface HeaderProps {
  title: string;
  subtitle?: string;
  userName?: string | null;
  userEmail?: string | null;
  onLogout?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  isMobileMenuOpen?: boolean;
}

export const Header = ({
  title,
  subtitle,
  userName = 'Administrateur',
  userEmail,
  onLogout,
  isSidebarCollapsed = false,
  onToggleSidebar,
  isMobileMenuOpen = false,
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
        <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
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
              {/* Bouton desktop */}
              <button
                type="button"
                onClick={onToggleSidebar}
                className="hidden lg:flex p-2 text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 flex-shrink-0 -ml-2"
                aria-label={isSidebarCollapsed ? 'Ouvrir la barre latérale' : 'Réduire la barre latérale'}
              >
                {isSidebarCollapsed ? (
                  <ChevronRight className="h-5 w-5" />
                ) : (
                  <ChevronLeft className="h-5 w-5" />
                )}
              </button>
            </>
          )}
          <div className="space-y-0.5 sm:space-y-1 min-w-0">
            <h1 className="text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em] text-slate-400 dark:text-slate-500 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-1 hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-slate-600 dark:text-slate-400 flex-shrink-0">
          <ThemeToggle />
          <button
            type="button"
            className="relative rounded-full border border-slate-200 dark:border-slate-700 p-1.5 sm:p-2 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="absolute right-0.5 top-0.5 sm:right-1 sm:top-1 h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-emerald-500" />
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200 dark:border-slate-700 px-2 py-1 sm:px-3 sm:py-1 text-xs sm:text-sm font-medium hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline truncate max-w-[100px] lg:max-w-none">
                {userName}
              </span>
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


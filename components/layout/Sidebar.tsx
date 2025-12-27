'use client';

import { ComponentType } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface SidebarItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  description?: string;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

interface SidebarProps {
  items?: SidebarItem[];
  sections?: SidebarSection[];
  brandInitials?: string;
  brandTitle?: string;
  brandSubtitle?: string;
  userInitials?: string;
  userName?: string | null;
  userRole?: string | null;
  collapsed: boolean;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
  onToggleSidebar?: () => void;
}

export const Sidebar = ({
  items = [],
  sections,
  brandInitials = 'GT',
  brandTitle = 'Trésorerie Pro',
  brandSubtitle = 'Groupe Avenir',
  userInitials,
  userName,
  userRole,
  collapsed,
  isMobileOpen = false,
  onMobileClose,
  onToggleSidebar,
}: SidebarProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleItemClick = (href: string) => {
    router.push(href);
    if (onMobileClose) {
      onMobileClose();
    }
  };

  // Utiliser les informations utilisateur si disponibles, sinon les valeurs par défaut
  const displayInitials = userInitials || brandInitials;
  const displayName = userName || brandTitle;
  const displaySubtitle = userRole || brandSubtitle;

  // Si sections est fourni, l'utiliser, sinon utiliser items
  const displaySections: SidebarSection[] = sections || [{ items }];

  return (
    <>
      {/* Overlay pour mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Desktop */}
      <aside
        className={`hidden h-screen flex-col text-white lg:flex ${collapsed ? 'w-20 px-2' : 'w-64 px-4 xl:px-6'} sticky top-0 py-4 lg:py-6 transition-all duration-300 relative`}
        style={{
          background: 'var(--sidebar-bg)',
        }}
      >
        {/* Bouton chevron pour réduire/agrandir la sidebar */}
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="absolute top-4 right-2 p-2 bg-white/15 hover:bg-white/25 border border-white/20 hover:border-white/30 text-white rounded-lg transition-all duration-200 z-10 shadow-sm hover:shadow-md"
            aria-label={collapsed ? 'Agrandir la barre latérale' : 'Réduire la barre latérale'}
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
            ) : (
              <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
            )}
          </button>
        )}

        <div className="mb-6 lg:mb-10 flex items-center gap-2 lg:gap-3 rounded-xl px-2 py-2 lg:py-3">
          <div className="flex h-9 w-9 lg:h-11 lg:w-11 items-center justify-center rounded-full border border-white/40 text-base lg:text-lg font-semibold flex-shrink-0">
            {displayInitials}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs lg:text-sm font-semibold truncate">{displayName}</p>
              <p className="text-[10px] lg:text-xs text-white/70 truncate">{displaySubtitle}</p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-4 lg:space-y-6 overflow-y-auto scrollbar-hide">
          {displaySections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="space-y-1.5 lg:space-y-2">
              {section.title && !collapsed && (
                <p className="px-2.5 lg:px-3 text-[10px] lg:text-xs font-semibold text-white/50 uppercase tracking-wider">
                  {section.title}
                </p>
              )}
              {section.items.map(({ label, href, icon: Icon, description }) => {
            // Vérifier si le pathname correspond exactement ou commence par l'href (pour les sous-routes)
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <button
                key={href}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleItemClick(href)}
                className={`flex items-center rounded-lg lg:rounded-[7px] px-2.5 lg:px-3 py-2 lg:py-2.5 text-xs lg:text-sm font-medium transition cursor-pointer ${
                  collapsed ? 'w-fit mx-auto justify-center' : 'w-full gap-2 lg:gap-3'
                } ${
                  isActive
                    ? 'bg-white text-[color:var(--color-primary-800)]'
                    : 'text-white/80 hover:bg-[color:var(--color-primary-600)] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4 flex-shrink-0" />
                {!collapsed && (
                  <div className="flex flex-col text-left min-w-0">
                    <span className="truncate">{label}</span>
                    {description && !isActive && (
                      <span className="text-[10px] lg:text-xs text-white/60 line-clamp-1">
                        {description}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Sidebar Mobile */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-64 flex-col text-white transform transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'var(--sidebar-bg)',
        }}
      >
        <div className="flex h-full flex-col p-4">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-base font-semibold">
                {displayInitials}
              </div>
              <div>
                <p className="text-sm font-semibold">{displayName}</p>
                <p className="text-xs text-white/70">{displaySubtitle}</p>
              </div>
            </div>
            {onMobileClose && (
              <button
                type="button"
                onClick={onMobileClose}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Fermer le menu"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <nav className="flex-1 space-y-4 overflow-y-auto scrollbar-hide">
            {displaySections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="space-y-2">
                {section.title && (
                  <p className="px-3 text-xs font-semibold text-white/50 uppercase tracking-wider">
                    {section.title}
                  </p>
                )}
                {section.items.map(({ label, href, icon: Icon, description }) => {
              // Vérifier si le pathname correspond exactement ou commence par l'href (pour les sous-routes)
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <button
                  key={href}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleItemClick(href)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-[color:var(--color-primary-800)]'
                      : 'text-white/80 hover:bg-[color:var(--color-primary-600)] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <div className="flex flex-col text-left min-w-0">
                    <span className="truncate">{label}</span>
                    {description && !isActive && (
                      <span className="text-xs text-white/60 line-clamp-1">{description}</span>
                    )}
                  </div>
                </button>
              );
            })}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};


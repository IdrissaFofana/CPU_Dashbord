'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  resizable?: boolean;
}

export const Drawer = ({ isOpen, onClose, title, children, size = 'md', resizable = false }: DrawerProps) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [customWidth, setCustomWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const resizeStartX = useRef<number>(0);
  const resizeStartWidth = useRef<number>(0);

  // Détecter si on est sur mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640); // 640px = sm breakpoint Tailwind
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Gérer le rendu et l'animation
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      // Petit délai pour permettre au DOM de se mettre à jour avant l'animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      setIsAnimating(false);
      // Attendre la fin de l'animation avant de retirer du DOM
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300); // Durée de l'animation
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Empêcher le scroll du body quand le drawer est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Fermer avec la touche Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Réinitialiser l'état d'expansion et la largeur personnalisée quand le drawer se ferme
  useEffect(() => {
    if (!isOpen) {
      setIsExpanded(false);
      setCustomWidth(null);
    }
  }, [isOpen]);

  // Gérer le redimensionnement par glisser-déposer
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    if (!resizable || !drawerRef.current) return;
    e.preventDefault();
    setIsResizing(true);
    resizeStartX.current = e.clientX;
    resizeStartWidth.current = drawerRef.current.offsetWidth;
  }, [resizable]);

  const handleResizeMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !drawerRef.current) return;
    
    const deltaX = resizeStartX.current - e.clientX; // Négatif car on tire vers la gauche
    const newWidth = resizeStartWidth.current + deltaX;
    
    // Limites min et max pour la largeur
    const minWidth = 320; // Largeur minimale (sm)
    const maxWidth = window.innerWidth; // Largeur maximale (plein écran)
    
    const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
    setCustomWidth(clampedWidth);
    setIsExpanded(false); // Désactiver l'expansion si on utilise le redimensionnement manuel
  }, [isResizing]);

  const handleResizeEnd = useCallback(() => {
    setIsResizing(false);
  }, []);

  // Ajouter les event listeners pour le redimensionnement
  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleResizeMove, handleResizeEnd]);

  if (!shouldRender) return null;

  const sizeClasses = {
    sm: 'max-w-md',      // 448px
    md: 'max-w-2xl',     // 672px
    lg: 'max-w-4xl',     // 896px
    xl: 'max-w-[95vw]',  // 95% de la largeur de la fenêtre
  };

  // Largeurs réelles pour desktop (en viewport width)
  const sizeWidths = {
    sm: '35vw',   // 35% de la largeur de la fenêtre
    md: '45vw',   // 45% de la largeur de la fenêtre
    lg: '60vw',   // 60% de la largeur de la fenêtre
    xl: '75vw',   // 75% de la largeur de la fenêtre
  };

  // Déterminer la largeur du drawer
  const getDrawerWidth = () => {
    if (customWidth !== null) {
      return `${customWidth}px`;
    }
    if (isExpanded && resizable) {
      return '100%';
    }
    // Sur mobile, utiliser 100% de la largeur
    // Sur desktop, utiliser les largeurs configurées selon la taille
    // La largeur sera gérée par les classes CSS et le style inline pour desktop
    return undefined;
  };

  return (
    <>
      {/* Overlay avec animation fade */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ease-out ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        } ${isResizing ? 'cursor-ew-resize' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer avec animation slide */}
      <div
        ref={drawerRef}
        className={`fixed right-0 top-0 z-50 h-full bg-white dark:bg-slate-900 shadow-xl ${
          isResizing ? '' : 'transition-all duration-300 ease-out'
        } ${
          isAnimating ? 'translate-x-0' : 'translate-x-full'
        } ${
          customWidth === null && !isExpanded 
            ? `w-full sm:w-auto sm:${sizeClasses[size]}` 
            : ''
        }`}
        style={{
          width: customWidth !== null 
            ? `${customWidth}px` 
            : isExpanded && resizable 
              ? '100%' 
              : customWidth === null && !isExpanded && !isMobile
                ? sizeWidths[size] || sizeWidths.md
                : undefined,
          maxWidth: '100%', // Toujours limiter à 100% pour éviter le débordement
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        {/* Handle de redimensionnement */}
        {resizable && (
          <div
            onMouseDown={handleResizeStart}
            className={`absolute left-0 top-0 h-full w-2 cursor-ew-resize bg-transparent hover:bg-[color:var(--color-primary-600)]/20 transition-colors group ${
              isResizing ? 'bg-[color:var(--color-primary-600)]/30' : ''
            }`}
            style={{ zIndex: 10 }}
            aria-label="Redimensionner"
            title="Glisser pour redimensionner"
          >
            {/* Indicateur visuel au centre */}
            <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-1.5 transition-opacity ${
              isResizing ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'
            }`}>
              <div className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isResizing ? 'bg-[color:var(--color-primary-600)]' : 'bg-slate-400 group-hover:bg-[color:var(--color-primary-600)]'
              }`}></div>
              <div className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isResizing ? 'bg-[color:var(--color-primary-600)]' : 'bg-slate-400 group-hover:bg-[color:var(--color-primary-600)]'
              }`}></div>
              <div className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isResizing ? 'bg-[color:var(--color-primary-600)]' : 'bg-slate-400 group-hover:bg-[color:var(--color-primary-600)]'
              }`}></div>
            </div>
          </div>
        )}
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-3 py-3 sm:px-4 sm:py-4">
            <h2 id="drawer-title" className="text-sm sm:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate pr-2">
              {title}
            </h2>
            <div className="flex items-center gap-2">
              {resizable && (
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(!isExpanded);
                    setCustomWidth(null); // Réinitialiser la largeur personnalisée
                  }}
                  className="rounded-[5px] p-1.5 text-slate-400 dark:text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300"
                  aria-label={isExpanded ? 'Réduire' : 'Agrandir'}
                  title={isExpanded ? 'Réduire' : 'Agrandir'}
                >
                  {isExpanded ? (
                    <Minimize2 className="h-5 w-5" />
                  ) : (
                    <Maximize2 className="h-5 w-5" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-[5px] p-1.5 text-slate-400 dark:text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
            {children}
          </div>
        </div>
      </div>
    </>
  );
};


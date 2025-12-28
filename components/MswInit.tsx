'use client';

import { useEffect, useState } from 'react';

// Variable globale pour éviter de démarrer MSW plusieurs fois
let mswStarted = false;

export function MswInit({ children }: { children: React.ReactNode }) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    async function initMsw() {
      if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
        try {
          // Vérifier si le worker est déjà démarré
          if (mswStarted) {
            console.log('[MSW] ℹ️ Mock Service Worker déjà démarré');
            setMswReady(true);
            return;
          }

          const { worker } = await import('@/mocks/browser');
          
          console.log('[MSW] 🚀 Démarrage du Mock Service Worker...');
          await worker.start({
            onUnhandledRequest: (request, print) => {
              // Ne pas logger les requêtes vers _next, statiques, etc.
              const url = new URL(request.url);
              
              // Ne pas intercepter les requêtes vers l'API réelle (api.cpupme.com)
              if (url.hostname.includes('api.cpupme.com') || url.hostname.includes('cpupme.com')) {
                return;
              }
              
              // Ne pas intercepter les routes d'authentification (utilisent l'API réelle)
              if (url.pathname.includes('/auth/')) {
                return;
              }
              
              if (!url.pathname.startsWith('/api') && !url.pathname.startsWith('/_next')) {
                return;
              }
              // Logger uniquement les requêtes API non interceptées
              if (url.pathname.startsWith('/api')) {
                console.warn('[MSW] ⚠️ Requête non interceptée:', request.method, url.pathname);
                print.warning();
              }
            },
            serviceWorker: {
              url: '/mockServiceWorker.js',
            },
            quiet: false,
          });
          
          // Marquer comme démarré
          mswStarted = true;
          
          // Attendre un peu pour que le service worker soit bien enregistré
          await new Promise(resolve => setTimeout(resolve, 100));
          
          console.log('[MSW] ✅ Mock Service Worker démarré avec succès');
          console.log('[MSW] 📡 Interception des requêtes vers /api');
          console.log('[MSW] 📋 Handlers disponibles:', worker.listHandlers().length);
          console.log('[MSW] 🔗 Service Worker URL:', '/mockServiceWorker.js');
          
          // Logger les handlers avec vérification de type sécurisée
          try {
            const handlersInfo = worker.listHandlers()
              .map(h => {
                // Vérifier si c'est un RequestHandler (a la propriété 'info')
                if ('info' in h) {
                  const handlerInfo = (h as any).info;
                  if (handlerInfo && typeof handlerInfo === 'object' && 'method' in handlerInfo && 'path' in handlerInfo) {
                    return `${handlerInfo.method} ${handlerInfo.path}`;
                  }
                }
                // Sinon, c'est probablement un WebSocketHandler ou autre type
                return 'WebSocket Handler';
              });
            console.log('[MSW] 🎯 Handlers:', handlersInfo);
          } catch (err) {
            // Ignorer les erreurs de logging des handlers
            console.log('[MSW] 🎯 Handlers:', worker.listHandlers().length, 'handlers enregistrés');
          }
          
          setMswReady(true);
        } catch (error) {
          console.error('[MSW] ❌ Erreur lors du démarrage:', error);
          console.warn('[MSW] ⚠️ MSW non disponible, l\'application continuera sans mocks');
          // Continuer même si MSW échoue
          setMswReady(true);
        }
      } else {
        setMswReady(true);
      }
    }

    initMsw();
  }, []);

  if (!mswReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-base text-slate-500">Initialisation...</p>
      </div>
    );
  }

  return <>{children}</>;
}


'use client';

import { AlertTriangle, ExternalLink, X } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Dependency } from '@/app/(app)/referentiels/utils/dependencies';

interface DependenciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  dependencies: Dependency[];
  itemName: string;
  canDelete: boolean;
  reason?: string;
}

export function DependenciesModal({
  isOpen,
  onClose,
  dependencies,
  itemName,
  canDelete,
  reason,
}: DependenciesModalProps) {
  const totalDependencies = dependencies.reduce((sum, dep) => sum + dep.count, 0);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Vérification des dépendances" size="md">
      <div className="p-6 space-y-6">
        <div
          className={`p-4 rounded-lg border ${
            canDelete
              ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                canDelete ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}
            />
            <div className="flex-1">
              <p className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                {canDelete ? 'Suppression autorisée' : 'Suppression impossible'}
              </p>
              {reason && (
                <p className="text-sm text-slate-600 dark:text-slate-300">{reason}</p>
              )}
            </div>
          </div>
        </div>

        {totalDependencies > 0 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Dépendances trouvées ({totalDependencies})
              </h3>
              <div className="space-y-3">
                {dependencies.map((dep, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {dep.type}
                        </Badge>
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {dep.count} élément(s)
                        </span>
                      </div>
                    </div>
                    {dep.items.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Exemples:
                        </p>
                        <div className="space-y-1">
                          {dep.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700"
                            >
                              <div>
                                <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                  {item.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{item.type}</p>
                              </div>
                              {item.link && (
                                <Button variant="ghost" size="sm" asChild>
                                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={onClose}>
            Compris
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


'use client';

import { GitCompare, ArrowRight } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { compareObjects, formatValue, getChangeColor, type ComparisonResult } from '@/app/(app)/referentiels/utils/comparison';

interface ComparisonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  item1: Record<string, any>;
  item2: Record<string, any>;
  item1Name: string;
  item2Name: string;
}

export function ComparisonDrawer({ isOpen, onClose, item1, item2, item1Name, item2Name }: ComparisonDrawerProps) {
  const comparison = compareObjects(item1, item2);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Comparaison d'éléments" size="lg">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item1Name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Élément 1</p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 mx-4" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item2Name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Élément 2</p>
          </div>
        </div>

        <div className="space-y-3">
          {comparison.map((result) => (
            <div
              key={result.field}
              className={`p-4 rounded-lg border ${
                result.changed
                  ? getChangeColor(result.type)
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {result.label}
                  </p>
                </div>
                {result.changed && (
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      result.type === 'added'
                        ? 'border-emerald-200 text-emerald-700'
                        : result.type === 'removed'
                        ? 'border-red-200 text-red-700'
                        : 'border-amber-200 text-amber-700'
                    }`}
                  >
                    {result.type === 'added' ? 'Ajouté' : result.type === 'removed' ? 'Retiré' : 'Modifié'}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Avant</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {formatValue(result.before)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Après</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {formatValue(result.after)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


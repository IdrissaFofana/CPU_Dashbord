'use client';

import { Eye, Save, X } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { compareObjects, formatValue, getChangeColor } from '@/app/(app)/referentiels/utils/comparison';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  before: Record<string, any>;
  after: Record<string, any>;
  itemName: string;
}

export function PreviewModal({ isOpen, onClose, onConfirm, before, after, itemName }: PreviewModalProps) {
  const comparison = compareObjects(before, after);
  const hasChanges = comparison.some(r => r.changed);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={`Prévisualisation - ${itemName}`} size="lg">
      <div className="p-6 space-y-6">
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <Eye className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                Aperçu des modifications
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Vérifiez les changements avant de confirmer la sauvegarde
              </p>
            </div>
          </div>
        </div>

        {!hasChanges ? (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400">
            <p>Aucune modification détectée</p>
          </div>
        ) : (
          <div className="space-y-3">
            {comparison
              .filter(r => r.changed)
              .map((result) => (
                <div
                  key={result.field}
                  className={`p-4 rounded-lg border ${getChangeColor(result.type)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {result.label}
                      </p>
                    </div>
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
        )}

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={onConfirm}>
            <Save className="h-4 w-4 mr-2" />
            Confirmer les modifications
          </Button>
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4 mr-2" />
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


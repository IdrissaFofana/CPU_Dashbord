'use client';

import { useState } from 'react';
import { Copy, Save } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface DuplicateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDuplicate: (newData: Record<string, any>) => void;
  originalData: Record<string, any>;
  type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
}

export function DuplicateModal({ isOpen, onClose, onDuplicate, originalData, type }: DuplicateModalProps) {
  const [newCode, setNewCode] = useState('');
  const [newLibelle, setNewLibelle] = useState('');
  const [includeSubItems, setIncludeSubItems] = useState(false);

  const handleDuplicate = () => {
    const duplicated = {
      ...originalData,
      code: newCode || `${originalData.code}-COPY`,
      libelle: newLibelle || `${originalData.libelle} (Copie)`,
      id: undefined, // Nouvel ID sera généré
    };
    onDuplicate(duplicated);
    handleClose();
  };

  const handleClose = () => {
    setNewCode('');
    setNewLibelle('');
    setIncludeSubItems(false);
    onClose();
  };

  return (
    <Drawer isOpen={isOpen} onClose={handleClose} title="Dupliquer l'élément" size="md">
      <div className="p-6 space-y-6">
        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
            Élément original
          </p>
          <div className="space-y-1">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-medium">Code:</span> {originalData.code}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-medium">Libellé:</span> {originalData.libelle}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nouveau code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder={`${originalData.code}-COPY`}
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nouveau libellé <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={newLibelle}
              onChange={(e) => setNewLibelle(e.target.value)}
              placeholder={`${originalData.libelle} (Copie)`}
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {(type === 'region' || type === 'secteur') && (
            <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <input
                type="checkbox"
                id="include-subitems"
                checked={includeSubItems}
                onChange={(e) => setIncludeSubItems(e.target.checked)}
                className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
              />
              <label htmlFor="include-subitems" className="text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                Inclure les sous-éléments (villes, activités, etc.)
              </label>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleDuplicate}
            disabled={!newCode.trim() || !newLibelle.trim()}
          >
            <Copy className="h-4 w-4 mr-2" />
            Dupliquer
          </Button>
          <Button variant="outline" onClick={handleClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


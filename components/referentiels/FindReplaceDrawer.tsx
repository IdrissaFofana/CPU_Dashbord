'use client';

import { useState } from 'react';
import { Search, Replace, AlertCircle } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface FindReplaceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onReplace: (find: string, replace: string, fields: string[], preview: boolean) => void;
  availableFields: string[];
}

export function FindReplaceDrawer({ isOpen, onClose, onReplace, availableFields }: FindReplaceDrawerProps) {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [previewResults, setPreviewResults] = useState<Array<{ id: string; field: string; before: string; after: string }>>([]);
  const [showPreview, setShowPreview] = useState(false);

  const handlePreview = () => {
    if (!findText.trim()) return;
    // Simulation des résultats de prévisualisation
    const results = [
      { id: '1', field: 'libelle', before: 'Ancien libellé', after: 'Nouveau libellé' },
      { id: '2', field: 'description', before: 'Ancienne description', after: 'Nouvelle description' },
    ];
    setPreviewResults(results);
    setShowPreview(true);
  };

  const handleReplace = () => {
    if (!findText.trim()) {
      return;
    }
    onReplace(findText, replaceText, selectedFields.length > 0 ? selectedFields : availableFields, false);
    handleClose();
  };

  const handleClose = () => {
    setFindText('');
    setReplaceText('');
    setSelectedFields([]);
    setPreviewResults([]);
    setShowPreview(false);
    onClose();
  };

  const toggleField = (field: string) => {
    setSelectedFields(prev =>
      prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
    );
  };

  return (
    <Drawer isOpen={isOpen} onClose={handleClose} title="Rechercher et remplacer" size="lg">
      <div className="p-6 space-y-6">
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                Attention : Opération irréversible
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Cette opération modifiera tous les éléments correspondants. Utilisez la prévisualisation avant de confirmer.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Rechercher <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Texte à rechercher"
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Remplacer par
            </label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Nouveau texte"
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Champs à rechercher ({selectedFields.length === 0 ? 'Tous' : `${selectedFields.length} sélectionné(s)`})
            </label>
            <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              {availableFields.map((field) => (
                <label
                  key={field}
                  className="flex items-center gap-2 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedFields.length === 0 || selectedFields.includes(field)}
                    onChange={() => toggleField(field)}
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{field}</span>
                </label>
              ))}
            </div>
            {selectedFields.length > 0 && (
              <button
                onClick={() => setSelectedFields([])}
                className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                Sélectionner tous les champs
              </button>
            )}
          </div>
        </div>

        {showPreview && previewResults.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Prévisualisation ({previewResults.length} résultat(s))
            </h4>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {previewResults.map((result) => (
                <div
                  key={result.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      {result.field}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Avant</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 line-through">
                        {result.before}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Après</p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        {result.after}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handlePreview}
            disabled={!findText.trim()}
          >
            <Search className="h-4 w-4 mr-2" />
            Prévisualiser
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleReplace}
            disabled={!findText.trim()}
          >
            <Replace className="h-4 w-4 mr-2" />
            Remplacer tout
          </Button>
          <Button variant="outline" onClick={handleClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


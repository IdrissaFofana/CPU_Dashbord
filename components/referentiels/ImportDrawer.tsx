'use client';

import { useState, useCallback } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2, X, Loader2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { parseCSV, parseExcel, validateImportData, type ImportResult, type ImportDetail } from '@/app/(app)/referentiels/utils/import-export';

interface ImportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: Record<string, any>[]) => void;
  type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
  requiredFields: string[];
}

export function ImportDrawer({ isOpen, onClose, onImport, type, requiredFields }: ImportDrawerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, any>[]>([]);

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setIsProcessing(true);
    setImportResult(null);
    setPreviewData([]);

    try {
      let data: Record<string, any>[];
      
      if (selectedFile.name.endsWith('.csv')) {
        data = await parseCSV(selectedFile);
      } else if (selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls')) {
        data = await parseExcel(selectedFile);
      } else {
        throw new Error('Format de fichier non supporté. Utilisez CSV ou Excel.');
      }

      const result = validateImportData(data, requiredFields, type);
      setImportResult(result);
      setPreviewData(data);
    } catch (error) {
      setImportResult({
        success: 0,
        errors: 1,
        skipped: 0,
        details: [{
          row: 0,
          data: {},
          status: 'error',
          message: error instanceof Error ? error.message : 'Erreur lors du traitement du fichier',
        }],
      });
    } finally {
      setIsProcessing(false);
    }
  }, [requiredFields, type]);

  const handleImport = useCallback(() => {
    if (importResult && importResult.success > 0) {
      const validData = previewData.filter((_, index) => {
        const detail = importResult.details[index];
        return detail?.status === 'success';
      });
      onImport(validData);
      handleClose();
    }
  }, [importResult, previewData, onImport]);

  const handleClose = useCallback(() => {
    setFile(null);
    setImportResult(null);
    setPreviewData([]);
    onClose();
  }, [onClose]);

  return (
    <Drawer isOpen={isOpen} onClose={handleClose} title="Import en masse" size="lg">
      <div className="p-6 space-y-6">
        {/* Zone de dépôt de fichier */}
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-8 text-center hover:border-emerald-500 transition-colors">
          <input
            type="file"
            id="file-upload"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0];
              if (selectedFile) handleFileSelect(selectedFile);
            }}
            className="hidden"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Upload className="h-12 w-12 mx-auto text-slate-400 mb-4" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Cliquez pour sélectionner un fichier
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Formats supportés: CSV, Excel (.xlsx, .xls)
            </p>
          </label>
        </div>

        {file && (
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <FileText className="h-5 w-5 text-slate-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setFile(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center justify-center gap-3 p-4">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
            <p className="text-sm text-slate-600 dark:text-slate-400">Traitement du fichier...</p>
          </div>
        )}

        {/* Résultats de validation */}
        {importResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {importResult.success}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">Succès</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {importResult.errors}
                </p>
                <p className="text-xs text-red-700 dark:text-red-300">Erreurs</p>
              </div>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  {importResult.skipped}
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-300">Ignorés</p>
              </div>
            </div>

            {/* Détails des erreurs */}
            {importResult.errors > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Erreurs détectées:
                </h4>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {importResult.details
                    .filter(d => d.status === 'error')
                    .map((detail, index) => (
                      <div
                        key={index}
                        className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-xs font-medium text-red-900 dark:text-red-100">
                              Ligne {detail.row}
                            </p>
                            {detail.errors && (
                              <ul className="mt-1 space-y-1">
                                {detail.errors.map((error, i) => (
                                  <li key={i} className="text-xs text-red-700 dark:text-red-300">
                                    • {error}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Prévisualisation */}
            {importResult.success > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Prévisualisation ({importResult.success} élément(s) valide(s)):
                </h4>
                <div className="max-h-64 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
                      <tr>
                        {Object.keys(previewData[0] || {}).filter(k => k !== '_rowNumber').map(key => (
                          <th key={key} className="px-3 py-2 text-left font-medium text-slate-700 dark:text-slate-300">
                            {key}
                          </th>
                        ))}
                        <th className="px-3 py-2 text-left font-medium text-slate-700 dark:text-slate-300">
                          Statut
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {previewData.slice(0, 10).map((row, index) => {
                        const detail = importResult.details[index];
                        return (
                          <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                            {Object.entries(row)
                              .filter(([k]) => k !== '_rowNumber')
                              .map(([key, value]) => (
                                <td key={key} className="px-3 py-2 text-slate-600 dark:text-slate-400">
                                  {String(value || '—')}
                                </td>
                              ))}
                            <td className="px-3 py-2">
                              {detail?.status === 'success' ? (
                                <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Valide
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="border-red-200 text-red-700">
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  Erreur
                                </Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleImport}
            disabled={!importResult || importResult.success === 0 || isProcessing}
          >
            <Upload className="h-4 w-4 mr-2" />
            Importer {importResult?.success || 0} élément(s)
          </Button>
          <Button variant="outline" onClick={handleClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


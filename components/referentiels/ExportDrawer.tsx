'use client';

import { useState } from 'react';
import { Download, FileSpreadsheet, FileJson, FileType, FileText } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { exportToCSV } from '@/utils/export';
import { exportToJSON, exportToExcel, exportToPDF } from '@/app/(app)/referentiels/utils/import-export';

interface ExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  data: any[];
  type: string;
}

export function ExportDrawer({ isOpen, onClose, data, type }: ExportDrawerProps) {
  const [selectedFormat, setSelectedFormat] = useState<'csv' | 'excel' | 'json' | 'pdf'>('csv');
  const [includeMetadata, setIncludeMetadata] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  const availableColumns = data.length > 0 ? Object.keys(data[0]) : [];

  const handleExport = () => {
    const filename = `referentiels-${type}-${new Date().toISOString().split('T')[0]}`;
    const exportData = selectedColumns.length > 0
      ? data.map(item => {
          const filtered: any = {};
          selectedColumns.forEach(col => {
            filtered[col] = item[col];
          });
          return filtered;
        })
      : data;

    try {
      switch (selectedFormat) {
        case 'csv':
          exportToCSV(
            exportData,
            availableColumns.map(col => ({ key: col, label: col })),
            { filename: `${filename}.csv` }
          );
          break;
        case 'excel':
          exportToExcel(exportData, `${filename}.xlsx`);
          break;
        case 'json':
          const jsonContent = includeMetadata
            ? JSON.stringify({
                exportDate: new Date().toISOString(),
                count: exportData.length,
                data: exportData,
              }, null, 2)
            : JSON.stringify(exportData, null, 2);
          const blob = new Blob([jsonContent], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${filename}.json`;
          a.click();
          URL.revokeObjectURL(url);
          break;
        case 'pdf':
          exportToPDF(exportData, `${filename}.pdf`);
          break;
      }
      onClose();
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
    }
  };

  const toggleColumn = (column: string) => {
    setSelectedColumns(prev =>
      prev.includes(column)
        ? prev.filter(c => c !== column)
        : [...prev, column]
    );
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Exporter les données" size="md">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Format d'export
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
              {[
                { value: 'csv', label: 'CSV', icon: FileText },
                { value: 'excel', label: 'Excel', icon: FileSpreadsheet },
                { value: 'json', label: 'JSON', icon: FileJson },
                { value: 'pdf', label: 'PDF', icon: FileType },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setSelectedFormat(value as any)}
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    selectedFormat === value
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-6 w-6 mx-auto mb-2 text-slate-600 dark:text-slate-400" />
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
                </button>
              ))}
            </div>
          </div>

          {selectedFormat === 'json' && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="includeMetadata"
                checked={includeMetadata}
                onChange={(e) => setIncludeMetadata(e.target.checked)}
                className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
              />
              <label htmlFor="includeMetadata" className="text-sm text-slate-700 dark:text-slate-300">
                Inclure les métadonnées (date d'export, nombre d'éléments)
              </label>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Colonnes à exporter ({selectedColumns.length === 0 ? 'Toutes' : `${selectedColumns.length} sélectionnée(s)`})
            </label>
            <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              {availableColumns.map((column) => (
                <label
                  key={column}
                  className="flex items-center gap-2 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedColumns.length === 0 || selectedColumns.includes(column)}
                    onChange={() => toggleColumn(column)}
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{column}</span>
                </label>
              ))}
            </div>
            {selectedColumns.length > 0 && (
              <button
                onClick={() => setSelectedColumns([])}
                className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                Sélectionner toutes les colonnes
              </button>
            )}
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium">Nombre d'éléments à exporter:</span> {data.length}
            </p>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


/**
 * Utilitaires pour l'export de données
 */

export interface ExportOptions {
  filename?: string;
  format?: 'csv' | 'json' | 'xlsx';
  onProgress?: (progress: number) => void;
}

/**
 * Exporte des données en CSV
 */
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  columns: { key: keyof T; label: string }[],
  options: ExportOptions = {}
): void {
  const { filename = `export-${new Date().toISOString().split('T')[0]}.csv`, onProgress } = options;

  try {
    // En-têtes
    const headers = columns.map(col => col.label).join(',');
    
    // Lignes de données
    const rows = data.map((item, index) => {
      if (onProgress) {
        onProgress(Math.round(((index + 1) / data.length) * 100));
      }
      
      return columns.map(col => {
        const value = item[col.key];
        if (value === null || value === undefined) return '';
        if (typeof value === 'string') {
          // Échapper les guillemets et entourer de guillemets
          return `"${value.replace(/"/g, '""')}"`;
        }
        return String(value);
      }).join(',');
    });

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error('Erreur lors de l\'export CSV');
  }
}

/**
 * Exporte des données en JSON
 */
export function exportToJSON<T>(data: T[], options: ExportOptions = {}): void {
  const { filename = `export-${new Date().toISOString().split('T')[0]}.json` } = options;

  try {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error('Erreur lors de l\'export JSON');
  }
}


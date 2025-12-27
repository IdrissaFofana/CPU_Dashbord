/**
 * Utilitaires pour l'import/export de référentiels
 */

export interface ImportResult {
  success: number;
  errors: number;
  skipped: number;
  details: ImportDetail[];
}

export interface ImportDetail {
  row: number;
  data: Record<string, any>;
  status: 'success' | 'error' | 'skipped';
  message?: string;
  errors?: string[];
}

export interface ExportOptions {
  format: 'csv' | 'excel' | 'json' | 'pdf';
  columns?: string[];
  includeMetadata?: boolean;
  filters?: Record<string, any>;
}

/**
 * Parse un fichier CSV
 */
export function parseCSV(file: File): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length === 0) {
          resolve([]);
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const data = lines.slice(1).map((line, index) => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const row: Record<string, any> = { _rowNumber: index + 2 };
          headers.forEach((header, i) => {
            row[header] = values[i] || '';
          });
          return row;
        });

        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/**
 * Parse un fichier Excel (simulation - nécessiterait une librairie comme xlsx)
 */
export function parseExcel(file: File): Promise<Record<string, any>[]> {
  // Simulation - dans un vrai projet, utiliser xlsx ou similar
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { code: 'NEW1', libelle: 'Nouveau 1', actif: true, _rowNumber: 1 },
        { code: 'NEW2', libelle: 'Nouveau 2', actif: true, _rowNumber: 2 },
      ]);
    }, 500);
  });
}

/**
 * Valide les données importées
 */
export function validateImportData(
  data: Record<string, any>[],
  requiredFields: string[],
  type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'
): ImportResult {
  const result: ImportResult = {
    success: 0,
    errors: 0,
    skipped: 0,
    details: [],
  };

  data.forEach((row, index) => {
    const detail: ImportDetail = {
      row: row._rowNumber || index + 1,
      data: { ...row },
      status: 'error',
      errors: [],
    };

    // Vérifier les champs obligatoires
    const missingFields = requiredFields.filter(field => !row[field] || row[field].trim() === '');
    if (missingFields.length > 0) {
      detail.errors?.push(`Champs manquants: ${missingFields.join(', ')}`);
    }

    // Validations spécifiques par type
    if (type === 'sitesWeb') {
      if (row.url && !/^https?:\/\/.+/.test(row.url)) {
        detail.errors?.push('URL invalide (doit commencer par http:// ou https://)');
      }
    }

    if (type === 'typesMembres') {
      if (row.cotisationAnnuelle && isNaN(Number(row.cotisationAnnuelle))) {
        detail.errors?.push('Cotisation annuelle doit être un nombre');
      }
    }

    if (detail.errors && detail.errors.length > 0) {
      detail.status = 'error';
      result.errors++;
    } else {
      detail.status = 'success';
      result.success++;
    }

    result.details.push(detail);
  });

  return result;
}

/**
 * Export en CSV (format simple pour prévisualisation)
 */
export function exportToCSVSimple(data: any[], columns?: string[]): string {
  if (data.length === 0) return '';

  const headers = columns || Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (Array.isArray(value)) return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(',')
    ),
  ];

  return csvRows.join('\n');
}

/**
 * Export en JSON
 */
export function exportToJSON(data: any[], includeMetadata = false): string {
  if (includeMetadata) {
    return JSON.stringify({
      exportDate: new Date().toISOString(),
      count: data.length,
      data,
    }, null, 2);
  }
  return JSON.stringify(data, null, 2);
}

/**
 * Export en Excel (simulation)
 */
export function exportToExcel(data: any[], filename: string): void {
  // Simulation - dans un vrai projet, utiliser xlsx ou similar
  const csv = exportToCSVSimple(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename.replace('.xlsx', '.csv');
  link.click();
}

/**
 * Export en PDF (simulation)
 */
export function exportToPDF(data: any[], filename: string): void {
  // Simulation - dans un vrai projet, utiliser jsPDF ou similar
  const content = data.map(item => JSON.stringify(item)).join('\n\n');
  const blob = new Blob([content], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename.replace('.pdf', '.txt');
  link.click();
}


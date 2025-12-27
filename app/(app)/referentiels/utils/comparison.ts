/**
 * Utilitaires pour la comparaison d'éléments
 */

export interface ComparisonResult {
  field: string;
  label: string;
  before: any;
  after: any;
  changed: boolean;
  type: 'added' | 'removed' | 'modified' | 'unchanged';
}

/**
 * Compare deux objets et retourne les différences
 */
export function compareObjects(
  before: Record<string, any>,
  after: Record<string, any>,
  fieldLabels?: Record<string, string>
): ComparisonResult[] {
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const results: ComparisonResult[] = [];

  allKeys.forEach(key => {
    const beforeValue = before[key];
    const afterValue = after[key];
    const changed = JSON.stringify(beforeValue) !== JSON.stringify(afterValue);

    let type: ComparisonResult['type'] = 'unchanged';
    if (beforeValue === undefined && afterValue !== undefined) {
      type = 'added';
    } else if (beforeValue !== undefined && afterValue === undefined) {
      type = 'removed';
    } else if (changed) {
      type = 'modified';
    }

    results.push({
      field: key,
      label: fieldLabels?.[key] || key,
      before: beforeValue,
      after: afterValue,
      changed,
      type,
    });
  });

  return results;
}

/**
 * Formate une valeur pour l'affichage
 */
export function formatValue(value: any): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Obtient la couleur pour un type de changement
 */
export function getChangeColor(type: ComparisonResult['type']): string {
  switch (type) {
    case 'added':
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20';
    case 'removed':
      return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
    case 'modified':
      return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20';
    default:
      return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800';
  }
}


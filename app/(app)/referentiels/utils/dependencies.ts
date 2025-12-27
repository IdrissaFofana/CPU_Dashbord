/**
 * Utilitaires pour la validation des dépendances
 */

export interface Dependency {
  type: 'compte' | 'organisation' | 'affiliation' | 'autre';
  count: number;
  items: DependencyItem[];
}

export interface DependencyItem {
  id: string;
  name: string;
  type: string;
  link?: string;
}

/**
 * Simule la vérification des dépendances pour un référentiel
 */
export function checkDependencies(
  referentielId: string,
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'
): Dependency[] {
  // Simulation - dans un vrai projet, appeler l'API
  const dependencies: Dependency[] = [];

  // Exemple de dépendances simulées
  if (referentielType === 'region') {
    dependencies.push({
      type: 'compte',
      count: Math.floor(Math.random() * 50) + 1,
      items: Array.from({ length: Math.min(5, Math.floor(Math.random() * 5) + 1) }, (_, i) => ({
        id: `compte-${i + 1}`,
        name: `Compte ${i + 1}`,
        type: 'utilisateur',
        link: `/controle-comptes?region=${referentielId}`,
      })),
    });
  }

  if (referentielType === 'secteur') {
    dependencies.push({
      type: 'organisation',
      count: Math.floor(Math.random() * 30) + 1,
      items: Array.from({ length: Math.min(5, Math.floor(Math.random() * 5) + 1) }, (_, i) => ({
        id: `org-${i + 1}`,
        name: `Organisation ${i + 1}`,
        type: 'entreprise',
        link: `/controle-comptes?secteur=${referentielId}`,
      })),
    });
  }

  if (referentielType === 'typeMembre') {
    dependencies.push({
      type: 'compte',
      count: Math.floor(Math.random() * 100) + 1,
      items: Array.from({ length: Math.min(5, Math.floor(Math.random() * 5) + 1) }, (_, i) => ({
        id: `membre-${i + 1}`,
        name: `Membre ${i + 1}`,
        type: 'membre',
        link: `/controle-comptes?type=${referentielId}`,
      })),
    });
  }

  return dependencies;
}

/**
 * Vérifie si un référentiel peut être supprimé
 */
export function canDelete(referentielId: string, referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'): {
  canDelete: boolean;
  reason?: string;
  dependencies: Dependency[];
} {
  const dependencies = checkDependencies(referentielId, referentielType);
  const totalDependencies = dependencies.reduce((sum, dep) => sum + dep.count, 0);

  if (totalDependencies > 0) {
    return {
      canDelete: false,
      reason: `Ce référentiel est utilisé par ${totalDependencies} élément(s). Supprimez d'abord les dépendances ou utilisez la suppression en cascade.`,
      dependencies,
    };
  }

  return {
    canDelete: true,
    dependencies: [],
  };
}


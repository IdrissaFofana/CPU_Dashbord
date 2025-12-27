/**
 * Templates pour la création rapide de référentiels
 */

export interface Template {
  id: string;
  name: string;
  description: string;
  type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
  data: Record<string, any>;
  isDefault: boolean;
  category?: string;
}

export const defaultTemplates: Template[] = [
  {
    id: 'region-default',
    name: 'Région Standard',
    description: 'Template pour créer une nouvelle région',
    type: 'region',
    isDefault: true,
    data: {
      code: '',
      libelle: '',
      description: '',
      codeIso: '',
      capitale: '',
      population: 0,
      actif: true,
    },
  },
  {
    id: 'secteur-default',
    name: 'Secteur Standard',
    description: 'Template pour créer un nouveau secteur',
    type: 'secteur',
    isDefault: true,
    data: {
      code: '',
      libelle: '',
      description: '',
      codeNace: '',
      icone: '',
      actif: true,
    },
  },
  {
    id: 'typeMembre-default',
    name: 'Type Membre Standard',
    description: 'Template pour créer un nouveau type de membre',
    type: 'typeMembre',
    isDefault: true,
    data: {
      code: '',
      libelle: '',
      description: '',
      couleur: '#3b82f6',
      icone: '',
      cotisationAnnuelle: 0,
      avantages: [],
      actif: true,
    },
  },
  {
    id: 'siteWeb-default',
    name: 'Site Web Standard',
    description: 'Template pour créer un nouveau site web',
    type: 'siteWeb',
    isDefault: true,
    data: {
      code: '',
      libelle: '',
      description: '',
      url: '',
      type: 'principal',
      responsable: '',
      logo: '',
      actif: true,
    },
  },
  {
    id: 'region-capital',
    name: 'Région Capitale',
    description: 'Template pour une région capitale',
    type: 'region',
    isDefault: false,
    category: 'Régions',
    data: {
      code: '',
      libelle: '',
      description: 'Région capitale avec administration centrale',
      codeIso: '',
      capitale: '',
      population: 0,
      actif: true,
    },
  },
  {
    id: 'secteur-tech',
    name: 'Secteur Technologique',
    description: 'Template pour un secteur technologique',
    type: 'secteur',
    isDefault: false,
    category: 'Secteurs',
    data: {
      code: '',
      libelle: '',
      description: 'Secteur des technologies de l\'information',
      codeNace: 'J',
      icone: '💻',
      actif: true,
    },
  },
];

/**
 * Obtenir les templates pour un type donné
 */
export function getTemplatesForType(type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'): Template[] {
  return defaultTemplates.filter(t => t.type === type);
}

/**
 * Obtenir un template par ID
 */
export function getTemplateById(id: string): Template | undefined {
  return defaultTemplates.find(t => t.id === id);
}

/**
 * Appliquer un template à des données
 */
export function applyTemplate(template: Template, overrides?: Record<string, any>): Record<string, any> {
  return {
    ...template.data,
    ...overrides,
  };
}


'use client';

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight,
  Layers,
  FolderTree,
  Folder,
  Circle,
  Plus,
  Trash2,
  Leaf,
  Factory,
  Hammer,
  ShoppingBag
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { HierarchyActions } from './HierarchyActions';

// Types pour la hiérarchie sectorielle
export interface Activite {
  id: string;
  name: string;
  isActive: boolean;
}

export interface SousFiliere {
  id: string;
  name: string;
  activites: Activite[];
  isActive: boolean;
}

export interface Filiere {
  id: string;
  name: string;
  sousFiliere: SousFiliere[];
  isActive: boolean;
}

export interface Secteur {
  id: string;
  name: string;
  description: string;
  icon: 'leaf' | 'factory' | 'hammer' | 'shopping';
  filieres: Filiere[];
  isActive: boolean;
}

// Données mock pour la hiérarchie sectorielle
const secteursData: Secteur[] = [
  {
    id: 'SEC-001',
    name: 'Secteur Primaire',
    description: 'Agriculture, Élevage, Pêche & Aquaculture',
    icon: 'leaf',
    isActive: true,
    filieres: [
      {
        id: 'FIL-001',
        name: 'Agriculture végétale',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-001',
            name: 'Céréales & légumineuses',
            isActive: true,
            activites: [
              { id: 'ACT-001', name: 'Riziculture', isActive: true },
              { id: 'ACT-002', name: 'Maïsiculture', isActive: true },
              { id: 'ACT-003', name: 'Mil/sorgho', isActive: true },
              { id: 'ACT-004', name: 'Soja', isActive: true },
              { id: 'ACT-005', name: 'Niébé', isActive: true },
              { id: 'ACT-006', name: 'Transformation primaire de grains', isActive: true },
              { id: 'ACT-007', name: 'Production de semences locales', isActive: true },
            ]
          },
          {
            id: 'SF-002',
            name: 'Racines, tubercules & plantain',
            isActive: true,
            activites: [
              { id: 'ACT-008', name: 'Manioc', isActive: true },
              { id: 'ACT-009', name: 'Igname', isActive: true },
              { id: 'ACT-010', name: 'Patate douce', isActive: true },
              { id: 'ACT-011', name: 'Taro', isActive: true },
              { id: 'ACT-012', name: 'Plantain', isActive: true },
              { id: 'ACT-013', name: 'Transformation (attiéké, foutou)', isActive: true },
            ]
          },
          {
            id: 'SF-003',
            name: 'Maraîchage & horticulture',
            isActive: true,
            activites: [
              { id: 'ACT-014', name: 'Tomate', isActive: true },
              { id: 'ACT-015', name: 'Oignon', isActive: true },
              { id: 'ACT-016', name: 'Piment', isActive: true },
              { id: 'ACT-017', name: 'Aubergine', isActive: true },
              { id: 'ACT-018', name: 'Légumes feuilles', isActive: true },
              { id: 'ACT-019', name: 'Fleurs ornementales', isActive: true },
            ]
          },
          {
            id: 'SF-004',
            name: 'Fruits tropicaux & export',
            isActive: true,
            activites: [
              { id: 'ACT-020', name: 'Mangue', isActive: true },
              { id: 'ACT-021', name: 'Banane dessert', isActive: true },
              { id: 'ACT-022', name: 'Ananas', isActive: true },
              { id: 'ACT-023', name: 'Papaye', isActive: true },
              { id: 'ACT-024', name: 'Avocat', isActive: true },
              { id: 'ACT-025', name: 'Noix de coco', isActive: true },
              { id: 'ACT-026', name: 'Agrumes', isActive: true },
              { id: 'ACT-027', name: 'Transformation de fruits', isActive: true },
            ]
          },
          {
            id: 'SF-005',
            name: 'Cultures de rente',
            isActive: true,
            activites: [
              { id: 'ACT-028', name: 'Cacao', isActive: true },
              { id: 'ACT-029', name: 'Café', isActive: true },
              { id: 'ACT-030', name: 'Palmier à huile', isActive: true },
              { id: 'ACT-031', name: 'Hévéa', isActive: true },
              { id: 'ACT-032', name: 'Coton', isActive: true },
              { id: 'ACT-033', name: 'Anacarde', isActive: true },
              { id: 'ACT-034', name: 'Karité', isActive: true },
              { id: 'ACT-035', name: 'Cola', isActive: true },
              { id: 'ACT-036', name: 'Tabac', isActive: true },
              { id: 'ACT-037', name: 'Canne à sucre', isActive: true },
            ]
          },
          {
            id: 'SF-006',
            name: 'Plantes aromatiques, médicinales & épices',
            isActive: true,
            activites: [
              { id: 'ACT-038', name: 'Gingembre', isActive: true },
              { id: 'ACT-039', name: 'Curcuma', isActive: true },
              { id: 'ACT-040', name: 'Poivre', isActive: true },
              { id: 'ACT-041', name: 'Vanille', isActive: true },
              { id: 'ACT-042', name: 'Plantes médicinales', isActive: true },
              { id: 'ACT-043', name: 'Huiles essentielles', isActive: true },
            ]
          },
          {
            id: 'SF-007',
            name: 'Agriculture durable',
            isActive: true,
            activites: [
              { id: 'ACT-044', name: 'Agriculture biologique', isActive: true },
              { id: 'ACT-045', name: 'Agroforesterie', isActive: true },
              { id: 'ACT-046', name: 'Permaculture', isActive: true },
              { id: 'ACT-047', name: 'Compostage', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-002',
        name: 'Élevage',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-008',
            name: 'Élevage bovin',
            isActive: true,
            activites: [
              { id: 'ACT-048', name: 'Élevage laitier', isActive: true },
              { id: 'ACT-049', name: 'Élevage viande', isActive: true },
              { id: 'ACT-050', name: 'Embouche bovine', isActive: true },
            ]
          },
          {
            id: 'SF-009',
            name: 'Élevage ovin/caprin',
            isActive: true,
            activites: [
              { id: 'ACT-051', name: 'Mouton', isActive: true },
              { id: 'ACT-052', name: 'Chèvre', isActive: true },
            ]
          },
          {
            id: 'SF-010',
            name: 'Aviculture',
            isActive: true,
            activites: [
              { id: 'ACT-053', name: 'Poulet de chair', isActive: true },
              { id: 'ACT-054', name: 'Poules pondeuses', isActive: true },
              { id: 'ACT-055', name: 'Pintade', isActive: true },
              { id: 'ACT-056', name: 'Canard', isActive: true },
            ]
          },
          {
            id: 'SF-011',
            name: 'Élevage porcin',
            isActive: true,
            activites: [
              { id: 'ACT-057', name: 'Porc', isActive: true },
            ]
          },
          {
            id: 'SF-012',
            name: 'Autres élevages',
            isActive: true,
            activites: [
              { id: 'ACT-058', name: 'Lapin (cuniculture)', isActive: true },
              { id: 'ACT-059', name: 'Escargot (héliciculture)', isActive: true },
              { id: 'ACT-060', name: 'Abeille (apiculture)', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-003',
        name: 'Pêche & Aquaculture',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-013',
            name: 'Pêche artisanale',
            isActive: true,
            activites: [
              { id: 'ACT-061', name: 'Pêche maritime', isActive: true },
              { id: 'ACT-062', name: 'Pêche continentale', isActive: true },
              { id: 'ACT-063', name: 'Pêche lagunaire', isActive: true },
            ]
          },
          {
            id: 'SF-014',
            name: 'Aquaculture',
            isActive: true,
            activites: [
              { id: 'ACT-064', name: 'Pisciculture (tilapia, silure)', isActive: true },
              { id: 'ACT-065', name: 'Crevetticulture', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-004',
        name: 'Foresterie',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-015',
            name: 'Exploitation forestière',
            isActive: true,
            activites: [
              { id: 'ACT-066', name: 'Bois d\'œuvre', isActive: true },
              { id: 'ACT-067', name: 'Bois énergie', isActive: true },
              { id: 'ACT-068', name: 'Produits forestiers non ligneux', isActive: true },
            ]
          },
          {
            id: 'SF-016',
            name: 'Reboisement',
            isActive: true,
            activites: [
              { id: 'ACT-069', name: 'Pépinière', isActive: true },
              { id: 'ACT-070', name: 'Plantation', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-005',
        name: 'Services agricoles',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-017',
            name: 'Intrants & équipements',
            isActive: true,
            activites: [
              { id: 'ACT-071', name: 'Semences', isActive: true },
              { id: 'ACT-072', name: 'Engrais', isActive: true },
              { id: 'ACT-073', name: 'Produits phytosanitaires', isActive: true },
              { id: 'ACT-074', name: 'Matériel agricole', isActive: true },
            ]
          },
          {
            id: 'SF-018',
            name: 'Services techniques',
            isActive: true,
            activites: [
              { id: 'ACT-075', name: 'Conseil agricole', isActive: true },
              { id: 'ACT-076', name: 'Mécanisation', isActive: true },
              { id: 'ACT-077', name: 'Irrigation', isActive: true },
            ]
          },
        ]
      },
    ]
  },
  {
    id: 'SEC-002',
    name: 'Secteur Secondaire',
    description: 'Industrie, Artisanat & Transformation',
    icon: 'factory',
    isActive: true,
    filieres: [
      {
        id: 'FIL-006',
        name: 'Agroalimentaire',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-019',
            name: 'Transformation cacao/café',
            isActive: true,
            activites: [
              { id: 'ACT-078', name: 'Broyage cacao', isActive: true },
              { id: 'ACT-079', name: 'Chocolaterie', isActive: true },
              { id: 'ACT-080', name: 'Torréfaction café', isActive: true },
            ]
          },
          {
            id: 'SF-020',
            name: 'Transformation céréales',
            isActive: true,
            activites: [
              { id: 'ACT-081', name: 'Minoterie', isActive: true },
              { id: 'ACT-082', name: 'Boulangerie industrielle', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-007',
        name: 'Artisanat',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-021',
            name: 'Artisanat d\'art',
            isActive: true,
            activites: [
              { id: 'ACT-083', name: 'Sculpture', isActive: true },
              { id: 'ACT-084', name: 'Peinture', isActive: true },
              { id: 'ACT-085', name: 'Vannerie', isActive: true },
              { id: 'ACT-086', name: 'Poterie', isActive: true },
            ]
          },
          {
            id: 'SF-022',
            name: 'Textile & habillement',
            isActive: true,
            activites: [
              { id: 'ACT-087', name: 'Tissage', isActive: true },
              { id: 'ACT-088', name: 'Couture', isActive: true },
              { id: 'ACT-089', name: 'Teinture', isActive: true },
              { id: 'ACT-090', name: 'Broderie', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-008',
        name: 'BTP',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-023',
            name: 'Construction',
            isActive: true,
            activites: [
              { id: 'ACT-091', name: 'Maçonnerie', isActive: true },
              { id: 'ACT-092', name: 'Charpente', isActive: true },
              { id: 'ACT-093', name: 'Plomberie', isActive: true },
              { id: 'ACT-094', name: 'Électricité bâtiment', isActive: true },
            ]
          },
        ]
      },
    ]
  },
  {
    id: 'SEC-003',
    name: 'Secteur Tertiaire',
    description: 'Commerce, Services & Numérique',
    icon: 'shopping',
    isActive: true,
    filieres: [
      {
        id: 'FIL-009',
        name: 'Commerce',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-024',
            name: 'Commerce général',
            isActive: true,
            activites: [
              { id: 'ACT-095', name: 'Détail alimentaire', isActive: true },
              { id: 'ACT-096', name: 'Grossiste', isActive: true },
              { id: 'ACT-097', name: 'Import/Export', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-010',
        name: 'Services',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-025',
            name: 'Services aux entreprises',
            isActive: true,
            activites: [
              { id: 'ACT-098', name: 'Conseil', isActive: true },
              { id: 'ACT-099', name: 'Comptabilité', isActive: true },
              { id: 'ACT-100', name: 'Formation', isActive: true },
            ]
          },
          {
            id: 'SF-026',
            name: 'Transport & Logistique',
            isActive: true,
            activites: [
              { id: 'ACT-101', name: 'Transport marchandises', isActive: true },
              { id: 'ACT-102', name: 'Entreposage', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'FIL-011',
        name: 'Numérique',
        isActive: true,
        sousFiliere: [
          {
            id: 'SF-027',
            name: 'Services digitaux',
            isActive: true,
            activites: [
              { id: 'ACT-103', name: 'Développement web/mobile', isActive: true },
              { id: 'ACT-104', name: 'E-commerce', isActive: true },
              { id: 'ACT-105', name: 'Marketing digital', isActive: true },
            ]
          },
        ]
      },
    ]
  },
];

// Composant Switch
const Switch = ({ 
  checked, 
  onChange,
  disabled = false 
}: { 
  checked: boolean; 
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`
      relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
      transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
      ${checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}
  >
    <span
      className={`
        pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 
        transition duration-200 ease-in-out
        ${checked ? 'translate-x-4' : 'translate-x-0'}
      `}
    />
  </button>
);

// Icône du secteur
const SecteurIcon = ({ icon }: { icon: Secteur['icon'] }) => {
  const icons = {
    leaf: Leaf,
    factory: Factory,
    hammer: Hammer,
    shopping: ShoppingBag,
  };
  const Icon = icons[icon];
  return <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
};

// Composant Activité
const ActiviteNode = ({ activite }: { activite: Activite }) => (
  <div className="flex items-center gap-2 py-1">
    <Circle className="h-2 w-2 text-emerald-500 fill-emerald-500" />
    <span className="text-sm text-slate-700 dark:text-slate-300">{activite.name}</span>
  </div>
);

// Composant Sous-filière
const SousFiliereNode = ({ 
  sousFiliere,
  onToggle,
  onDelete,
  onAddActivite
}: { 
  sousFiliere: SousFiliere;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddActivite: (sfId: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border-l-2 border-slate-200 dark:border-slate-700 ml-2 sm:ml-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 py-2 pl-2 sm:pl-4 pr-2 sm:pr-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{sousFiliere.name}</span>
          <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 flex-shrink-0 hidden sm:inline-flex">
            {sousFiliere.activites.length} activités
          </Badge>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start">
          <Switch checked={sousFiliere.isActive} onChange={() => onToggle(sousFiliere.id)} />
          <button
            onClick={() => onAddActivite(sousFiliere.id)}
            className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Activité</span>
          </button>
          <button
            onClick={() => onDelete(sousFiliere.id)}
            className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && sousFiliere.activites.length > 0 && (
        <div className="ml-4 sm:ml-8 py-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-4 gap-y-1 sm:gap-y-2">
          {sousFiliere.activites.map((activite) => (
            <ActiviteNode key={activite.id} activite={activite} />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant Filière
const FiliereNode = ({ 
  filiere,
  onToggle,
  onDelete,
  onAddSousFiliere,
  onToggleSousFiliere,
  onDeleteSousFiliere,
  onAddActivite
}: { 
  filiere: Filiere;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddSousFiliere: (filiereId: string) => void;
  onToggleSousFiliere: (id: string) => void;
  onDeleteSousFiliere: (id: string) => void;
  onAddActivite: (sfId: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border-l-2 border-slate-200 dark:border-slate-700 ml-2 sm:ml-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 py-2 pl-2 sm:pl-4 pr-2 sm:pr-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          <Layers className="h-4 w-4 text-blue-500 flex-shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{filiere.name}</span>
          <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 flex-shrink-0 hidden sm:inline-flex">
            {filiere.sousFiliere.length} sous-filières
          </Badge>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start">
          <Switch checked={filiere.isActive} onChange={() => onToggle(filiere.id)} />
          <button
            onClick={() => onAddSousFiliere(filiere.id)}
            className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Sous-filière</span>
          </button>
          <button
            onClick={() => onDelete(filiere.id)}
            className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && filiere.sousFiliere.length > 0 && (
        <div className="ml-2 sm:ml-4">
          {filiere.sousFiliere.map((sf) => (
            <SousFiliereNode 
              key={sf.id} 
              sousFiliere={sf}
              onToggle={onToggleSousFiliere}
              onDelete={onDeleteSousFiliere}
              onAddActivite={onAddActivite}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant Secteur
const SecteurNode = ({ 
  secteur,
  onToggle,
  onDelete,
  onAddFiliere,
  onToggleFiliere,
  onDeleteFiliere,
  onAddSousFiliere,
  onToggleSousFiliere,
  onDeleteSousFiliere,
  onAddActivite
}: { 
  secteur: Secteur;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddFiliere: (secteurId: string) => void;
  onToggleFiliere: (id: string) => void;
  onDeleteFiliere: (id: string) => void;
  onAddSousFiliere: (filiereId: string) => void;
  onToggleSousFiliere: (id: string) => void;
  onDeleteSousFiliere: (id: string) => void;
  onAddActivite: (sfId: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            )}
          </button>
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
            <SecteurIcon icon={secteur.icon} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">{secteur.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{secteur.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start flex-shrink-0">
          <Switch checked={secteur.isActive} onChange={() => onToggle(secteur.id)} />
          <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hidden sm:inline-flex">
            {secteur.filieres.length} filières
          </Badge>
          <button
            onClick={() => onAddFiliere(secteur.id)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Filière</span>
          </button>
          <button
            onClick={() => onDelete(secteur.id)}
            className="p-1.5 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && secteur.filieres.length > 0 && (
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          {secteur.filieres.map((filiere) => (
            <FiliereNode 
              key={filiere.id} 
              filiere={filiere}
              onToggle={onToggleFiliere}
              onDelete={onDeleteFiliere}
              onAddSousFiliere={onAddSousFiliere}
              onToggleSousFiliere={onToggleSousFiliere}
              onDeleteSousFiliere={onDeleteSousFiliere}
              onAddActivite={onAddActivite}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Calcul des statistiques
const getStats = () => {
  let filieres = 0;
  let sousFilières = 0;
  let activites = 0;

  secteursData.forEach(secteur => {
    filieres += secteur.filieres.length;
    secteur.filieres.forEach(filiere => {
      sousFilières += filiere.sousFiliere.length;
      filiere.sousFiliere.forEach(sf => {
        activites += sf.activites.length;
      });
    });
  });

  return { secteurs: secteursData.length, filieres, sousFilières, activites };
};

// Composant principal
export const HierarchySectorielle = () => {
  const [data] = useState<Secteur[]>(secteursData);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [expandedLevel, setExpandedLevel] = useState<number | undefined>(undefined);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [addType, setAddType] = useState<'secteur' | 'filiere' | 'sousFiliere' | 'activite'>('secteur');
  const [parentId, setParentId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  const stats = getStats();

  const handleOpenAddDrawer = (type: 'secteur' | 'filiere' | 'sousFiliere' | 'activite', parentId?: string) => {
    setAddType(type);
    setParentId(parentId || null);
    setNewName('');
    setIsAddDrawerOpen(true);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    console.log('Ajout:', { type: addType, name: newName, parentId });
    setIsAddDrawerOpen(false);
  };

  const handleToggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    const allIds = new Set<string>();
    data.forEach(secteur => {
      allIds.add(secteur.id);
      secteur.filieres.forEach(filiere => {
        allIds.add(filiere.id);
        filiere.sousFiliere.forEach(sousFiliere => {
          allIds.add(sousFiliere.id);
          sousFiliere.activites.forEach(activite => {
            allIds.add(activite.id);
          });
        });
      });
    });
    setExpanded(allIds);
    setExpandedLevel(undefined);
  };

  const handleCollapseAll = () => {
    setExpanded(new Set());
    setExpandedLevel(undefined);
  };

  const handleExpandToLevel = (level: number) => {
    const allIds = new Set<string>();
    data.forEach(secteur => {
      if (level >= 1) allIds.add(secteur.id);
      secteur.filieres.forEach(filiere => {
        if (level >= 2) allIds.add(filiere.id);
        filiere.sousFiliere.forEach(sousFiliere => {
          if (level >= 3) allIds.add(sousFiliere.id);
        });
      });
    });
    setExpanded(allIds);
    setExpandedLevel(level);
  };

  const handleDelete = (id: string) => {
    console.log('Delete:', id);
  };

  const getDrawerTitle = () => {
    switch (addType) {
      case 'secteur': return 'Ajouter un secteur';
      case 'filiere': return 'Ajouter une filière';
      case 'sousFiliere': return 'Ajouter une sous-filière';
      case 'activite': return 'Ajouter une activité';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <HierarchyActions
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onExpandToLevel={handleExpandToLevel}
        expandedLevel={expandedLevel}
      />
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Nomenclature Sectorielle</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            <span className="hidden sm:inline">Secteur → Filière → Sous-filière → Activité/Métier • </span>
            {stats.sousFilières} sous-filières • {stats.activites} métiers
          </p>
        </div>
        <Button variant="primary" onClick={() => handleOpenAddDrawer('secteur')} className="w-full sm:w-auto flex-shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Ajouter un secteur</span>
          <span className="xs:hidden">Ajouter</span>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.secteurs}</p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Secteurs</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.filieres}</p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Filières</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
          <p className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.sousFilières}</p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Sous-filières</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <p className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.activites}</p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Activités/Métiers</p>
        </div>
      </div>

      {/* Arbre sectoriel */}
      <div className="space-y-4">
        {secteursData.map((secteur) => (
          <SecteurNode 
            key={secteur.id} 
            secteur={secteur}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onAddFiliere={(secteurId) => handleOpenAddDrawer('filiere', secteurId)}
            onToggleFiliere={handleToggle}
            onDeleteFiliere={handleDelete}
            onAddSousFiliere={(filiereId) => handleOpenAddDrawer('sousFiliere', filiereId)}
            onToggleSousFiliere={handleToggle}
            onDeleteSousFiliere={handleDelete}
            onAddActivite={(sfId) => handleOpenAddDrawer('activite', sfId)}
          />
        ))}
      </div>

      {/* Drawer d'ajout */}
      <Drawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        title={getDrawerTitle()}
        size="md"
      >
        <div className="p-6 space-y-6">
          {/* Formulaire */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Nom *
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={`Nom de la ${addType}`}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {addType === 'secteur' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Description du secteur"
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button 
              variant="primary" 
              className="flex-1"
              onClick={handleAdd}
              disabled={!newName.trim()}
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setIsAddDrawerOpen(false)}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
};


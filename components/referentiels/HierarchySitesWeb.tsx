'use client';

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight,
  Globe,
  Plus,
  Trash2,
  ExternalLink,
  FolderOpen,
  Tag
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';

// Types
interface ReferentielItem {
  id: string;
  name: string;
  isActive: boolean;
}

interface Categorie {
  id: string;
  name: string;
  items: ReferentielItem[];
  isActive: boolean;
}

interface SiteWeb {
  id: string;
  name: string;
  url: string;
  categories: Categorie[];
  isActive: boolean;
}

// Données mock
const initialSitesWeb: SiteWeb[] = [
  {
    id: 'SITE-001',
    name: 'Hub CPU-PME',
    url: 'hub.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-001',
        name: 'Services Hub',
        isActive: true,
        items: [
          { id: 'ITEM-001', name: 'Adhésion', isActive: true },
          { id: 'ITEM-002', name: 'Support', isActive: true },
          { id: 'ITEM-003', name: 'Networking', isActive: true },
          { id: 'ITEM-004', name: 'Veille économique', isActive: true },
        ]
      },
      {
        id: 'CAT-002',
        name: "Types d'adhésion",
        isActive: true,
        items: [
          { id: 'ITEM-005', name: 'Standard', isActive: true },
          { id: 'ITEM-006', name: 'Premium', isActive: true },
          { id: 'ITEM-007', name: 'Gold', isActive: true },
          { id: 'ITEM-008', name: 'Platinum', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-002',
    name: 'Incubateur',
    url: 'incubateur.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-003',
        name: "Phases d'incubation",
        isActive: true,
        items: [
          { id: 'ITEM-009', name: 'Pré-incubation', isActive: true },
          { id: 'ITEM-010', name: 'Incubation', isActive: true },
          { id: 'ITEM-011', name: 'Accélération', isActive: true },
          { id: 'ITEM-012', name: 'Post-incubation', isActive: true },
        ]
      },
      {
        id: 'CAT-004',
        name: 'Services proposés',
        isActive: true,
        items: [
          { id: 'ITEM-013', name: 'Mentorat', isActive: true },
          { id: 'ITEM-014', name: 'Coaching', isActive: true },
          { id: 'ITEM-015', name: 'Formation', isActive: true },
          { id: 'ITEM-016', name: 'Networking', isActive: true },
          { id: 'ITEM-017', name: 'Financement', isActive: true },
          { id: 'ITEM-018', name: 'Hébergement', isActive: true },
        ]
      },
      {
        id: 'CAT-005',
        name: 'Secteurs ciblés',
        isActive: true,
        items: [
          { id: 'ITEM-019', name: 'Tech', isActive: true },
          { id: 'ITEM-020', name: 'Agritech', isActive: true },
          { id: 'ITEM-021', name: 'Fintech', isActive: true },
          { id: 'ITEM-022', name: 'Edtech', isActive: true },
          { id: 'ITEM-023', name: 'Healthtech', isActive: true },
          { id: 'ITEM-024', name: 'E-commerce', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-003',
    name: 'Marketplace',
    url: 'marketplace.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-006',
        name: 'Types de produits',
        isActive: true,
        items: [
          { id: 'ITEM-025', name: 'Produits finis', isActive: true },
          { id: 'ITEM-026', name: 'Matières premières', isActive: true },
          { id: 'ITEM-027', name: 'Services', isActive: true },
          { id: 'ITEM-028', name: 'Équipements', isActive: true },
        ]
      },
      {
        id: 'CAT-007',
        name: 'Modes de paiement',
        isActive: true,
        items: [
          { id: 'ITEM-029', name: 'Mobile Money', isActive: true },
          { id: 'ITEM-030', name: 'Carte bancaire', isActive: true },
          { id: 'ITEM-031', name: 'Virement', isActive: true },
          { id: 'ITEM-032', name: 'Paiement à la livraison', isActive: true },
        ]
      },
      {
        id: 'CAT-008',
        name: 'Modes de livraison',
        isActive: true,
        items: [
          { id: 'ITEM-033', name: 'Livraison express', isActive: true },
          { id: 'ITEM-034', name: 'Standard', isActive: true },
          { id: 'ITEM-035', name: 'Point relais', isActive: true },
          { id: 'ITEM-036', name: 'Retrait en magasin', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-004',
    name: "Appels d'offres",
    url: 'tenders.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-009',
        name: "Types d'appels d'offres",
        isActive: true,
        items: [
          { id: 'ITEM-037', name: 'Ouvert', isActive: true },
          { id: 'ITEM-038', name: 'Restreint', isActive: true },
          { id: 'ITEM-039', name: 'Consultation', isActive: true },
          { id: 'ITEM-040', name: 'Gré à gré', isActive: true },
        ]
      },
      {
        id: 'CAT-010',
        name: 'Domaines',
        isActive: true,
        items: [
          { id: 'ITEM-041', name: 'BTP', isActive: true },
          { id: 'ITEM-042', name: 'Fournitures', isActive: true },
          { id: 'ITEM-043', name: 'Services', isActive: true },
          { id: 'ITEM-044', name: 'Prestations intellectuelles', isActive: true },
        ]
      },
      {
        id: 'CAT-011',
        name: 'Statuts',
        isActive: true,
        items: [
          { id: 'ITEM-045', name: 'En cours', isActive: true },
          { id: 'ITEM-046', name: 'Clôturé', isActive: true },
          { id: 'ITEM-047', name: 'Attribué', isActive: true },
          { id: 'ITEM-048', name: 'Annulé', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-005',
    name: 'Financement',
    url: 'financement.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-012',
        name: 'Types de financement',
        isActive: true,
        items: [
          { id: 'ITEM-049', name: 'Prêt bancaire', isActive: true },
          { id: 'ITEM-050', name: 'Subvention', isActive: true },
          { id: 'ITEM-051', name: 'Equity', isActive: true },
          { id: 'ITEM-052', name: 'Crédit-bail', isActive: true },
          { id: 'ITEM-053', name: 'Affacturage', isActive: true },
        ]
      },
      {
        id: 'CAT-013',
        name: 'Partenaires',
        isActive: true,
        items: [
          { id: 'ITEM-054', name: 'Banques', isActive: true },
          { id: 'ITEM-055', name: 'Microfinance', isActive: true },
          { id: 'ITEM-056', name: "Fonds d'investissement", isActive: true },
          { id: 'ITEM-057', name: 'Bailleurs de fonds', isActive: true },
        ]
      },
      {
        id: 'CAT-014',
        name: "Critères d'éligibilité",
        isActive: true,
        items: [
          { id: 'ITEM-058', name: 'PME formelle', isActive: true },
          { id: 'ITEM-059', name: "Chiffre d'affaires minimum", isActive: true },
          { id: 'ITEM-060', name: 'Ancienneté', isActive: true },
          { id: 'ITEM-061', name: 'Secteur éligible', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-006',
    name: 'CPU Académie',
    url: 'academie.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-015',
        name: 'Types de formation',
        isActive: true,
        items: [
          { id: 'ITEM-062', name: 'Présentiel', isActive: true },
          { id: 'ITEM-063', name: 'En ligne', isActive: true },
          { id: 'ITEM-064', name: 'Hybride', isActive: true },
          { id: 'ITEM-065', name: 'Bootcamp', isActive: true },
        ]
      },
      {
        id: 'CAT-016',
        name: 'Niveaux',
        isActive: true,
        items: [
          { id: 'ITEM-066', name: 'Débutant', isActive: true },
          { id: 'ITEM-067', name: 'Intermédiaire', isActive: true },
          { id: 'ITEM-068', name: 'Avancé', isActive: true },
          { id: 'ITEM-069', name: 'Expert', isActive: true },
        ]
      },
      {
        id: 'CAT-017',
        name: 'Certifications',
        isActive: true,
        items: [
          { id: 'ITEM-070', name: 'Certificat CPU', isActive: true },
          { id: 'ITEM-071', name: 'Diplôme', isActive: true },
          { id: 'ITEM-072', name: 'Badge numérique', isActive: true },
          { id: 'ITEM-073', name: 'Attestation', isActive: true },
        ]
      },
    ]
  },
  {
    id: 'SITE-007',
    name: 'Événements',
    url: 'events.cpu-pme.ci',
    isActive: true,
    categories: [
      {
        id: 'CAT-018',
        name: "Types d'événements",
        isActive: true,
        items: [
          { id: 'ITEM-074', name: 'Conférence', isActive: true },
          { id: 'ITEM-075', name: 'Atelier', isActive: true },
          { id: 'ITEM-076', name: 'Networking', isActive: true },
          { id: 'ITEM-077', name: 'Salon', isActive: true },
          { id: 'ITEM-078', name: 'Forum', isActive: true },
          { id: 'ITEM-079', name: 'Webinaire', isActive: true },
        ]
      },
      {
        id: 'CAT-019',
        name: 'Formats',
        isActive: true,
        items: [
          { id: 'ITEM-080', name: 'Présentiel', isActive: true },
          { id: 'ITEM-081', name: 'Virtuel', isActive: true },
          { id: 'ITEM-082', name: 'Hybride', isActive: true },
        ]
      },
      {
        id: 'CAT-020',
        name: 'Public cible',
        isActive: true,
        items: [
          { id: 'ITEM-083', name: 'Entrepreneurs', isActive: true },
          { id: 'ITEM-084', name: 'Investisseurs', isActive: true },
          { id: 'ITEM-085', name: 'Partenaires', isActive: true },
          { id: 'ITEM-086', name: 'Grand public', isActive: true },
        ]
      },
    ]
  },
];

// Composant Switch
const Switch = ({ 
  checked, 
  onChange 
}: { 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={(e) => {
      e.stopPropagation();
      onChange(!checked);
    }}
    className={`
      relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
      transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
      ${checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}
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

// Composant Item de référentiel
const ReferentielItemNode = ({ 
  item,
  onToggle,
  onDelete
}: { 
  item: ReferentielItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) => (
  <div className={`flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${!item.isActive ? 'opacity-50' : ''}`}>
    <div className="flex items-center gap-2">
      <Tag className="h-3.5 w-3.5 text-slate-400" />
      <span className="text-sm text-slate-700 dark:text-slate-300">{item.name}</span>
    </div>
    <div className="flex items-center gap-2">
      <Switch checked={item.isActive} onChange={() => onToggle(item.id)} />
      <button
        onClick={() => onDelete(item.id)}
        className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);

// Composant Catégorie
const CategorieNode = ({ 
  categorie,
  onToggle,
  onDelete,
  onAddItem,
  onToggleItem,
  onDeleteItem
}: { 
  categorie: Categorie;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddItem: (categorieId: string) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className={`border-l-2 border-slate-200 dark:border-slate-700 ml-4 ${!categorie.isActive ? 'opacity-60' : ''}`}>
      <div className="flex items-center justify-between py-2 pl-4 pr-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          <FolderOpen className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{categorie.name}</span>
          <span className="text-xs text-slate-400">({categorie.items.length})</span>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={categorie.isActive} onChange={() => onToggle(categorie.id)} />
          <button
            onClick={() => onAddItem(categorie.id)}
            className="p-1 text-slate-400 hover:text-emerald-500 dark:text-slate-500 dark:hover:text-emerald-400 transition-colors"
            title="Ajouter un élément"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(categorie.id)}
            className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && categorie.items.length > 0 && (
        <div className="ml-6 space-y-1 pb-2">
          {categorie.items.map((item) => (
            <ReferentielItemNode 
              key={item.id} 
              item={item}
              onToggle={onToggleItem}
              onDelete={onDeleteItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant Site Web
const SiteWebNode = ({ 
  site,
  onToggle,
  onDelete,
  onAddCategorie,
  onToggleCategorie,
  onDeleteCategorie,
  onAddItem,
  onToggleItem,
  onDeleteItem
}: { 
  site: SiteWeb;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddCategorie: (siteId: string) => void;
  onToggleCategorie: (id: string) => void;
  onDeleteCategorie: (id: string) => void;
  onAddItem: (categorieId: string) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden ${!site.isActive ? 'opacity-60' : ''}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            )}
          </button>
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 flex-shrink-0">
            <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">{site.name}</p>
            <a 
              href={`https://${site.url}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors truncate"
            >
              {site.url}
              <ExternalLink className="h-3 w-3 flex-shrink-0" />
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start flex-shrink-0">
          <Switch checked={site.isActive} onChange={() => onToggle(site.id)} />
          <Badge variant={site.isActive ? 'green' : 'gray'} className="text-xs flex-shrink-0 hidden sm:inline-flex">
            {site.isActive ? 'Actif' : 'Inactif'}
          </Badge>
          <button
            onClick={() => onAddCategorie(site.id)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Catégorie</span>
          </button>
          <button
            onClick={() => onDelete(site.id)}
            className="p-1.5 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 mb-3 ml-10">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Catégories de référentiels
            </span>
          </div>
          {site.categories.length > 0 ? (
            <div className="ml-6 space-y-2">
              {site.categories.map((categorie) => (
                <CategorieNode 
                  key={categorie.id} 
                  categorie={categorie}
                  onToggle={onToggleCategorie}
                  onDelete={onDeleteCategorie}
                  onAddItem={onAddItem}
                  onToggleItem={onToggleItem}
                  onDeleteItem={onDeleteItem}
                />
              ))}
            </div>
          ) : (
            <p className="ml-10 text-sm text-slate-400 italic">Aucune catégorie</p>
          )}
        </div>
      )}
    </div>
  );
};

// Composant principal
export const HierarchySitesWeb = () => {
  const [data, setData] = useState<SiteWeb[]>(initialSitesWeb);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [addType, setAddType] = useState<'site' | 'categorie' | 'item'>('site');
  const [parentId, setParentId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  // Stats
  const stats = {
    sites: data.length,
    sitesActifs: data.filter(s => s.isActive).length,
    categories: data.reduce((acc, s) => acc + s.categories.length, 0),
    items: data.reduce((acc, s) => acc + s.categories.reduce((a, c) => a + c.items.length, 0), 0),
  };

  const handleOpenAddDrawer = (type: 'site' | 'categorie' | 'item', pId?: string) => {
    setAddType(type);
    setParentId(pId || null);
    setNewName('');
    setNewUrl('');
    setIsAddDrawerOpen(true);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    console.log('Ajout:', { type: addType, name: newName, url: newUrl, parentId });
    setIsAddDrawerOpen(false);
  };

  // Toggle site
  const handleToggleSite = (id: string) => {
    setData(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
  };

  // Toggle catégorie
  const handleToggleCategorie = (id: string) => {
    setData(prev => prev.map(s => ({
      ...s,
      categories: s.categories.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c)
    })));
  };

  // Toggle item
  const handleToggleItem = (id: string) => {
    setData(prev => prev.map(s => ({
      ...s,
      categories: s.categories.map(c => ({
        ...c,
        items: c.items.map(i => i.id === id ? { ...i, isActive: !i.isActive } : i)
      }))
    })));
  };

  // Delete site
  const handleDeleteSite = (id: string) => {
    setData(prev => prev.filter(s => s.id !== id));
  };

  // Delete catégorie
  const handleDeleteCategorie = (id: string) => {
    setData(prev => prev.map(s => ({
      ...s,
      categories: s.categories.filter(c => c.id !== id)
    })));
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    setData(prev => prev.map(s => ({
      ...s,
      categories: s.categories.map(c => ({
        ...c,
        items: c.items.filter(i => i.id !== id)
      }))
    })));
  };

  const getDrawerTitle = () => {
    switch (addType) {
      case 'site': return 'Ajouter un site web';
      case 'categorie': return 'Ajouter une catégorie';
      case 'item': return 'Ajouter un élément';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Référentiels des Sites Web</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gérer les catégories et données référentielles pour chaque site
          </p>
        </div>
        <Button variant="primary" onClick={() => handleOpenAddDrawer('site')} className="w-full sm:w-auto flex-shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Ajouter un site</span>
          <span className="xs:hidden">Ajouter</span>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.sites}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Sites web</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.sitesActifs}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Sites actifs</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.categories}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Catégories</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.items}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Éléments</p>
        </div>
      </div>

      {/* Liste des sites */}
      <div className="space-y-4">
        {data.map((site) => (
          <SiteWebNode 
            key={site.id} 
            site={site}
            onToggle={handleToggleSite}
            onDelete={handleDeleteSite}
            onAddCategorie={(siteId) => handleOpenAddDrawer('categorie', siteId)}
            onToggleCategorie={handleToggleCategorie}
            onDeleteCategorie={handleDeleteCategorie}
            onAddItem={(categorieId) => handleOpenAddDrawer('item', categorieId)}
            onToggleItem={handleToggleItem}
            onDeleteItem={handleDeleteItem}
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
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Nom *
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={
                  addType === 'site' ? 'Ex: Made in CI' : 
                  addType === 'categorie' ? 'Ex: Types de produits' : 
                  'Ex: Artisanat'
                }
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {addType === 'site' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  URL
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 text-sm">
                    https://
                  </span>
                  <input
                    type="text"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="madeinci.cpu-pme.ci"
                    className="flex-1 px-4 py-2.5 text-sm rounded-r-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}
          </div>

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


'use client';

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight,
  MapPin,
  Building2,
  Home,
  Map,
  Plus,
  Trash2,
  Users
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { HierarchyActions } from './HierarchyActions';

// Types pour la hiérarchie territoriale
export interface Quartier {
  id: string;
  name: string;
  type: 'quartier' | 'village';
  isActive: boolean;
}

export interface Commune {
  id: string;
  name: string;
  quartiers: Quartier[];
  isActive: boolean;
}

export interface Ville {
  id: string;
  name: string;
  communes: Commune[];
  isActive: boolean;
}

export interface Region {
  id: string;
  name: string;
  zone: 'Nord' | 'Sud' | 'Est' | 'Ouest' | 'Centre';
  villes: Ville[];
  membresCount: number;
  isActive: boolean;
}

// Données mock pour la hiérarchie territoriale
const territoireData: Region[] = [
  {
    id: 'REG-001',
    name: 'LAGUNES',
    zone: 'Sud',
    membresCount: 8456,
    isActive: true,
    villes: [
      {
        id: 'VIL-001',
        name: 'Abidjan',
        isActive: true,
        communes: [
          {
            id: 'COM-001',
            name: 'Abobo',
            isActive: true,
            quartiers: [
              { id: 'QUA-001', name: 'Abobo-Baoulé', type: 'quartier', isActive: true },
              { id: 'QUA-002', name: 'PK18', type: 'quartier', isActive: true },
              { id: 'QUA-003', name: 'Sagbé', type: 'quartier', isActive: true },
              { id: 'QUA-004', name: 'Avocatier', type: 'quartier', isActive: true },
            ]
          },
          {
            id: 'COM-002',
            name: 'Cocody',
            isActive: true,
            quartiers: [
              { id: 'QUA-010', name: 'Riviera', type: 'quartier', isActive: true },
              { id: 'QUA-011', name: 'Angré', type: 'quartier', isActive: true },
              { id: 'QUA-012', name: 'Deux Plateaux', type: 'quartier', isActive: true },
            ]
          },
          {
            id: 'COM-003',
            name: 'Yopougon',
            isActive: true,
            quartiers: [
              { id: 'QUA-023', name: 'Maroc', type: 'quartier', isActive: true },
              { id: 'QUA-024', name: 'Wassakara', type: 'quartier', isActive: true },
            ]
          },
        ]
      },
      {
        id: 'VIL-002',
        name: 'Dabou',
        isActive: true,
        communes: [
          {
            id: 'COM-011',
            name: 'Dabou Centre',
            isActive: true,
            quartiers: [
              { id: 'QUA-027', name: 'Débrimou', type: 'village', isActive: true },
            ]
          },
        ]
      },
    ]
  },
  {
    id: 'REG-002',
    name: 'SAVANES',
    zone: 'Nord',
    membresCount: 2340,
    isActive: true,
    villes: [
      {
        id: 'VIL-004',
        name: 'Korhogo',
        isActive: true,
        communes: [
          {
            id: 'COM-013',
            name: 'Korhogo Centre',
            isActive: true,
            quartiers: [
              { id: 'QUA-030', name: 'Sinématiali', type: 'quartier', isActive: true },
            ]
          },
        ]
      },
    ]
  },
  {
    id: 'REG-003',
    name: 'MONTAGNES',
    zone: 'Ouest',
    membresCount: 3120,
    isActive: true,
    villes: [
      {
        id: 'VIL-007',
        name: 'Man',
        isActive: true,
        communes: [
          {
            id: 'COM-017',
            name: 'Man Centre',
            isActive: true,
            quartiers: [
              { id: 'QUA-035', name: 'Libreville', type: 'quartier', isActive: true },
            ]
          },
        ]
      },
    ]
  },
  {
    id: 'REG-004',
    name: 'HAUT-SASSANDRA',
    zone: 'Centre',
    membresCount: 4560,
    isActive: true,
    villes: [
      {
        id: 'VIL-009',
        name: 'Daloa',
        isActive: true,
        communes: [
          {
            id: 'COM-019',
            name: 'Daloa Centre',
            isActive: true,
            quartiers: [
              { id: 'QUA-038', name: 'Tazibouo', type: 'quartier', isActive: true },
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
    onClick={(e) => {
      e.stopPropagation();
      onChange(!checked);
    }}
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

// Composant Quartier/Village
const QuartierNode = ({ 
  quartier,
  onToggle,
  onDelete 
}: { 
  quartier: Quartier;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) => (
  <div className={`flex items-center justify-between py-2 pl-4 ${!quartier.isActive ? 'opacity-50' : ''}`}>
    <div className="flex items-center gap-2">
      <Home className="h-4 w-4 text-slate-400 dark:text-slate-500" />
      <span className="text-sm text-slate-700 dark:text-slate-300">{quartier.name}</span>
      <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700">
        {quartier.type}
      </Badge>
    </div>
    <div className="flex items-center gap-3">
      <Switch checked={quartier.isActive} onChange={() => onToggle(quartier.id)} />
      <button
        onClick={() => onDelete(quartier.id)}
        className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </div>
);

// Composant Commune
const CommuneNode = ({ 
  commune,
  expanded,
  onToggle,
  onDelete,
  onAddVillage,
  onToggleQuartier,
  onDeleteQuartier
}: { 
  commune: Commune;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddVillage: (communeId: string) => void;
  onToggleQuartier: (id: string) => void;
  onDeleteQuartier: (id: string) => void;
}) => {
  const isExpanded = expanded.has(commune.id);

  return (
    <div className={`border-l-2 border-slate-200 dark:border-slate-700 ml-4 ${!commune.isActive ? 'opacity-60' : ''}`}>
      <div className="flex items-center justify-between py-2 pl-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2">
          <button onClick={() => onToggle(commune.id)} className="p-0.5">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          <MapPin className="h-4 w-4 text-emerald-500" />
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{commune.name}</span>
          <span className="text-xs text-slate-400">({commune.quartiers.length})</span>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={commune.isActive} onChange={() => onToggle(commune.id)} />
          <button
            onClick={() => onAddVillage(commune.id)}
            className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(commune.id)}
            className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && commune.quartiers.length > 0 && (
        <div className="ml-6 border-l-2 border-slate-100 dark:border-slate-800">
          {commune.quartiers.map((quartier) => (
            <QuartierNode 
              key={quartier.id} 
              quartier={quartier}
              onToggle={onToggleQuartier}
              onDelete={onDeleteQuartier}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant Ville
const VilleNode = ({ 
  ville,
  expanded,
  onToggle,
  onDelete,
  onAddCommune,
  onToggleCommune,
  onDeleteCommune,
  onAddVillage,
  onToggleQuartier,
  onDeleteQuartier
}: { 
  ville: Ville;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddCommune: (villeId: string) => void;
  onToggleCommune: (id: string) => void;
  onDeleteCommune: (id: string) => void;
  onAddVillage: (communeId: string) => void;
  onToggleQuartier: (id: string) => void;
  onDeleteQuartier: (id: string) => void;
}) => {
  const isExpanded = expanded.has(ville.id);

  return (
    <div className={`border-l-2 border-slate-200 dark:border-slate-700 ml-4 ${!ville.isActive ? 'opacity-60' : ''}`}>
      <div className="flex items-center justify-between py-2 pl-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2">
          <button onClick={() => onToggle(ville.id)} className="p-0.5">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          <Building2 className="h-4 w-4 text-blue-500" />
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{ville.name}</span>
          <span className="text-xs text-slate-400">({ville.communes.length} communes)</span>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={ville.isActive} onChange={() => onToggle(ville.id)} />
          <button
            onClick={() => onAddCommune(ville.id)}
            className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(ville.id)}
            className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && ville.communes.length > 0 && (
        <div className="ml-6">
          {ville.communes.map((commune) => (
            <CommuneNode 
              key={commune.id} 
              commune={commune}
              expanded={expanded}
              onToggle={(id) => {
                setExpanded(prev => {
                  const next = new Set(prev);
                  if (next.has(id)) {
                    next.delete(id);
                  } else {
                    next.add(id);
                  }
                  return next;
                });
              }}
              onDelete={onDeleteCommune}
              onAddVillage={onAddVillage}
              onToggleQuartier={onToggleQuartier}
              onDeleteQuartier={onDeleteQuartier}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant Région
const RegionNode = ({ 
  region,
  expanded,
  onToggle,
  onDelete,
  onAddVille,
  onToggleVille,
  onDeleteVille,
  onAddCommune,
  onToggleCommune,
  onDeleteCommune,
  onAddVillage,
  onToggleQuartier,
  onDeleteQuartier
}: { 
  region: Region;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddVille: (regionId: string) => void;
  onToggleVille: (id: string) => void;
  onDeleteVille: (id: string) => void;
  onAddCommune: (villeId: string) => void;
  onToggleCommune: (id: string) => void;
  onDeleteCommune: (id: string) => void;
  onAddVillage: (communeId: string) => void;
  onToggleQuartier: (id: string) => void;
  onDeleteQuartier: (id: string) => void;
}) => {
  const isExpanded = expanded.has(region.id);

  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden ${!region.isActive ? 'opacity-60' : ''}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button onClick={() => onToggle(region.id)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            )}
          </button>
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
            <Map className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">{region.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {region.villes.length} villes • {region.membresCount.toLocaleString('fr-FR')} membres
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start flex-shrink-0">
          <Switch checked={region.isActive} onChange={() => onToggle(region.id)} />
          <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 flex-shrink-0 hidden sm:inline-flex">
            {region.zone}
          </Badge>
          <button
            onClick={() => onAddVille(region.id)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Ville</span>
          </button>
          <button
            onClick={() => onDelete(region.id)}
            className="p-1.5 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && region.villes.length > 0 && (
        <div className="px-4 pb-4">
          {region.villes.map((ville) => (
            <VilleNode 
              key={ville.id} 
              ville={ville}
              expanded={expanded}
              onToggle={(id) => {
                setExpanded(prev => {
                  const next = new Set(prev);
                  if (next.has(id)) {
                    next.delete(id);
                  } else {
                    next.add(id);
                  }
                  return next;
                });
              }}
              onDelete={onDeleteVille}
              onAddCommune={onAddCommune}
              onToggleCommune={onToggleCommune}
              onDeleteCommune={onDeleteCommune}
              onAddVillage={onAddVillage}
              onToggleQuartier={onToggleQuartier}
              onDeleteQuartier={onDeleteQuartier}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant principal
export const HierarchyTerritoriale = () => {
  const [data, setData] = useState<Region[]>(territoireData);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [expandedLevel, setExpandedLevel] = useState<number | undefined>(undefined);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [addType, setAddType] = useState<'region' | 'ville' | 'commune' | 'village'>('region');
  const [parentId, setParentId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newZone, setNewZone] = useState<Region['zone']>('Sud');

  const handleOpenAddDrawer = (type: 'region' | 'ville' | 'commune' | 'village', pId?: string) => {
    setAddType(type);
    setParentId(pId || null);
    setNewName('');
    setIsAddDrawerOpen(true);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    console.log('Ajout:', { type: addType, name: newName, zone: newZone, parentId });
    setIsAddDrawerOpen(false);
  };

  // Toggle pour les régions
  const handleToggleRegion = (id: string) => {
    setData(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
  };

  // Toggle pour les villes
  const handleToggleVille = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.map(v => v.id === id ? { ...v, isActive: !v.isActive } : v)
    })));
  };

  // Toggle pour les communes
  const handleToggleCommune = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.map(v => ({
        ...v,
        communes: v.communes.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c)
      }))
    })));
  };

  // Toggle pour les quartiers/villages
  const handleToggleQuartier = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.map(v => ({
        ...v,
        communes: v.communes.map(c => ({
          ...c,
          quartiers: c.quartiers.map(q => q.id === id ? { ...q, isActive: !q.isActive } : q)
        }))
      }))
    })));
  };

  // Delete région
  const handleDeleteRegion = (id: string) => {
    setData(prev => prev.filter(r => r.id !== id));
  };

  // Delete ville
  const handleDeleteVille = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.filter(v => v.id !== id)
    })));
  };

  // Delete commune
  const handleDeleteCommune = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.map(v => ({
        ...v,
        communes: v.communes.filter(c => c.id !== id)
      }))
    })));
  };

  // Delete quartier
  const handleDeleteQuartier = (id: string) => {
    setData(prev => prev.map(r => ({
      ...r,
      villes: r.villes.map(v => ({
        ...v,
        communes: v.communes.map(c => ({
          ...c,
          quartiers: c.quartiers.filter(q => q.id !== id)
        }))
      }))
    })));
  };

  const handleExpandAll = () => {
    const allIds = new Set<string>();
    data.forEach(region => {
      allIds.add(region.id);
      region.villes.forEach(ville => {
        allIds.add(ville.id);
        ville.communes.forEach(commune => {
          allIds.add(commune.id);
          commune.quartiers.forEach(quartier => {
            allIds.add(quartier.id);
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
    data.forEach(region => {
      if (level >= 1) allIds.add(region.id);
      region.villes.forEach(ville => {
        if (level >= 2) allIds.add(ville.id);
        ville.communes.forEach(commune => {
          if (level >= 3) allIds.add(commune.id);
        });
      });
    });
    setExpanded(allIds);
    setExpandedLevel(level);
  };

  const getDrawerTitle = () => {
    switch (addType) {
      case 'region': return 'Ajouter une région';
      case 'ville': return 'Ajouter une ville';
      case 'commune': return 'Ajouter une commune';
      case 'village': return 'Ajouter un village/quartier';
    }
  };

  // Stats
  const stats = {
    regions: data.length,
    villes: data.reduce((acc, r) => acc + r.villes.length, 0),
    communes: data.reduce((acc, r) => acc + r.villes.reduce((a, v) => a + v.communes.length, 0), 0),
    membres: data.reduce((acc, r) => acc + r.membresCount, 0),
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
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Hiérarchie Territoriale</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Région → Ville → Commune → Village/Quartier
          </p>
        </div>
        <Button variant="primary" onClick={() => handleOpenAddDrawer('region')} className="w-full sm:w-auto flex-shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Ajouter une région</span>
          <span className="xs:hidden">Ajouter</span>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.regions}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Régions</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.villes}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Villes</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.communes}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Communes</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.membres.toLocaleString('fr-FR')}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Membres total</p>
        </div>
      </div>

      {/* Arbre territorial */}
      <div className="space-y-4">
        {data.map((region) => (
          <RegionNode 
            key={region.id} 
            region={region}
            expanded={expanded}
            onToggle={(id) => {
              setExpanded(prev => {
                const next = new Set(prev);
                if (next.has(id)) {
                  next.delete(id);
                } else {
                  next.add(id);
                }
                return next;
              });
            }}
            onDelete={handleDeleteRegion}
            onAddVille={(regionId) => handleOpenAddDrawer('ville', regionId)}
            onToggleVille={handleToggleVille}
            onDeleteVille={handleDeleteVille}
            onAddCommune={(villeId) => handleOpenAddDrawer('commune', villeId)}
            onToggleCommune={handleToggleCommune}
            onDeleteCommune={handleDeleteCommune}
            onAddVillage={(communeId) => handleOpenAddDrawer('village', communeId)}
            onToggleQuartier={handleToggleQuartier}
            onDeleteQuartier={handleDeleteQuartier}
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
                placeholder={`Nom de la ${addType}`}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {addType === 'region' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Zone géographique
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {(['Nord', 'Sud', 'Est', 'Ouest', 'Centre'] as const).map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setNewZone(zone)}
                      className={`p-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        newZone === zone
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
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


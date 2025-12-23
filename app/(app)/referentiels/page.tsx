'use client';

import { useState } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  Filter,
  Edit2,
  Trash2,
  MapPin,
  Building2,
  Users,
  Globe,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { 
  mockRegions, 
  mockSecteurs, 
  mockTypesMembres, 
  mockSitesWeb,
  referentielStats,
  type Region,
  type Secteur,
  type TypeMembre,
  type SiteWeb
} from './data';
import { 
  HierarchyTerritoriale,
  HierarchySectorielle,
  HierarchyTypesMembres,
  HierarchySitesWeb
} from '@/components/referentiels';

type TabType = 'regions' | 'secteurs' | 'typesMembres' | 'sitesWeb';

interface Tab {
  id: TabType;
  label: string;
  icon: typeof Database;
  count: number;
}

const tabs: Tab[] = [
  { id: 'regions', label: 'Régions', icon: MapPin, count: referentielStats.regions.total },
  { id: 'secteurs', label: 'Secteurs', icon: Building2, count: referentielStats.secteurs.total },
  { id: 'typesMembres', label: 'Types de membres', icon: Users, count: referentielStats.typesMembres.total },
  { id: 'sitesWeb', label: 'Sites web', icon: Globe, count: referentielStats.sitesWeb.total },
];

// Composant pour le badge de statut actif/inactif
const StatusBadge = ({ actif }: { actif: boolean }) => (
  <Badge 
    variant="outline" 
    className={`text-xs ${actif 
      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' 
      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
    }`}
  >
    {actif ? (
      <><CheckCircle2 className="h-3 w-3 mr-1" /> Actif</>
    ) : (
      <><XCircle className="h-3 w-3 mr-1" /> Inactif</>
    )}
  </Badge>
);

// Composant pour afficher la couleur d'un type de membre
const ColorBadge = ({ couleur, libelle }: { couleur: string; libelle: string }) => (
  <div className="flex items-center gap-2">
    <div 
      className="h-4 w-4 rounded-full border border-slate-200 dark:border-slate-700 flex-shrink-0" 
      style={{ backgroundColor: couleur }} 
    />
    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{libelle}</span>
  </div>
);

// Composant pour le type de site web
const SiteTypeBadge = ({ type }: { type: SiteWeb['type'] }) => {
  const colors = {
    principal: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400',
    commercial: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
    institutionnel: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400',
    partenaire: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
  };
  const labels = { 
    principal: 'Principal', 
    commercial: 'Commercial', 
    institutionnel: 'Institutionnel',
    partenaire: 'Partenaire'
  };
  
  return (
    <Badge variant="outline" className={`text-xs ${colors[type]}`}>
      {labels[type]}
    </Badge>
  );
};

export default function ReferentielsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('regions');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Region | Secteur | TypeMembre | SiteWeb | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Filtrer les données selon la recherche
  const filterData = <T extends { libelle: string; code: string }>(data: T[]): T[] => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(
      item => item.libelle.toLowerCase().includes(query) || item.code.toLowerCase().includes(query)
    );
  };

  const handleEdit = (item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setIsDrawerOpen(true);
  };

  const handleAdd = () => {
    setSelectedItem(null);
    setIsDrawerOpen(true);
  };

  const handleDelete = (item: Region | Secteur | TypeMembre | SiteWeb) => {
    setSelectedItem(item);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    console.log('Suppression de:', selectedItem);
    setIsDeleteConfirmOpen(false);
    setSelectedItem(null);
  };

  const getTabLabel = () => {
    const tab = tabs.find(t => t.id === activeTab);
    if (!tab) return 'Élément';
    // Retirer le 's' final pour le singulier
    return tab.label.endsWith('s') ? tab.label.slice(0, -1) : tab.label;
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Référentiels</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestion des données de référence du système
          </p>
        </div>
        <Button variant="primary" size="md" onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter
        </Button>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {tabs.map((tab) => {
          const stats = referentielStats[tab.id];
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 sm:p-4 rounded-lg border transition-all text-left ${
                activeTab === tab.id
                  ? 'border-emerald-500 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                  activeTab === tab.id 
                    ? 'bg-emerald-100 dark:bg-emerald-800/30' 
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}>
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    activeTab === tab.id 
                      ? 'text-emerald-600 dark:text-emerald-400' 
                      : 'text-slate-500 dark:text-slate-400'
                  }`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] xs:text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide truncate">
                    {tab.label}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</p>
                </div>
              </div>
              <p className="text-[10px] xs:text-xs text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2">
                {stats.actifs} actif{stats.actifs > 1 ? 's' : ''}
              </p>
            </button>
          );
        })}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder={`Rechercher dans ${tabs.find(t => t.id === activeTab)?.label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
          />
        </div>
        <Button variant="outline" size="md" className="w-full sm:w-auto">
          <Filter className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Filtres</span>
          <ChevronDown className="h-4 w-4 xs:ml-2" />
        </Button>
      </div>

      {/* Onglets sur mobile */}
      <div className="sm:hidden">
        <select
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value as TabType)}
          className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label} ({tab.count})
            </option>
          ))}
        </select>
      </div>

      {/* Tableau des données */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
        {/* Onglets desktop */}
        <div className="hidden sm:flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.label.split(' ')[0]}</span>
                <Badge variant="gray" className="text-xs ml-1 flex-shrink-0">{tab.count}</Badge>
              </button>
            );
          })}
        </div>

        {/* Contenu des onglets */}
        <div className="overflow-x-auto">
          {/* Hiérarchie Territoriale (Régions) */}
          {activeTab === 'regions' && (
            <div className="p-4 sm:p-6">
              <HierarchyTerritoriale />
            </div>
          )}

          {/* Nomenclature Sectorielle */}
          {activeTab === 'secteurs' && (
            <div className="p-4 sm:p-6">
              <HierarchySectorielle />
            </div>
          )}

          {/* Types de Membres & Sous-Profils */}
          {activeTab === 'typesMembres' && (
            <div className="p-4 sm:p-6">
              <HierarchyTypesMembres />
            </div>
          )}

          {/* Sites Web avec hiérarchie */}
          {activeTab === 'sitesWeb' && (
            <div className="p-4 sm:p-6">
              <HierarchySitesWeb />
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-3">
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center sm:text-left">
            Affichage de <span className="font-medium text-slate-700 dark:text-slate-300">1</span> à{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {activeTab === 'regions' ? filterData(mockRegions).length :
               activeTab === 'secteurs' ? filterData(mockSecteurs).length :
               activeTab === 'typesMembres' ? filterData(mockTypesMembres).length :
               filterData(mockSitesWeb).length}
            </span>{' '}
            résultats
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
            <Button variant="outline" size="sm" disabled className="flex-1 sm:flex-initial">Précédent</Button>
            <Button variant="outline" size="sm" disabled className="flex-1 sm:flex-initial">Suivant</Button>
          </div>
        </div>
      </div>

      {/* Drawer d'édition/ajout */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedItem(null);
        }}
        title={selectedItem ? `Modifier ${getTabLabel()}` : `Ajouter ${getTabLabel()}`}
        size="md"
        resizable={true}
      >
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Code
              </label>
              <input
                type="text"
                defaultValue={selectedItem?.code || ''}
                placeholder="Ex: REG-001"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Libellé
              </label>
              <input
                type="text"
                defaultValue={selectedItem?.libelle || ''}
                placeholder="Nom du référentiel"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
              />
            </div>
            
            {/* Champs spécifiques selon l'onglet */}
            {activeTab === 'sitesWeb' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  URL
                </label>
                <input
                  type="url"
                  defaultValue={(selectedItem as SiteWeb)?.url || ''}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
              </div>
            )}
            
            {activeTab === 'typesMembres' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Cotisation annuelle (FCFA)
                </label>
                <input
                  type="number"
                  defaultValue={(selectedItem as TypeMembre)?.cotisationAnnuelle || ''}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                defaultValue={selectedItem?.description || ''}
                placeholder="Description optionnelle"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="actif"
                defaultChecked={selectedItem?.actif ?? true}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="actif" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Actif
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="primary" className="flex-1">
              {selectedItem ? 'Enregistrer' : 'Créer'}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsDrawerOpen(false);
                setSelectedItem(null);
              }}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Modal de confirmation de suppression */}
      <Drawer
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setSelectedItem(null);
        }}
        title="Confirmer la suppression"
        size="sm"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Êtes-vous sûr de vouloir supprimer{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {selectedItem?.libelle}
                </span>{' '}
                ?
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Cette action est irréversible.
              </p>
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              Supprimer
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsDeleteConfirmOpen(false);
                setSelectedItem(null);
              }}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

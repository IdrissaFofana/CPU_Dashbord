'use client';

import { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  Edit2,
  Trash2,
  Eye,
  LayoutGrid,
  Crown,
  Building,
  User,
  Briefcase,
  Heart,
  Factory,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  Mail,
  Phone,
  Shield,
  BadgeCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { 
  mockHierarchie,
  mockFederations,
  mockIndividuels,
  mockEntreprises,
  mockAssociatifs,
  mockIndustriels,
  comptesStats,
  type CompteHierarchie,
  type CompteFederation,
  type CompteIndividuel,
  type CompteEntreprise,
  type CompteAssociatif,
  type CompteIndustriel,
  type Compte
} from './data';
import { HierarchyTree } from './HierarchyTree';

type TabType = 'total' | 'hierarchie' | 'federations' | 'individuels' | 'entreprises' | 'associatifs' | 'industriels';

interface Tab {
  id: TabType;
  label: string;
  icon: typeof Users;
  count: number;
  color: string;
}

const tabs: Tab[] = [
  { id: 'total', label: 'Total', icon: LayoutGrid, count: comptesStats.total.count, color: 'slate' },
  { id: 'hierarchie', label: 'Hiérarchie', icon: Crown, count: comptesStats.hierarchie.count, color: 'purple' },
  { id: 'federations', label: 'Fédérations', icon: Building, count: comptesStats.federations.count, color: 'blue' },
  { id: 'individuels', label: 'Individuels', icon: User, count: comptesStats.individuels.count, color: 'emerald' },
  { id: 'entreprises', label: 'Entreprises', icon: Briefcase, count: comptesStats.entreprises.count, color: 'amber' },
  { id: 'associatifs', label: 'Associatifs', icon: Heart, count: comptesStats.associatifs.count, color: 'pink' },
  { id: 'industriels', label: 'Industriels', icon: Factory, count: comptesStats.industriels.count, color: 'cyan' },
];

// Badge de statut du compte
const StatutBadge = ({ statut }: { statut: Compte['statut'] }) => {
  const config = {
    actif: { 
      icon: CheckCircle2, 
      label: 'Actif', 
      class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' 
    },
    inactif: { 
      icon: XCircle, 
      label: 'Inactif', 
      class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400' 
    },
    suspendu: { 
      icon: AlertCircle, 
      label: 'Suspendu', 
      class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' 
    },
    en_attente: { 
      icon: Clock, 
      label: 'En attente', 
      class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' 
    },
  };
  const { icon: Icon, label, class: className } = config[statut];
  
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
};

// Badge KYC
const KYCBadge = ({ status }: { status: Compte['kycStatus'] }) => {
  const config = {
    verifie: { 
      icon: BadgeCheck, 
      label: 'Vérifié', 
      class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' 
    },
    en_attente: { 
      icon: Clock, 
      label: 'En attente', 
      class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' 
    },
    rejete: { 
      icon: XCircle, 
      label: 'Rejeté', 
      class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' 
    },
    non_soumis: { 
      icon: AlertCircle, 
      label: 'Non soumis', 
      class: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400' 
    },
  };
  const { icon: Icon, label, class: className } = config[status];
  
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
};

// Badge de rôle hiérarchique
const RoleBadge = ({ role }: { role: CompteHierarchie['role'] }) => {
  const config = {
    super_admin: { label: 'Super Admin', class: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
    admin: { label: 'Admin', class: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
    moderateur: { label: 'Modérateur', class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
    gestionnaire: { label: 'Gestionnaire', class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
  };
  const { label, class: className } = config[role];
  
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      <Shield className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
};

type AllComptes = CompteHierarchie | CompteFederation | CompteIndividuel | CompteEntreprise | CompteAssociatif | CompteIndustriel;

export default function ControleComptesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('total');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedCompte, setSelectedCompte] = useState<AllComptes | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Obtenir toutes les données selon l'onglet
  const getAllData = (): AllComptes[] => {
    switch (activeTab) {
      case 'hierarchie':
        return mockHierarchie;
      case 'federations':
        return mockFederations;
      case 'individuels':
        return mockIndividuels;
      case 'entreprises':
        return mockEntreprises;
      case 'associatifs':
        return mockAssociatifs;
      case 'industriels':
        return mockIndustriels;
      case 'total':
      default:
        return [
          ...mockHierarchie,
          ...mockFederations,
          ...mockIndividuels,
          ...mockEntreprises,
          ...mockAssociatifs,
          ...mockIndustriels,
        ];
    }
  };

  // Filtrer les données
  const filterData = (data: AllComptes[]): AllComptes[] => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(
      item => item.nom.toLowerCase().includes(query) || 
              item.code.toLowerCase().includes(query) ||
              item.email.toLowerCase().includes(query)
    );
  };

  const filteredData = filterData(getAllData());

  const handleView = (compte: AllComptes) => {
    setSelectedCompte(compte);
    setIsDrawerOpen(true);
  };

  const handleDelete = (compte: AllComptes) => {
    setSelectedCompte(compte);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    console.log('Suppression de:', selectedCompte);
    setIsDeleteConfirmOpen(false);
    setSelectedCompte(null);
  };

  const getTypeBadge = (type: Compte['type']) => {
    const config = {
      hierarchie: { icon: Crown, label: 'Hiérarchie', class: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
      federation: { icon: Building, label: 'Fédération', class: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
      individuel: { icon: User, label: 'Individuel', class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' },
      entreprise: { icon: Briefcase, label: 'Entreprise', class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
      associatif: { icon: Heart, label: 'Associatif', class: 'border-pink-200 dark:border-pink-800 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-400' },
      industriel: { icon: Factory, label: 'Industriel', class: 'border-cyan-200 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400' },
    };
    const { icon: Icon, label, class: className } = config[type];
    
    return (
      <Badge variant="outline" className={`text-xs ${className}`}>
        <Icon className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Contrôle Comptes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestion et supervision des comptes de la plateforme
          </p>
        </div>
        <Button variant="primary" size="md">
          <Plus className="h-4 w-4 mr-2" />
          Nouveau compte
        </Button>
      </div>

      {/* Onglets en ligne */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex gap-4 sm:gap-8 overflow-x-auto scrollbar-hide" aria-label="Onglets">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : ''}`} />
                <span className="text-sm font-medium">{tab.label}</span>
                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                  isActive
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Affichage conditionnel selon l'onglet */}
      {activeTab === 'hierarchie' ? (
        /* Arbre hiérarchique */
        <HierarchyTree />
      ) : (
        <>
          {/* Barre de recherche et filtres */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Rechercher par nom, code ou email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
              />
            </div>
            <Button variant="outline" size="md">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
              <ChevronDown className="h-4 w-4 ml-2" />
            </Button>
          </div>

          {/* Tableau des comptes */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Code</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Nom</th>
                {activeTab === 'total' && (
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden md:table-cell">Type</th>
                )}
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden lg:table-cell">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider hidden md:table-cell">KYC</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredData.map((compte) => (
                <tr key={compte.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                      {compte.code}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{compte.nom}</span>
                      {compte.region && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{compte.region}</p>
                      )}
                    </div>
                  </td>
                  {activeTab === 'total' && (
                    <td className="px-4 py-3 hidden md:table-cell">
                      {getTypeBadge(compte.type)}
                    </td>
                  )}
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <Mail className="h-3 w-3" />
                        <span className="truncate max-w-[180px]">{compte.email}</span>
                      </div>
                      {compte.telephone && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-500">
                          <Phone className="h-3 w-3" />
                          <span>{compte.telephone}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <KYCBadge status={compte.kycStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatutBadge statut={compte.statut} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleView(compte)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                        title="Voir détails"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Modifier"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(compte)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-4 py-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Affichage de <span className="font-medium text-slate-700 dark:text-slate-300">1</span> à{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">{filteredData.length}</span>{' '}
              sur <span className="font-medium text-slate-700 dark:text-slate-300">{filteredData.length}</span> résultats
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>Précédent</Button>
              <Button variant="outline" size="sm" disabled>Suivant</Button>
            </div>
          </div>
        </div>
        </>
      )}

      {/* Drawer de détails */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedCompte(null);
        }}
        title="Détails du compte"
        size="md"
        resizable={true}
      >
        {selectedCompte && (
          <div className="p-6 space-y-6">
            {/* En-tête */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-xl font-bold text-slate-600 dark:text-slate-300">
                {selectedCompte.nom.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{selectedCompte.nom}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedCompte.code}</p>
                <div className="flex items-center gap-2 mt-2">
                  {getTypeBadge(selectedCompte.type)}
                  <StatutBadge statut={selectedCompte.statut} />
                </div>
              </div>
            </div>

            {/* Informations de contact */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Contact</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{selectedCompte.email}</span>
                </div>
                {selectedCompte.telephone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{selectedCompte.telephone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Statut KYC */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Vérification KYC</h4>
              <KYCBadge status={selectedCompte.kycStatus} />
            </div>

            {/* Informations spécifiques selon le type */}
            {selectedCompte.type === 'hierarchie' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Rôle & Département</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Rôle</span>
                    <RoleBadge role={(selectedCompte as CompteHierarchie).role} />
                  </div>
                  {(selectedCompte as CompteHierarchie).departement && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Département</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteHierarchie).departement}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'federation' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Fédération</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Sigle</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteFederation).sigle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Membres</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {(selectedCompte as CompteFederation).nombreMembres}
                    </span>
                  </div>
                  {(selectedCompte as CompteFederation).president && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Président</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteFederation).president}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedCompte.type === 'entreprise' && (
              <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Entreprise</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Raison sociale</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-right">
                      {(selectedCompte as CompteEntreprise).raisonSociale}
                    </span>
                  </div>
                  {(selectedCompte as CompteEntreprise).formeJuridique && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Forme juridique</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).formeJuridique}
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).effectif && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Effectif</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).effectif} employés
                      </span>
                    </div>
                  )}
                  {(selectedCompte as CompteEntreprise).capitalSocial && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">Capital social</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {(selectedCompte as CompteEntreprise).capitalSocial?.toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="space-y-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Dates</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Création</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {new Date(selectedCompte.dateCreation).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {selectedCompte.derniereConnexion && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Dernière connexion</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {new Date(selectedCompte.derniereConnexion).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button variant="primary" className="flex-1">
                <Edit2 className="h-4 w-4 mr-2" />
                Modifier
              </Button>
              <Button variant="outline" onClick={() => setIsDrawerOpen(false)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Modal de confirmation de suppression */}
      <Drawer
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setSelectedCompte(null);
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
                Êtes-vous sûr de vouloir supprimer le compte{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {selectedCompte?.nom}
                </span>{' '}
                ?
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Cette action est irréversible et supprimera toutes les données associées.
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
                setSelectedCompte(null);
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

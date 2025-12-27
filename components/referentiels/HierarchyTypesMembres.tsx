'use client';

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight,
  User,
  Building2,
  Users,
  Landmark,
  Plus,
  Trash2,
  Edit2,
  GraduationCap,
  Lightbulb,
  Briefcase,
  UserCog,
  Store,
  Building,
  Rocket,
  Handshake,
  Crown,
  Heart,
  Factory,
  Banknote,
  Shield,
  Globe,
  Flag,
  Save
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { useToast } from '@/hooks/dashboard/useToast';
import { ToastContainer } from '@/components/ui/Toast';

// Types pour la hiérarchie des types de membres
export interface SousProfil {
  id: string;
  name: string;
  description?: string;
  icon: string;
  isActive: boolean;
}

export interface TypeMembre {
  id: string;
  name: string;
  description: string;
  icon: 'user' | 'building' | 'users' | 'landmark';
  color: 'emerald' | 'blue' | 'purple' | 'amber';
  sousProfils: SousProfil[];
  isActive: boolean;
}

// Données mock initiales
const initialTypesMembres: TypeMembre[] = [
  {
    id: 'TM-001',
    name: 'Membre Individuel',
    description: 'Pour toute personne physique, y compris les jeunes, étudiants, porteurs de projet',
    icon: 'user',
    color: 'emerald',
    isActive: true,
    sousProfils: [
      { id: 'SP-001', name: 'Jeune / Étudiant', icon: 'graduation', isActive: true, description: 'Moins de 35 ans, en formation ou récemment diplômé' },
      { id: 'SP-002', name: 'Entrepreneur en projet', icon: 'lightbulb', isActive: true, description: 'Porteur de projet en phase de conception' },
      { id: 'SP-003', name: 'Professionnel / Expert', icon: 'briefcase', isActive: true, description: 'Consultant, formateur, expert indépendant' },
      { id: 'SP-004', name: 'Salarié / Cadre', icon: 'usercog', isActive: true, description: 'Employé souhaitant adhérer à titre personnel' },
    ]
  },
  {
    id: 'TM-002',
    name: 'Membre Entreprise',
    description: 'Pour toute entreprise formelle, en formalisation progressive, ou startup',
    icon: 'building',
    color: 'blue',
    isActive: true,
    sousProfils: [
      { id: 'SP-005', name: 'Micro-entreprise', icon: 'store', isActive: true, description: 'Moins de 10 employés, CA < 30 M FCFA' },
      { id: 'SP-006', name: 'Petite entreprise', icon: 'building', isActive: true, description: '10-49 employés, CA entre 30-150 M FCFA' },
      { id: 'SP-007', name: 'Moyenne entreprise', icon: 'factory', isActive: true, description: '50-199 employés, CA entre 150-1 Md FCFA' },
      { id: 'SP-008', name: 'Startup', icon: 'rocket', isActive: true, description: 'Entreprise innovante en forte croissance' },
    ]
  },
  {
    id: 'TM-003',
    name: 'Membre Associatif',
    description: 'Coopératives, fédérations, associations professionnelles, GIE',
    icon: 'users',
    color: 'purple',
    isActive: true,
    sousProfils: [
      { id: 'SP-009', name: 'Coopérative', icon: 'handshake', isActive: true, description: 'Société coopérative avec associés' },
      { id: 'SP-010', name: 'Fédération', icon: 'crown', isActive: true, description: 'Regroupement de plusieurs organisations' },
      { id: 'SP-011', name: 'Association', icon: 'heart', isActive: true, description: 'Association loi 1901 / Association reconnue' },
      { id: 'SP-012', name: 'GIE', icon: 'users', isActive: true, description: 'Groupement d\'Intérêt Économique' },
    ]
  },
  {
    id: 'TM-004',
    name: 'Membre Institutionnel',
    description: 'Grandes entreprises, banques, assureurs, bailleurs, agences publiques',
    icon: 'landmark',
    color: 'amber',
    isActive: true,
    sousProfils: [
      { id: 'SP-013', name: 'Grande entreprise', icon: 'building', isActive: true, description: 'Plus de 200 employés, CA > 1 Md FCFA' },
      { id: 'SP-014', name: 'Banque', icon: 'banknote', isActive: true, description: 'Établissement bancaire ou financier' },
      { id: 'SP-015', name: 'Assureur', icon: 'shield', isActive: true, description: 'Compagnie d\'assurance' },
      { id: 'SP-016', name: 'Bailleur', icon: 'landmark', isActive: true, description: 'Bailleur de fonds, institution financière' },
      { id: 'SP-017', name: 'Agence publique', icon: 'landmark', isActive: true, description: 'Agence gouvernementale ou parapublique' },
      { id: 'SP-018', name: 'Programme international', icon: 'globe', isActive: true, description: 'Organisation internationale, ONG' },
      { id: 'SP-019', name: 'Délégué international', icon: 'flag', isActive: true, description: 'Représentant d\'organisation internationale' },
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

// Icône du type membre
const TypeMembreIcon = ({ icon, color }: { icon: TypeMembre['icon']; color: TypeMembre['color'] }) => {
  const icons = {
    user: User,
    building: Building2,
    users: Users,
    landmark: Landmark,
  };
  const colors = {
    emerald: 'text-emerald-600 dark:text-emerald-400',
    blue: 'text-blue-600 dark:text-blue-400',
    purple: 'text-purple-600 dark:text-purple-400',
    amber: 'text-amber-600 dark:text-amber-400',
  };
  const Icon = icons[icon];
  return <Icon className={`h-6 w-6 ${colors[color]}`} />;
};

// Icône du sous-profil
const SousProfilIcon = ({ icon }: { icon: string }) => {
  const iconMap: Record<string, typeof User> = {
    graduation: GraduationCap,
    lightbulb: Lightbulb,
    briefcase: Briefcase,
    usercog: UserCog,
    store: Store,
    building: Building,
    factory: Factory,
    rocket: Rocket,
    handshake: Handshake,
    crown: Crown,
    heart: Heart,
    users: Users,
    banknote: Banknote,
    shield: Shield,
    landmark: Landmark,
    globe: Globe,
    flag: Flag,
  };
  const Icon = iconMap[icon] || User;
  return <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />;
};

// Composant Sous-profil
const SousProfilNode = ({ 
  sousProfil,
  onToggle,
  onDelete,
  onEdit
}: { 
  sousProfil: SousProfil;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (sousProfil: SousProfil) => void;
}) => {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${!sousProfil.isActive ? 'opacity-50' : ''}`}>
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
          <SousProfilIcon icon={sousProfil.icon} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{sousProfil.name}</p>
          {sousProfil.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sousProfil.description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(sousProfil)}
          className="p-1.5 text-slate-400 hover:text-emerald-500 dark:text-slate-500 dark:hover:text-emerald-400 transition-colors"
          aria-label="Modifier le sous-profil"
        >
          <Edit2 className="h-4 w-4" />
        </button>
        <Switch checked={sousProfil.isActive} onChange={() => onToggle(sousProfil.id)} />
        <button
          onClick={() => onDelete(sousProfil.id)}
          className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
          aria-label="Supprimer le sous-profil"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

// Composant Type de membre
const TypeMembreNode = ({ 
  typeMembre,
  onToggle,
  onDelete,
  onEdit,
  onAddSousProfil,
  onToggleSousProfil,
  onDeleteSousProfil,
  onEditSousProfil
}: { 
  typeMembre: TypeMembre;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (typeMembre: TypeMembre) => void;
  onAddSousProfil: (typeId: string) => void;
  onToggleSousProfil: (id: string) => void;
  onDeleteSousProfil: (id: string) => void;
  onEditSousProfil: (sousProfil: SousProfil) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const bgColors = {
    emerald: 'bg-emerald-100 dark:bg-emerald-900/30',
    blue: 'bg-blue-100 dark:bg-blue-900/30',
    purple: 'bg-purple-100 dark:bg-purple-900/30',
    amber: 'bg-amber-100 dark:bg-amber-900/30',
  };

  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden ${!typeMembre.isActive ? 'opacity-60' : ''}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-0.5 flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            )}
          </button>
          <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl flex-shrink-0 ${bgColors[typeMembre.color]}`}>
            <TypeMembreIcon icon={typeMembre.icon} color={typeMembre.color} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">{typeMembre.name}</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">{typeMembre.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end sm:justify-start flex-shrink-0">
          <button
            onClick={() => onEdit(typeMembre)}
            className="p-1.5 text-slate-400 hover:text-emerald-500 dark:text-slate-500 dark:hover:text-emerald-400 transition-colors flex-shrink-0"
            aria-label="Modifier le type de membre"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <Switch checked={typeMembre.isActive} onChange={() => onToggle(typeMembre.id)} />
          <button
            onClick={() => onAddSousProfil(typeMembre.id)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Sous-profil</span>
          </button>
          <button
            onClick={() => onDelete(typeMembre.id)}
            className="p-1.5 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex-shrink-0"
            aria-label="Supprimer le type de membre"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {isExpanded && typeMembre.sousProfils.length > 0 && (
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          <div className="flex items-center gap-2 mb-3 ml-0 sm:ml-10">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Sous-profils ({typeMembre.sousProfils.length})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 ml-0 sm:ml-10">
            {typeMembre.sousProfils.map((sp) => (
              <SousProfilNode 
                key={sp.id} 
                sousProfil={sp}
                onToggle={onToggleSousProfil}
                onDelete={onDeleteSousProfil}
                onEdit={onEditSousProfil}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Composant principal
export const HierarchyTypesMembres = () => {
  const { toasts, showToast, removeToast } = useToast();
  const [data, setData] = useState<TypeMembre[]>(initialTypesMembres);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [addType, setAddType] = useState<'type' | 'sousProfil'>('type');
  const [editType, setEditType] = useState<'type' | 'sousProfil'>('type');
  const [parentId, setParentId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editMotif, setEditMotif] = useState('');
  const [editingItem, setEditingItem] = useState<TypeMembre | SousProfil | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Calculer les stats depuis l'état
  const stats = {
    types: data.length,
    sousProfils: data.reduce((acc, t) => acc + t.sousProfils.length, 0),
    typesActifs: data.filter(t => t.isActive).length,
    sousProfilsActifs: data.reduce((acc, t) => acc + t.sousProfils.filter(sp => sp.isActive).length, 0),
  };

  const handleOpenAddDrawer = (type: 'type' | 'sousProfil', pId?: string) => {
    setAddType(type);
    setParentId(pId || null);
    setNewName('');
    setNewDescription('');
    setIsAddDrawerOpen(true);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    console.log('Ajout:', { type: addType, name: newName, description: newDescription, parentId });
    setIsAddDrawerOpen(false);
  };

  const handleToggleType = (id: string) => {
    setData(prev => prev.map(tm => 
      tm.id === id ? { ...tm, isActive: !tm.isActive } : tm
    ));
  };

  const handleToggleSousProfil = (id: string) => {
    setData(prev => prev.map(tm => ({
      ...tm,
      sousProfils: tm.sousProfils.map(sp => 
        sp.id === id ? { ...sp, isActive: !sp.isActive } : sp
      )
    })));
  };

  const handleDeleteType = (id: string) => {
    setData(prev => prev.filter(tm => tm.id !== id));
  };

  const handleDeleteSousProfil = (id: string) => {
    setData(prev => prev.map(tm => ({
      ...tm,
      sousProfils: tm.sousProfils.filter(sp => sp.id !== id)
    })));
  };

  // Ouvrir le drawer de modification pour un type de membre
  const handleEditType = (typeMembre: TypeMembre) => {
    setEditType('type');
    setEditingItem(typeMembre);
    setEditName(typeMembre.name);
    setEditDescription(typeMembre.description);
    setEditMotif('');
    setIsEditDrawerOpen(true);
  };

  // Ouvrir le drawer de modification pour un sous-profil
  const handleEditSousProfil = (sousProfil: SousProfil) => {
    setEditType('sousProfil');
    setEditingItem(sousProfil);
    setEditName(sousProfil.name);
    setEditDescription(sousProfil.description || '');
    setEditMotif('');
    setIsEditDrawerOpen(true);
  };

  // Sauvegarder les modifications
  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      showToast('Le nom est obligatoire', 'error');
      return;
    }

    if (!editMotif.trim()) {
      showToast('Le motif de modification est obligatoire', 'error');
      return;
    }

    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      if (editType === 'type' && editingItem && 'sousProfils' in editingItem) {
        setData(prev => prev.map(tm => 
          tm.id === editingItem.id 
            ? { ...tm, name: editName, description: editDescription }
            : tm
        ));
        showToast('Type de membre modifié avec succès', 'success');
      } else if (editType === 'sousProfil' && editingItem) {
        setData(prev => prev.map(tm => ({
          ...tm,
          sousProfils: tm.sousProfils.map(sp =>
            sp.id === editingItem.id
              ? { ...sp, name: editName, description: editDescription }
              : sp
          )
        })));
        showToast('Sous-profil modifié avec succès', 'success');
      }

      setIsEditDrawerOpen(false);
      setEditingItem(null);
      setEditName('');
      setEditDescription('');
      setEditMotif('');
    } catch (error) {
      showToast('Erreur lors de la modification', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Types de Membres & Sous-Profils</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gérer les catégories de membres et leurs sous-profils
          </p>
        </div>
        <Button variant="primary" onClick={() => handleOpenAddDrawer('type')} className="w-full sm:w-auto flex-shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden xs:inline">Ajouter un type</span>
          <span className="xs:hidden">Ajouter</span>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.types}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Types de membres</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.sousProfils}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Sous-profils</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.typesActifs}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Types actifs</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.sousProfilsActifs}</p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Sous-profils actifs</p>
        </div>
      </div>

      {/* Liste des types de membres */}
      <div className="space-y-4">
        {data.map((typeMembre) => (
          <TypeMembreNode 
            key={typeMembre.id} 
            typeMembre={typeMembre}
            onToggle={handleToggleType}
            onDelete={handleDeleteType}
            onEdit={handleEditType}
            onAddSousProfil={(typeId) => handleOpenAddDrawer('sousProfil', typeId)}
            onToggleSousProfil={handleToggleSousProfil}
            onDeleteSousProfil={handleDeleteSousProfil}
            onEditSousProfil={handleEditSousProfil}
          />
        ))}
      </div>

      {/* Drawer d'ajout */}
      <Drawer
        isOpen={isAddDrawerOpen}
        onClose={() => {
          setIsAddDrawerOpen(false);
          setNewName('');
          setNewDescription('');
        }}
        title={addType === 'type' ? 'Ajouter un type de membre' : 'Ajouter un sous-profil'}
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
                placeholder={addType === 'type' ? 'Ex: Membre Partenaire' : 'Ex: Investisseur'}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description
              </label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Description du type ou sous-profil"
                rows={3}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
              />
            </div>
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
              onClick={() => {
                setIsAddDrawerOpen(false);
                setNewName('');
                setNewDescription('');
              }}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Drawer de modification */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => {
          setIsEditDrawerOpen(false);
          setEditingItem(null);
          setEditName('');
          setEditDescription('');
          setEditMotif('');
        }}
        title={editType === 'type' ? 'Modifier le type de membre' : 'Modifier le sous-profil'}
        size="md"
      >
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Nom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder={editType === 'type' ? 'Ex: Membre Partenaire' : 'Ex: Investisseur'}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description
              </label>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description du type ou sous-profil"
                rows={3}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Motif de modification <span className="text-red-500">*</span>
              </label>
              <textarea
                value={editMotif}
                onChange={(e) => setEditMotif(e.target.value)}
                placeholder="Indiquez le motif de cette modification..."
                rows={3}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                required
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Le motif est obligatoire pour toute modification
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button 
              variant="primary" 
              className="flex-1"
              onClick={handleSaveEdit}
              disabled={!editName.trim() || !editMotif.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Save className="h-4 w-4 mr-2 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Enregistrer
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsEditDrawerOpen(false);
                setEditingItem(null);
                setEditName('');
                setEditDescription('');
                setEditMotif('');
              }}
              disabled={isLoading}
            >
              Annuler
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Container des toasts */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}
    </div>
  );
};

'use client';

import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight,
  Crown,
  Handshake,
  User,
  Check,
  MapPin,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  UserPlus,
  Building2
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';

// Types pour la structure hiérarchique
export interface Member {
  id: string;
  name: string;
  plan: 'basic' | 'silver' | 'gold';
  status: 'active' | 'pending' | 'inactive';
}

export interface Cooperative {
  id: string;
  name: string;
  region: string;
  membersCount: number;
  status: 'active' | 'pending' | 'inactive';
  members: Member[];
}

export interface Federation {
  id: string;
  name: string;
  region: string;
  plan: 'federation';
  status: 'active' | 'pending' | 'inactive';
  cooperatives: Cooperative[];
}

// Données mock pour l'arbre hiérarchique
const federationsData: Federation[] = [
  {
    id: "FED-001",
    name: "Fédération Éleveurs CASA",
    region: "SAVANES",
    plan: "federation",
    status: "active",
    cooperatives: [
      {
        id: "COOP-001",
        name: "Coopérative Bovins Nord",
        region: "Korhogo",
        membersCount: 45,
        status: "active",
        members: [
          { id: "MEM-001", name: "Amadou Coulibaly", plan: "basic", status: "active" },
          { id: "MEM-002", name: "Fatou Traoré", plan: "basic", status: "active" },
          { id: "MEM-003", name: "Ibrahim Sanogo", plan: "silver", status: "active" },
        ]
      },
      {
        id: "COOP-002",
        name: "Coopérative Ovins Boundiali",
        region: "Boundiali",
        membersCount: 32,
        status: "active",
        members: [
          { id: "MEM-004", name: "Mariama Diallo", plan: "basic", status: "active" },
          { id: "MEM-005", name: "Moussa Koné", plan: "basic", status: "pending" },
        ]
      }
    ]
  },
  {
    id: "FED-002",
    name: "Fédération Cacao Côte d'Ivoire",
    region: "HAUT-SASSANDRA",
    plan: "federation",
    status: "active",
    cooperatives: [
      {
        id: "COOP-003",
        name: "Coopérative Cacao Excellence",
        region: "Daloa",
        membersCount: 120,
        status: "active",
        members: [
          { id: "MEM-006", name: "Jean Kouassi", plan: "basic", status: "active" },
          { id: "MEM-007", name: "Marie Brou", plan: "gold", status: "active" },
        ]
      },
      {
        id: "COOP-004",
        name: "GIE Producteurs Bio",
        region: "Issia",
        membersCount: 28,
        status: "pending",
        members: [
          { id: "MEM-008", name: "Paul Yao", plan: "basic", status: "pending" },
        ]
      }
    ]
  },
  {
    id: "FED-003",
    name: "Fédération Artisans de l'Ouest",
    region: "MONTAGNES",
    plan: "federation",
    status: "active",
    cooperatives: [
      {
        id: "COOP-005",
        name: "Coopérative Tisserands Man",
        region: "Man",
        membersCount: 67,
        status: "active",
        members: [
          { id: "MEM-009", name: "Sékou Kamara", plan: "silver", status: "active" },
          { id: "MEM-010", name: "Aïcha Bamba", plan: "basic", status: "active" },
          { id: "MEM-011", name: "Oumar Fofana", plan: "basic", status: "active" },
          { id: "MEM-012", name: "Fanta Sylla", plan: "gold", status: "active" },
        ]
      },
      {
        id: "COOP-006",
        name: "Association Sculpteurs Danané",
        region: "Danané",
        membersCount: 23,
        status: "active",
        members: [
          { id: "MEM-013", name: "Koné Dramane", plan: "basic", status: "active" },
          { id: "MEM-014", name: "Bintou Diabaté", plan: "basic", status: "pending" },
        ]
      },
      {
        id: "COOP-007",
        name: "GIE Potiers Biankouma",
        region: "Biankouma",
        membersCount: 18,
        status: "pending",
        members: [
          { id: "MEM-015", name: "Youssouf Koné", plan: "basic", status: "pending" },
        ]
      }
    ]
  },
  {
    id: "FED-004",
    name: "Fédération Commerce Abidjan",
    region: "ABIDJAN",
    plan: "federation",
    status: "active",
    cooperatives: [
      {
        id: "COOP-008",
        name: "Coopérative Marchands Adjamé",
        region: "Adjamé",
        membersCount: 156,
        status: "active",
        members: [
          { id: "MEM-016", name: "Awa Ouattara", plan: "gold", status: "active" },
          { id: "MEM-017", name: "Mamadou Diarra", plan: "silver", status: "active" },
          { id: "MEM-018", name: "Christelle Aka", plan: "basic", status: "active" },
        ]
      },
      {
        id: "COOP-009",
        name: "Association Commerçants Plateau",
        region: "Plateau",
        membersCount: 89,
        status: "active",
        members: [
          { id: "MEM-019", name: "François Ehouman", plan: "gold", status: "active" },
          { id: "MEM-020", name: "Sandra Mensah", plan: "silver", status: "active" },
        ]
      }
    ]
  },
];

// Composant pour le badge de statut
const StatusBadge = ({ status }: { status: 'active' | 'pending' | 'inactive' }) => {
  const config = {
    active: { 
      icon: CheckCircle2, 
      label: 'Actif', 
      class: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
    },
    pending: { 
      icon: Clock, 
      label: 'En attente', 
      class: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800' 
    },
    inactive: { 
      icon: XCircle, 
      label: 'Inactif', 
      class: 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700' 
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

// Composant pour le badge de plan
const PlanBadge = ({ plan }: { plan: 'basic' | 'silver' | 'gold' }) => {
  const config = {
    basic: { 
      label: 'Basic', 
      class: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700' 
    },
    silver: { 
      label: 'Silver', 
      class: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' 
    },
    gold: { 
      label: 'Gold', 
      class: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800' 
    },
  };
  const { label, class: className } = config[plan];
  
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      {label}
    </Badge>
  );
};

// Composant pour un membre
const MemberNode = ({ member }: { member: Member }) => {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 hover:shadow-sm transition-all">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
          <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{member.name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{member.id}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <PlanBadge plan={member.plan} />
        <StatusBadge status={member.status} />
      </div>
    </div>
  );
};

// Composant pour une coopérative
const CooperativeNode = ({ 
  cooperative, 
  isLast,
  onAddMember 
}: { 
  cooperative: Cooperative; 
  isLast: boolean;
  onAddMember: (cooperative: Cooperative) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div className="relative">
      {/* Ligne de connexion verticale */}
      <div 
        className={`absolute left-5 top-0 w-px bg-slate-300 dark:bg-slate-600 ${isLast ? 'h-8' : 'h-full'}`}
        style={{ marginLeft: '-1px' }}
      />
      {/* Ligne horizontale */}
      <div className="absolute left-5 top-8 w-6 h-px bg-slate-300 dark:bg-slate-600" />
      
      <div className="ml-12">
        <div 
          className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-blue-200 dark:border-blue-800 hover:shadow-md transition-all cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-3">
            <button 
              className="flex-shrink-0 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              )}
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
              <Handshake className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                  Coopérative
                </span>
                <StatusBadge status={cooperative.status} />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{cooperative.name}</p>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {cooperative.region}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {cooperative.membersCount} membres
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-blue-600 dark:text-blue-400">17 500 FCFA</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">/mois</p>
          </div>
        </div>
        
        {/* Membres */}
        {isExpanded && (
          <div className="mt-3 ml-6 space-y-2 relative">
            {/* Ligne de connexion */}
            <div className="absolute left-0 top-0 h-full w-px bg-slate-200 dark:bg-slate-700" style={{ marginLeft: '-12px' }} />
            
            <div className="flex items-center justify-between pl-2 pr-1 mb-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Membres ({cooperative.members.length})
              </p>
              <Button 
                variant="outline" 
                size="sm"
                className="text-xs h-7 px-2 border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddMember(cooperative);
                }}
              >
                <UserPlus className="h-3.5 w-3.5 mr-1" />
                Ajouter membre
              </Button>
            </div>
            {cooperative.members.map((member, idx) => (
              <div key={member.id} className="relative">
                {/* Ligne horizontale vers le membre */}
                <div className="absolute left-0 top-4 w-4 h-px bg-slate-200 dark:bg-slate-700" style={{ marginLeft: '-12px' }} />
                <MemberNode member={member} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Composant pour une fédération
const FederationNode = ({ 
  federation,
  onAffiliateCoop,
  onAddMember
}: { 
  federation: Federation;
  onAffiliateCoop: (federation: Federation) => void;
  onAddMember: (cooperative: Cooperative) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const totalMembers = federation.cooperatives.reduce((acc, coop) => acc + coop.membersCount, 0);
  
  return (
    <div className="space-y-3">
      {/* Fédération */}
      <div 
        className="flex items-center justify-between p-5 rounded-xl bg-white dark:bg-slate-900 border-2 border-purple-300 dark:border-purple-700 shadow-sm hover:shadow-md transition-all cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4">
          <button 
            className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            ) : (
              <ChevronRight className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            )}
          </button>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-900/30">
            <Crown className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400">
                Fédération
              </span>
              <StatusBadge status={federation.status} />
            </div>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">{federation.name}</p>
            <div className="flex items-center gap-4 mt-1 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {federation.region}
              </span>
              <span className="flex items-center gap-1">
                <Handshake className="h-3.5 w-3.5" />
                {federation.cooperatives.length} coopératives
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {totalMembers} membres
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-purple-600 dark:text-purple-400">30 000 FCFA</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">/mois</p>
        </div>
      </div>
      
      {/* Coopératives */}
      {isExpanded && (
        <div className="ml-6 space-y-3 relative">
          {/* Bouton Affilier une coopérative */}
          <div className="flex items-center justify-between pl-12 pr-1 mb-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Coopératives ({federation.cooperatives.length})
            </p>
            <Button 
              variant="outline" 
              size="sm"
              className="text-xs h-7 px-2 border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
              onClick={(e) => {
                e.stopPropagation();
                onAffiliateCoop(federation);
              }}
            >
              <Building2 className="h-3.5 w-3.5 mr-1" />
              Affilier une coopérative
            </Button>
          </div>
          
          {federation.cooperatives.map((cooperative, index) => (
            <CooperativeNode 
              key={cooperative.id} 
              cooperative={cooperative}
              isLast={index === federation.cooperatives.length - 1}
              onAddMember={onAddMember}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Composant principal de l'arbre hiérarchique
export const HierarchyTree = () => {
  const [isAddMemberDrawerOpen, setIsAddMemberDrawerOpen] = useState(false);
  const [isAffiliateCoopDrawerOpen, setIsAffiliateCoopDrawerOpen] = useState(false);
  const [selectedCooperative, setSelectedCooperative] = useState<Cooperative | null>(null);
  const [selectedFederation, setSelectedFederation] = useState<Federation | null>(null);

  // États du formulaire membre
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPlan, setNewMemberPlan] = useState<'basic' | 'silver' | 'gold'>('basic');

  // États du formulaire coopérative
  const [newCoopName, setNewCoopName] = useState('');
  const [newCoopRegion, setNewCoopRegion] = useState('');

  const handleOpenAddMember = (cooperative: Cooperative) => {
    setSelectedCooperative(cooperative);
    setNewMemberName('');
    setNewMemberPlan('basic');
    setIsAddMemberDrawerOpen(true);
  };

  const handleOpenAffiliateCoop = (federation: Federation) => {
    setSelectedFederation(federation);
    setNewCoopName('');
    setNewCoopRegion('');
    setIsAffiliateCoopDrawerOpen(true);
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    console.log('Ajout membre:', { name: newMemberName, plan: newMemberPlan, cooperative: selectedCooperative?.id });
    setIsAddMemberDrawerOpen(false);
    setSelectedCooperative(null);
  };

  const handleAffiliateCoop = () => {
    if (!newCoopName.trim() || !newCoopRegion.trim()) return;
    console.log('Affiliation coopérative:', { name: newCoopName, region: newCoopRegion, federation: selectedFederation?.id });
    setIsAffiliateCoopDrawerOpen(false);
    setSelectedFederation(null);
  };

  return (
    <div className="space-y-6">
      {/* Légende des tarifs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800">
          <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
            <Crown className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Fédération</p>
            <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">30 000 FCFA/mois</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800">
          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <Handshake className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Coopérative / Association / GIE</p>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">17 500 FCFA/mois</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800">
          <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
            <User className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Membre</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Basic inclus</p>
          </div>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{federationsData.length}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Fédérations</p>
        </div>
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {federationsData.reduce((acc, fed) => acc + fed.cooperatives.length, 0)}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Coopératives</p>
        </div>
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {federationsData.reduce((acc, fed) => 
              acc + fed.cooperatives.reduce((a, c) => a + c.membersCount, 0), 0
            )}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Membres total</p>
        </div>
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {federationsData.filter(f => f.status === 'active').length}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Fédérations actives</p>
        </div>
      </div>

      {/* Arbre des fédérations */}
      <div className="space-y-6">
        {federationsData.map((federation) => (
          <FederationNode 
            key={federation.id} 
            federation={federation}
            onAffiliateCoop={handleOpenAffiliateCoop}
            onAddMember={handleOpenAddMember}
          />
        ))}
      </div>

      {/* Drawer Ajouter membre */}
      <Drawer
        isOpen={isAddMemberDrawerOpen}
        onClose={() => {
          setIsAddMemberDrawerOpen(false);
          setSelectedCooperative(null);
        }}
        title="Ajouter un membre"
        size="md"
      >
        <div className="p-6 space-y-6">
          {selectedCooperative && (
            <>
              {/* Info coopérative */}
              <div className="flex items-center gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <Handshake className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedCooperative.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedCooperative.region}</p>
                </div>
              </div>

              {/* Formulaire */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Nom complet du membre *
                  </label>
                  <input
                    type="text"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder="Ex: Amadou Coulibaly"
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Plan d'abonnement
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['basic', 'silver', 'gold'] as const).map((plan) => (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => setNewMemberPlan(plan)}
                        className={`p-3 rounded-lg border-2 transition-all text-center ${
                          newMemberPlan === plan
                            ? plan === 'basic'
                              ? 'border-slate-400 bg-slate-50 dark:bg-slate-800'
                              : plan === 'silver'
                              ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                              : 'border-amber-400 bg-amber-50 dark:bg-amber-900/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className={`text-sm font-semibold capitalize ${
                          plan === 'basic' ? 'text-slate-600 dark:text-slate-400' :
                          plan === 'silver' ? 'text-blue-600 dark:text-blue-400' :
                          'text-amber-600 dark:text-amber-400'
                        }`}>
                          {plan}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {plan === 'basic' ? 'Inclus' : plan === 'silver' ? '5 000 F' : '10 000 F'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={handleAddMember}
                  disabled={!newMemberName.trim()}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Ajouter le membre
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsAddMemberDrawerOpen(false);
                    setSelectedCooperative(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </>
          )}
        </div>
      </Drawer>

      {/* Drawer Affilier coopérative */}
      <Drawer
        isOpen={isAffiliateCoopDrawerOpen}
        onClose={() => {
          setIsAffiliateCoopDrawerOpen(false);
          setSelectedFederation(null);
        }}
        title="Affilier une coopérative"
        size="md"
      >
        <div className="p-6 space-y-6">
          {selectedFederation && (
            <>
              {/* Info fédération */}
              <div className="flex items-center gap-3 p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <Crown className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedFederation.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedFederation.region}</p>
                </div>
              </div>

              {/* Formulaire */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Nom de la coopérative / association / GIE *
                  </label>
                  <input
                    type="text"
                    value={newCoopName}
                    onChange={(e) => setNewCoopName(e.target.value)}
                    placeholder="Ex: Coopérative Agricole du Sud"
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Région / Localité *
                  </label>
                  <input
                    type="text"
                    value={newCoopRegion}
                    onChange={(e) => setNewCoopRegion(e.target.value)}
                    placeholder="Ex: Korhogo"
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Info tarif */}
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Abonnement mensuel</span>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">17 500 FCFA</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Inclut l'accès plateforme, le dashboard et la gestion des membres
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={handleAffiliateCoop}
                  disabled={!newCoopName.trim() || !newCoopRegion.trim()}
                >
                  <Building2 className="h-4 w-4 mr-2" />
                  Affilier la coopérative
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsAffiliateCoopDrawerOpen(false);
                    setSelectedFederation(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </>
          )}
        </div>
      </Drawer>
    </div>
  );
};

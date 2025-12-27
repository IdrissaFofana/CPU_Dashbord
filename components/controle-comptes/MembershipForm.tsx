'use client';

import { useState } from 'react';
import { 
  User, 
  Building, 
  Users, 
  Landmark,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  CheckCircle2,
  X,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  Briefcase,
  UserCog,
  Store,
  Factory,
  Rocket,
  Handshake,
  Crown,
  Heart,
  Banknote,
  Shield,
  Globe,
  Flag,
  UserCircle,
  Building2,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface MembershipFormProps {
  onComplete?: () => void;
  onCancel?: () => void;
  prefillAffiliation?: {
    type: 'cooperative' | 'federation';
    cooperativeId?: string;
    cooperativeName?: string;
    federationId?: string;
    federationName?: string;
  };
  lockedMemberType?: MemberType;
  lockedSubProfile?: string;
}

type MemberType = 'individuel' | 'entreprise' | 'associatif' | 'institutionnel';
type SubscriptionPlan = 'basic' | 'silver' | 'gold' | 'cooperative' | 'federation' | 'institutional';

interface SubProfile {
  id: string;
  name: string;
  description: string;
  icon: any;
}

interface MemberTypeConfig {
  id: MemberType;
  label: string;
  icon: any;
  description: string;
  subProfiles: SubProfile[];
}

const memberTypes: MemberTypeConfig[] = [
  {
    id: 'individuel',
    label: 'Membre Individuel',
    icon: User,
    description: 'Pour toute personne physique, y compris les jeunes, étudiants, porteurs de projet',
    subProfiles: [
      { id: 'young', name: 'Jeune / Étudiant', description: 'Moins de 35 ans, en formation ou récemment diplômé', icon: GraduationCap },
      { id: 'entrepreneur', name: 'Entrepreneur en projet', description: 'Porteur de projet en phase de conception', icon: Lightbulb },
      { id: 'professional', name: 'Professionnel / Expert', description: 'Consultant, formateur, expert indépendant', icon: Briefcase },
      { id: 'employee', name: 'Salarié / Cadre', description: 'Employé souhaitant adhérer à titre personnel', icon: UserCog },
    ],
  },
  {
    id: 'entreprise',
    label: 'Membre Entreprise',
    icon: Building,
    description: 'Pour toute entreprise formelle, en formalisation progressive, ou startup',
    subProfiles: [
      { id: 'micro', name: 'Micro-entreprise', description: 'Moins de 10 employés, CA < 30 M FCFA', icon: Store },
      { id: 'small', name: 'Petite entreprise', description: '10-49 employés, CA entre 30-150 M FCFA', icon: Building },
      { id: 'medium', name: 'Moyenne entreprise', description: '50-199 employés, CA entre 150-1 Md FCFA', icon: Factory },
      { id: 'startup', name: 'Startup', description: 'Entreprise innovante en forte croissance', icon: Rocket },
    ],
  },
  {
    id: 'associatif',
    label: 'Membre Associatif',
    icon: Users,
    description: 'Coopératives, fédérations, associations professionnelles, GIE',
    subProfiles: [
      { id: 'cooperative', name: 'Coopérative', description: 'Société coopérative avec associés', icon: Handshake },
      { id: 'federation', name: 'Fédération', description: 'Regroupement de plusieurs organisations', icon: Crown },
      { id: 'association', name: 'Association', description: 'Association loi 1901 / Association reconnue', icon: Heart },
      { id: 'gie', name: 'GIE', description: 'Groupement d\'Intérêt Économique', icon: Users },
    ],
  },
  {
    id: 'institutionnel',
    label: 'Membre Institutionnel',
    icon: Landmark,
    description: 'Grandes entreprises, banques, assureurs, bailleurs, agences publiques',
    subProfiles: [
      { id: 'large_company', name: 'Grande entreprise', description: 'Plus de 200 employés, CA > 1 Md FCFA', icon: Building },
      { id: 'bank', name: 'Banque', description: 'Établissement bancaire ou financier', icon: Banknote },
      { id: 'insurer', name: 'Assureur', description: 'Compagnie d\'assurance', icon: Shield },
      { id: 'funder', name: 'Bailleur', description: 'Bailleur de fonds, institution financière', icon: Landmark },
      { id: 'public_agency', name: 'Agence publique', description: 'Agence gouvernementale ou parapublique', icon: Landmark },
      { id: 'international', name: 'Programme international', description: 'Organisation internationale, ONG', icon: Globe },
      { id: 'delegate', name: 'Délégué international', description: 'Représentant d\'organisation internationale', icon: Flag },
    ],
  },
];

const subscriptionPlans: Record<MemberType, SubscriptionPlan[]> = {
  individuel: ['basic', 'silver', 'gold'],
  entreprise: ['basic', 'silver', 'gold'],
  associatif: ['cooperative', 'federation'],
  institutionnel: ['institutional'],
};

const planLabels: Record<SubscriptionPlan, string> = {
  basic: 'Basic',
  silver: 'Argent',
  gold: 'Or',
  cooperative: 'Coopérative',
  federation: 'Fédération',
  institutional: 'Institutionnel',
};

const planDetails: Record<'basic' | 'silver' | 'gold', { description: string; monthlyPrice: number; yearlyPrice: number; popular?: boolean }> = {
  basic: {
    description: 'Accès essentiel',
    monthlyPrice: 1000,
    yearlyPrice: 10000,
  },
  silver: {
    description: 'Accès avancé',
    monthlyPrice: 5000,
    yearlyPrice: 50000,
  },
  gold: {
    description: 'Accès complet',
    monthlyPrice: 10000,
    yearlyPrice: 100000,
    popular: true,
  },
};

// Structure régions avec leurs villes
const regionsWithCities: Record<string, string[]> = {
  'LAGUNES': ['Abidjan', 'Grand-Bassam', 'Bingerville', 'Dabou', 'Jacqueville', 'Tiagba'],
  'HAUT-SASSANDRA': ['Daloa', 'Issia', 'Vavoua', 'Zoukougbeu', 'Gueyo'],
  'SAVANES': ['Korhogo', 'Ferkessédougou', 'Boundiali', 'M\'Bengué', 'Kasséré'],
  'VALLÉE DU BANDAMA': ['Bouaké', 'Katiola', 'Sakassou', 'Beoumi', 'Botro'],
  'MOYEN-COMOÉ': ['Abengourou', 'Agnibilékrou', 'Bettié', 'M\'Batto'],
  'LACS': ['Yamoussoukro', 'Toumodi', 'Tiébissou', 'Didiévi', 'Attiégouakro'],
  'WORODOUGOU': ['Séguéla', 'Mankono', 'Kounahiri', 'Kani'],
  'DENGUÉLÉ': ['Odienné', 'Madinani', 'Minignan', 'Samatiguila'],
  'SUD-COMOÉ': ['Aboisso', 'Adiaké', 'Grand-Bassam', 'Bonoua'],
  'MARAHOUÉ': ['Bouaflé', 'Sinfra', 'Zuenoula', 'Oumé'],
  'GBÔKLÉ': ['Sassandra', 'San-Pédro', 'Tabou', 'Buyo'],
  'NAWA': ['Soubré', 'Méagui', 'Buyo', 'Okrouyo'],
  'GBÊKÊ': ['Gagnoa', 'Oumé', 'Bayota', 'Guibéroua'],
  'CAVALLY': ['Guiglo', 'Toulepleu', 'Bloléquin', 'Taï'],
  'GUEMON': ['Duékoué', 'Bangolo', 'Guézon', 'Kouibly'],
  'TONPKI': ['Man', 'Danané', 'Sipilou', 'Biankouma'],
  'BAGOUÉ': ['Boundiali', 'Kouto', 'Kasséré', 'Gbon'],
  'GOHS': ['Gagnoa', 'Oumé', 'Bayota'],
  'INDOENIÉ-DJUABLIN': ['Abengourou', 'Agnibilékrou', 'Bettié'],
  'KABADOUGOU': ['Odienné', 'Madinani', 'Minignan'],
  'PÔ': ['Bouna', 'Nassian', 'Téhini', 'Koun-Fao'],
  'TCHOLOGO': ['Ferkessédougou', 'Korhogo', 'Boundiali'],
  'YAMOUSSOUKRO': ['Yamoussoukro', 'Toumodi', 'Tiébissou'],
  'ABIDJAN': ['Abidjan', 'Cocody', 'Yopougon', 'Marcory', 'Plateau', 'Adjamé', 'Abobo', 'Anyama'],
};

const regions = Object.keys(regionsWithCities).sort();

const besoinsPrioritaires = [
  { id: 'financement', label: 'Financement' },
  { id: 'marches', label: 'Marchés' },
  { id: 'digitalisation', label: 'Digitalisation' },
  { id: 'formation', label: 'Formation' },
  { id: 'export', label: 'Export' },
  { id: 'structuration', label: 'Structuration' },
];

export const MembershipForm = ({ onComplete, onCancel, prefillAffiliation, lockedMemberType, lockedSubProfile }: MembershipFormProps) => {
  // Si le type et sous-profil sont verrouillés, commencer directement à l'étape 2
  const [step, setStep] = useState(lockedMemberType && lockedSubProfile ? 2 : 1);
  const [memberType, setMemberType] = useState<MemberType | null>(lockedMemberType || null);
  const [subProfile, setSubProfile] = useState<string | null>(lockedSubProfile || null);
  const [formData, setFormData] = useState({
    // Informations de base
    nom: '',
    email: '',
    telephone: '',
    // Localisation
    region: '',
    ville: '',
    // Abonnement
    plan: (lockedMemberType === 'associatif' && lockedSubProfile === 'cooperative' ? 'cooperative' : '') as SubscriptionPlan | '',
    typeAffiliation: (prefillAffiliation?.type || 'independant') as 'independant' | 'cooperative' | 'federation',
    // Entreprise/Organisation
    raisonSociale: '',
    siret: '',
    formeJuridique: '',
    effectif: '',
    capitalSocial: '',
    dirigeant: '',
    // Associatif
    nombreAdherents: '',
    president: '',
    typeAssociation: (lockedMemberType === 'associatif' && lockedSubProfile === 'cooperative' ? 'cooperative' : '') as string,
    // Individuel
    profession: '',
    specialite: '',
    dateNaissance: '',
    organisation: '', // Pour les salariés
    besoinsPrioritaires: [] as string[], // Pour les salariés
    // Institutionnel
    secteurIndustrie: '',
    certifications: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      // Si on change la région, réinitialiser la ville
      if (field === 'region') {
        newData.ville = '';
      }
      return newData;
    });
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    // Réinitialiser l'erreur de ville si on change la région
    if (field === 'region' && errors.ville) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.ville;
        return newErrors;
      });
    }
  };

  const toggleBesoinPrioritaire = (besoinId: string) => {
    setFormData(prev => {
      const current = prev.besoinsPrioritaires || [];
      if (current.includes(besoinId)) {
        return {
          ...prev,
          besoinsPrioritaires: current.filter(id => id !== besoinId),
        };
      } else {
        return {
          ...prev,
          besoinsPrioritaires: [...current, besoinId],
        };
      }
    });
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!memberType) {
      newErrors.memberType = 'Veuillez sélectionner un type de membre';
    }
    if (!subProfile) {
      newErrors.subProfile = 'Veuillez sélectionner un sous-profil';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le téléphone est requis';
    }
    if (!formData.region) {
      newErrors.region = 'La région est requise';
    }
    if (!formData.ville.trim()) {
      newErrors.ville = 'La ville est requise';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.plan) {
      newErrors.plan = 'Veuillez sélectionner un plan d\'abonnement';
    }
    if (memberType === 'entreprise' && !formData.raisonSociale.trim()) {
      newErrors.raisonSociale = 'La raison sociale est requise';
    }
    // Ne pas valider typeAssociation si verrouillé (déjà pré-rempli)
    if (memberType === 'associatif' && !formData.typeAssociation && !(lockedMemberType === 'associatif' && lockedSubProfile === 'cooperative')) {
      newErrors.typeAssociation = 'Le type d\'association est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    } else if (step === 3 && validateStep3()) {
      setStep(4);
    }
  };

  const handlePrevious = () => {
    // Ne pas permettre de revenir à l'étape 1 si elle est verrouillée
    const minStep = (lockedMemberType && lockedSubProfile) ? 2 : 1;
    if (step > minStep) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    if (validateStep3()) {
      // Ici on enverrait les données à l'API
      console.log('Nouvelle adhésion:', { memberType, subProfile, ...formData });
      alert('Adhésion créée avec succès!');
      onComplete?.();
    }
  };

  const selectedMemberType = memberTypes.find(t => t.id === memberType);
  const availableSubProfiles = selectedMemberType?.subProfiles || [];

  const availablePlans = memberType ? subscriptionPlans[memberType] : [];

  return (
    <div className="space-y-6">
      {/* Bannière type verrouillé */}
      {lockedMemberType && lockedSubProfile && (
        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Membre Associatif - Coopérative
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Type de membre et sous-profil prédéfinis pour cette adhésion
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Indicateur d'étapes */}
      <div className="flex items-center justify-between">
        {[
          ...(lockedMemberType && lockedSubProfile ? [] : [{ num: 1, label: 'Type de membre' }]),
          { num: lockedMemberType && lockedSubProfile ? 1 : 2, label: 'Informations' },
          { num: lockedMemberType && lockedSubProfile ? 2 : 3, label: 'Plan Organisation' },
          { num: lockedMemberType && lockedSubProfile ? 3 : 4, label: 'Confirmation' },
        ].map(({ num, label }) => (
          <div key={num} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                  step >= num
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-400'
                }`}
              >
                {step > num ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-semibold">{num}</span>
                )}
              </div>
              <span className={`text-xs mt-1 text-center ${step >= num ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                {label}
              </span>
            </div>
            {num < (lockedMemberType && lockedSubProfile ? 3 : 4) && (
              <div className="flex items-center mx-2">
                <ChevronDown className={`h-4 w-4 rotate-[-90deg] ${
                  step > num ? 'text-emerald-500' : 'text-slate-400'
                }`} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Étape 1 : Sélection du type de membre et sous-profil (masquée si verrouillée) */}
      {step === 1 && !lockedMemberType && !lockedSubProfile && (
        <div className="space-y-6">
          {/* Sélection du type de membre */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Sélectionnez le type de membre
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Choisissez le type de compte à créer
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberTypes.map((type) => {
                const Icon = type.icon;
                const isSelected = memberType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      setMemberType(type.id as MemberType);
                      setSubProfile(null); // Réinitialiser le sous-profil quand on change de type
                      setFormData(prev => ({ ...prev, plan: '' }));
                    }}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        isSelected
                          ? 'bg-emerald-100 dark:bg-emerald-900/30'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}>
                        <Icon className={`h-5 w-5 ${
                          isSelected
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                          {type.label}
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {type.description}
                        </p>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.memberType && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.memberType}</p>
            )}
          </div>

          {/* Sélection du sous-profil (affiché uniquement si un type est sélectionné) */}
          {memberType && (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Sous-profil
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Choisissez le sous-profil correspondant à votre situation
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {availableSubProfiles.map((profile) => {
                  const Icon = profile.icon;
                  const isSelected = subProfile === profile.id;
                  return (
                    <button
                      key={profile.id}
                      onClick={() => setSubProfile(profile.id)}
                      className={`px-4 py-2.5 rounded-lg border-2 transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${
                        isSelected
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`} />
                      <span className="text-sm font-medium">{profile.name}</span>
                    </button>
                  );
                })}
              </div>
              {errors.subProfile && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.subProfile}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Étape 2 : Informations */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Section Identité */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                <UserCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Identité
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Informations d'identification principales
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Nom {memberType === 'entreprise' ? '/ Raison sociale' : 'complet'} *
                </label>
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => handleInputChange('nom', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border transition-all ${
                    errors.nom
                      ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                  placeholder={memberType === 'entreprise' ? 'Raison sociale' : 'Nom complet'}
                />
                {errors.nom && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.nom}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section Contact */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Contact
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Coordonnées de contact
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full pl-11 pr-4 py-3 rounded-lg border transition-all ${
                      errors.email
                        ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                    placeholder="email@exemple.ci"
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Téléphone *
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="tel"
                    value={formData.telephone}
                    onChange={(e) => handleInputChange('telephone', e.target.value)}
                    className={`w-full pl-11 pr-4 py-3 rounded-lg border transition-all ${
                      errors.telephone
                        ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                    placeholder="+225 XX XX XX XX XX"
                  />
                </div>
                {errors.telephone && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.telephone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section Localisation */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Localisation
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Région et ville
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Région *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <select
                    value={formData.region}
                    onChange={(e) => handleInputChange('region', e.target.value)}
                    className={`w-full pl-11 pr-4 py-3 rounded-lg border transition-all appearance-none ${
                      errors.region
                        ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                  >
                    <option value="">Sélectionner une région</option>
                    {regions.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                </div>
                {errors.region && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.region}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Ville *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <select
                    value={formData.ville}
                    onChange={(e) => handleInputChange('ville', e.target.value)}
                    disabled={!formData.region}
                    className={`w-full pl-11 pr-10 py-3 rounded-lg border transition-all appearance-none ${
                      errors.ville
                        ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                        : formData.region
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 cursor-not-allowed'
                    } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                  >
                    <option value="">
                      {formData.region ? 'Sélectionner une ville' : 'Sélectionnez d\'abord une région'}
                    </option>
                    {formData.region && regionsWithCities[formData.region]?.map((ville) => (
                      <option key={ville} value={ville}>
                        {ville}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                </div>
                {errors.ville && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.ville}
                  </p>
                )}
                {!formData.region && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    Veuillez d'abord sélectionner une région
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section Informations complémentaires pour les salariés */}
          {memberType === 'individuel' && subProfile === 'employee' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                  <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Informations complémentaires
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Organisation et besoins prioritaires
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Champ Organisation */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Organisation (si applicable)
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={formData.organisation}
                      onChange={(e) => handleInputChange('organisation', e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600 transition-all"
                      placeholder="Nom de l'organisation (optionnel)"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 ml-1">
                    Indiquez le nom de votre entreprise ou organisation si vous souhaitez l'associer à votre compte
                  </p>
                </div>

                {/* Champ Besoins prioritaires */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                    Besoins prioritaires (optionnel)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {besoinsPrioritaires.map((besoin) => {
                      const isSelected = formData.besoinsPrioritaires?.includes(besoin.id) || false;
                      return (
                        <button
                          key={besoin.id}
                          type="button"
                          onClick={() => toggleBesoinPrioritaire(besoin.id)}
                          className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                            isSelected
                              ? 'bg-emerald-600 dark:bg-emerald-700 text-white border-2 border-emerald-600 dark:border-emerald-700 shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-2 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {besoin.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 ml-1">
                    Sélectionnez un ou plusieurs besoins prioritaires pour votre organisation
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Section Informations spécifiques selon le type */}
          {memberType === 'entreprise' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-900/20">
                  <Building className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Informations entreprise
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Détails juridiques et administratifs
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Forme juridique
                  </label>
                  <div className="relative">
                    <select
                      value={formData.formeJuridique}
                      onChange={(e) => handleInputChange('formeJuridique', e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600 transition-all appearance-none"
                    >
                      <option value="">Sélectionner</option>
                      <option value="SARL">SARL</option>
                      <option value="SA">SA</option>
                      <option value="SAS">SAS</option>
                      <option value="SNC">SNC</option>
                      <option value="EURL">EURL</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    SIRET (optionnel)
                  </label>
                  <input
                    type="text"
                    value={formData.siret}
                    onChange={(e) => handleInputChange('siret', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600 transition-all"
                    placeholder="SIRET"
                  />
                </div>
              </div>
            </div>
          )}

          {memberType === 'associatif' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-pink-50 dark:bg-pink-900/20">
                  <Users className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Type d'association
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Classification de l'organisation
                  </p>
                </div>
              </div>

              {/* Nom de l'organisation (si affiliation pré-remplie) */}
              {prefillAffiliation && (prefillAffiliation.cooperativeName || prefillAffiliation.federationName) && (
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Organisation d'affiliation
                  </label>
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {prefillAffiliation.cooperativeName || prefillAffiliation.federationName}
                      </span>
                      <Badge className="ml-auto bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-0">
                        Affiliation automatique
                      </Badge>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Type d'association *
                </label>
                {lockedMemberType === 'associatif' && lockedSubProfile === 'cooperative' ? (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <Handshake className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">Coopérative</span>
                      <Badge className="ml-auto bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-0">
                        Pré-défini
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <select
                      value={formData.typeAssociation}
                      onChange={(e) => handleInputChange('typeAssociation', e.target.value)}
                      className={`w-full px-4 py-3 rounded-lg border transition-all appearance-none ${
                        errors.typeAssociation
                          ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-emerald-500 dark:focus:border-emerald-600`}
                    >
                      <option value="">Sélectionner</option>
                      <option value="cooperative">Coopérative</option>
                      <option value="federation">Fédération</option>
                      <option value="association">Association</option>
                      <option value="gie">GIE</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                  </div>
                )}
                {errors.typeAssociation && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                    <X className="h-3 w-3" />
                    {errors.typeAssociation}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Étape 3 : Affiliation & Plan */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Section Type d'affiliation */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Type d'affiliation
              </h3>
            </div>
            {prefillAffiliation && (
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Handshake className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {prefillAffiliation.type === 'cooperative' 
                        ? `Coopérative : ${prefillAffiliation.cooperativeName || 'Sélectionnée'}`
                        : `Fédération : ${prefillAffiliation.federationName || 'Sélectionnée'}`}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Le membre sera automatiquement affilié à cette organisation
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-3">
              {/* Membre indépendant */}
              <label
                className={`flex items-start gap-3 p-4 rounded-lg border-2 transition-all ${
                  prefillAffiliation 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-600'
                } ${
                  formData.typeAffiliation === 'independant'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="typeAffiliation"
                  value="independant"
                  checked={formData.typeAffiliation === 'independant'}
                  onChange={(e) => handleInputChange('typeAffiliation', e.target.value)}
                  disabled={!!prefillAffiliation}
                  className="mt-1 h-4 w-4 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
                <div className="flex-1">
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    Membre indépendant
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Adhésion directe à CPU-PME
                  </div>
                </div>
              </label>

              {/* Via une Coopérative / Association / GIE */}
              <label
                className={`flex items-start gap-3 p-4 rounded-lg border-2 transition-all ${
                  prefillAffiliation 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-600'
                } ${
                  formData.typeAffiliation === 'cooperative'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="typeAffiliation"
                  value="cooperative"
                  checked={formData.typeAffiliation === 'cooperative'}
                  onChange={(e) => handleInputChange('typeAffiliation', e.target.value)}
                  disabled={!!prefillAffiliation}
                  className="mt-1 h-4 w-4 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      Via une Coopérative / Association / GIE
                    </span>
                    <Badge className="bg-emerald-600 dark:bg-emerald-700 text-white border-0">
                      Basic gratuit
                    </Badge>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Accès Basic inclus si l'organisation est à jour
                  </div>
                </div>
              </label>

              {/* Via une Fédération */}
              <label
                className={`flex items-start gap-3 p-4 rounded-lg border-2 transition-all ${
                  prefillAffiliation 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-600'
                } ${
                  formData.typeAffiliation === 'federation'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="typeAffiliation"
                  value="federation"
                  checked={formData.typeAffiliation === 'federation'}
                  onChange={(e) => handleInputChange('typeAffiliation', e.target.value)}
                  disabled={!!prefillAffiliation}
                  className="mt-1 h-4 w-4 text-emerald-600 dark:text-emerald-400 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      Via une Fédération
                    </span>
                    <Badge className="bg-emerald-600 dark:bg-emerald-700 text-white border-0">
                      Basic gratuit
                    </Badge>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Membre d'une coopérative affiliée à une fédération
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Section Choisissez votre plan */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Choisissez votre plan
              </h3>
            </div>

            {lockedMemberType === 'associatif' && lockedSubProfile === 'cooperative' ? (
              <div className="p-4 rounded-lg bg-cyan-50 dark:bg-cyan-900/20 border-2 border-cyan-300 dark:border-cyan-700">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-100 dark:bg-cyan-900/30">
                    <Handshake className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Plan Coopérative / Association / GIE
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Plan automatiquement attribué pour les membres de coopératives
                    </p>
                  </div>
                  <Badge className="bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border-0">
                    Pré-défini
                  </Badge>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['basic', 'silver', 'gold'] as const).map((plan) => {
                const isSelected = formData.plan === plan;
                const details = planDetails[plan];
                return (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => handleInputChange('plan', plan)}
                    className={`relative p-5 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {details.popular && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-yellow-400 dark:bg-yellow-500 text-slate-900 dark:text-white border-0">
                          Populaire
                        </Badge>
                      </div>
                    )}
                    <div className="mb-3">
                      <div className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                        {planLabels[plan]}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        {details.description}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {details.monthlyPrice.toLocaleString('fr-FR')} FCFA/mois
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        {details.yearlyPrice.toLocaleString('fr-FR')} FCFA/an
                      </div>
                    </div>
                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="text-sm font-medium">Sélectionné</span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
              </div>
            )}
            {errors.plan && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.plan}</p>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          {step > 1 && (
            <Button variant="outline" onClick={handlePrevious}>
              Précédent
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel || (() => {})}>
            Annuler
          </Button>
          {step < 3 ? (
            <Button variant="primary" onClick={handleNext}>
              Suivant <ChevronDown className="h-4 w-4 ml-1 rotate-[-90deg]" />
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Confirmer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};


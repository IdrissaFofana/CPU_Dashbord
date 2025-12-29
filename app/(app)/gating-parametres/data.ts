// Types et données pour Gating & Paramètres

export type GatingRuleType = 'plan' | 'kyc' | 'badge';
export type GatingModule = 'marketplace' | 'financement' | 'formation' | 'appels_offres' | 'incubateur' | 'evenements' | 'data_hub' | 'made_in_ci';
export type GatingAction = 'autoriser' | 'limiter' | 'bloquer';
export type PlanType = 'basic' | 'argent' | 'or' | 'cooperative' | 'federation' | 'institutionnel';
export type KYCLevel = 'minimum' | 'standard' | 'renforce';

export interface GatingRule {
  id: string;
  nom: string;
  type: GatingRuleType;
  module: GatingModule;
  condition: string;
  action: GatingAction;
  valeur?: string | number;
  priorite: number;
  actif: boolean;
  description?: string;
}

export const mockGatingRules: GatingRule[] = [
  {
    id: 'GR-001',
    nom: 'Accès Marketplace Premium',
    type: 'plan',
    module: 'marketplace',
    condition: 'plan -> Argent',
    action: 'autoriser',
    priorite: 1,
    actif: true,
    description: 'Accès au marketplace premium pour les plans Argent et supérieurs',
  },
  {
    id: 'GR-002',
    nom: 'Accès Financement',
    type: 'kyc',
    module: 'financement',
    condition: 'kyc_level -> reinforced',
    action: 'autoriser',
    priorite: 1,
    actif: true,
    description: 'Accès au module financement avec KYC renforcé',
  },
  {
    id: 'GR-003',
    nom: 'Formation Premium',
    type: 'plan',
    module: 'formation',
    condition: 'plan -> Or',
    action: 'autoriser',
    priorite: 1,
    actif: true,
    description: 'Accès à la formation premium pour les plans Or',
  },
  {
    id: 'GR-004',
    nom: 'Publication Appels d\'offres',
    type: 'kyc',
    module: 'appels_offres',
    condition: 'kyc_level -> standard',
    action: 'autoriser',
    priorite: 2,
    actif: true,
    description: 'Publication d\'appels d\'offres avec KYC standard minimum',
  },
  {
    id: 'GR-005',
    nom: 'Limite Publications Basic',
    type: 'plan',
    module: 'marketplace',
    condition: 'plan -> Basic',
    action: 'limiter',
    valeur: 5,
    priorite: 2,
    actif: true,
    description: 'Limite à 5 publications pour les plans Basic',
  },
  {
    id: 'GR-006',
    nom: 'Badge Exportateur',
    type: 'badge',
    module: 'marketplace',
    condition: 'has_badge: exporter',
    action: 'autoriser',
    priorite: 3,
    actif: true,
    description: 'Accès aux fonctionnalités exportateur avec badge',
  },
];

export const moduleLabels: Record<GatingModule, string> = {
  marketplace: 'Marketplace',
  financement: 'Financement',
  formation: 'Formation',
  appels_offres: 'Appels d\'offres',
  incubateur: 'Incubateur',
  evenements: 'Événements',
  data_hub: 'Data Hub',
  made_in_ci: 'Made in CI',
};

export const typeLabels: Record<GatingRuleType, string> = {
  plan: 'Plan',
  kyc: 'KYC',
  badge: 'Badge',
};

export const actionLabels: Record<GatingAction, string> = {
  autoriser: 'Autoriser',
  limiter: 'Limiter',
  bloquer: 'Bloquer',
};

export const planLabels: Record<PlanType, string> = {
  basic: 'Basic',
  argent: 'Argent',
  or: 'Or',
  cooperative: 'Coopérative / Association / GIE',
  federation: 'Fédération',
  institutionnel: 'Institutionnel',
};

export const kycLevelLabels: Record<KYCLevel, string> = {
  minimum: 'Minimum',
  standard: 'Standard',
  renforce: 'Renforcé',
};

// Types et données pour Plans & Quotas
export interface Plan {
  id: string;
  type: PlanType;
  prix: number; // Prix mensuel en XOF
  abonnes: number;
  actif: boolean;
  fonctionnalites: string[];
}

export const mockPlans: Plan[] = [
  {
    id: 'plan-basic',
    type: 'basic',
    prix: 1000,
    abonnes: 1250,
    actif: true,
    fonctionnalites: [
      'Profil entreprise',
      'Recherche marketplace',
      'Événements publics',
      'Support email',
      'Accès formations de base',
      'Consultation appels d\'offres',
      'Dashboard simple',
      'Statistiques basiques',
    ],
  },
  {
    id: 'plan-argent',
    type: 'argent',
    prix: 5000,
    abonnes: 380,
    actif: true,
    fonctionnalites: [
      'Tout le plan Basic',
      'Publication marketplace',
      'Formation premium',
      'Appels d\'offres complets',
      'Support prioritaire',
      'Analytics avancés',
      'Intégrations API',
      'Notifications push',
    ],
  },
  {
    id: 'plan-or',
    type: 'or',
    prix: 10000,
    abonnes: 95,
    actif: true,
    fonctionnalites: [
      'Tout le plan Argent',
      'Financement prioritaire',
      'Événements VIP',
      'Accès incubateur',
      'Support dédié',
      'Consultation personnalisée',
      'Badges premium',
      'Export données avancé',
    ],
  },
  {
    id: 'plan-cooperative',
    type: 'cooperative',
    prix: 17500,
    abonnes: 85,
    actif: true,
    fonctionnalites: [
      'Accès Basic inclus pour les membres',
      'Gestion des membres',
      'Tableau de bord collectif',
      'Marketplace collectif',
      'Formation de groupe',
      'Gestion des cotisations',
      'Rapports d\'activité',
      'Support dédié',
      'Événements privés',
      'Appels d\'offres collectifs',
    ],
  },
  {
    id: 'plan-federation',
    type: 'federation',
    prix: 30000,
    abonnes: 28,
    actif: true,
    fonctionnalites: [
      'Tout le plan Coopérative',
      'Gestion multi-organisations',
      'Tableau de bord fédéral',
      'Coordination des membres',
      'Analytics fédéral',
      'Gestion des adhésions',
      'Formation fédérale',
      'Support prioritaire',
      'API complète',
      'Export données fédéral',
      'Gestion des droits avancée',
      'Reporting consolidé',
    ],
  },
  {
    id: 'plan-institutionnel',
    type: 'institutionnel',
    prix: 500000,
    abonnes: 12,
    actif: true,
    fonctionnalites: [
      'Tout le plan Or',
      'Gestion multi-comptes',
      'API complète',
      'Support 24/7',
      'Formation sur mesure',
      'Personnalisation avancée',
      'Priorité absolue',
      'Développements dédiés',
      'Intégration personnalisée',
      'Gestion des utilisateurs avancée',
      'SSO (Single Sign-On)',
      'Audit et conformité',
    ],
  },
];

// Types et données pour Quotas
export type QuotaType = 'publications_marketplace' | 'candidatures_ao' | 'formations' | 'evenements_prives';

export interface Quota {
  id: string;
  type: QuotaType;
  module: GatingModule;
  basic: number | 'illimite';
  argent: number | 'illimite';
  or: number | 'illimite';
  institutionnel: number | 'illimite';
}

export const quotaLabels: Record<QuotaType, string> = {
  publications_marketplace: 'Publications marketplace',
  candidatures_ao: 'Candidatures AO',
  formations: 'Formations',
  evenements_prives: 'Événements privés',
};

export const mockQuotas: Quota[] = [
  {
    id: 'quota-1',
    type: 'publications_marketplace',
    module: 'marketplace',
    basic: 5,
    argent: 20,
    or: 'illimite',
    institutionnel: 'illimite',
  },
  {
    id: 'quota-2',
    type: 'candidatures_ao',
    module: 'appels_offres',
    basic: 2,
    argent: 10,
    or: 'illimite',
    institutionnel: 'illimite',
  },
  {
    id: 'quota-3',
    type: 'formations',
    module: 'formation',
    basic: 1,
    argent: 5,
    or: 'illimite',
    institutionnel: 'illimite',
  },
  {
    id: 'quota-4',
    type: 'evenements_prives',
    module: 'evenements',
    basic: 1,
    argent: 5,
    or: 'illimite',
    institutionnel: 'illimite',
  },
];

// Types et données pour Fonctionnalités
export type FeatureType = 'profil_entreprise' | 'recherche_marketplace' | 'evenements_publics' | 'support_email' | 'publications_premium' | 'appels_offres' | 'formations_premium' | 'financement';

export interface Feature {
  id: string;
  type: FeatureType;
  basic: boolean;
  argent: boolean;
  or: boolean;
  institutionnel: boolean;
}

export const featureLabels: Record<FeatureType, string> = {
  profil_entreprise: 'Profil entreprise',
  recherche_marketplace: 'Recherche marketplace',
  evenements_publics: 'Événements publics',
  support_email: 'Support email',
  publications_premium: 'Publications premium',
  appels_offres: 'Appels d\'offres',
  formations_premium: 'Formations premium',
  financement: 'Financement',
};

export const mockFeatures: Feature[] = [
  {
    id: 'feat-1',
    type: 'profil_entreprise',
    basic: true,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-2',
    type: 'recherche_marketplace',
    basic: true,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-3',
    type: 'evenements_publics',
    basic: true,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-4',
    type: 'support_email',
    basic: true,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-5',
    type: 'publications_premium',
    basic: false,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-6',
    type: 'appels_offres',
    basic: false,
    argent: true,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-7',
    type: 'formations_premium',
    basic: false,
    argent: false,
    or: true,
    institutionnel: true,
  },
  {
    id: 'feat-8',
    type: 'financement',
    basic: false,
    argent: false,
    or: true,
    institutionnel: true,
  },
];

// Types et données pour Templates
export type TemplateType = 'email' | 'sms' | 'notification';
export type TemplateCategory = 'onboarding' | 'kyc' | 'marketplace' | 'financement' | 'formation' | 'evenements' | 'systeme';

export interface Template {
  id: string;
  nom: string;
  type: TemplateType;
  categorie: TemplateCategory;
  variables: string[];
  modifieLe: string;
}

export const mockTemplates: Template[] = [
  {
    id: 'tpl-001',
    nom: 'Bienvenue nouveau membre',
    type: 'email',
    categorie: 'onboarding',
    variables: ['name', 'member_id', 'email'],
    modifieLe: '2024-01-15',
  },
  {
    id: 'tpl-002',
    nom: 'KYC en attente',
    type: 'email',
    categorie: 'kyc',
    variables: ['name', 'documents_manquants', 'lien_kyc'],
    modifieLe: '2024-01-10',
  },
  {
    id: 'tpl-003',
    nom: 'Commande validée',
    type: 'email',
    categorie: 'marketplace',
    variables: ['order_id', 'total', 'items', 'delivery_date'],
    modifieLe: '2024-01-08',
  },
  {
    id: 'tpl-004',
    nom: 'Code de vérification',
    type: 'sms',
    categorie: 'systeme',
    variables: ['code', 'expires_in'],
    modifieLe: '2024-01-05',
  },
  {
    id: 'tpl-005',
    nom: 'Nouveau message',
    type: 'notification',
    categorie: 'systeme',
    variables: ['sender', 'message_preview', 'lien'],
    modifieLe: '2024-01-12',
  },
  {
    id: 'tpl-006',
    nom: 'Paiement reçu',
    type: 'notification',
    categorie: 'financement',
    variables: ['amount', 'transaction_id', 'date'],
    modifieLe: '2024-01-14',
  },
];

export const templateTypeLabels: Record<TemplateType, string> = {
  email: 'EMAIL',
  sms: 'SMS',
  notification: 'NOTIFICATION',
};

export const templateCategoryLabels: Record<TemplateCategory, string> = {
  onboarding: 'Onboarding',
  kyc: 'KYC/Documents',
  marketplace: 'Marketplace',
  financement: 'Financement',
  formation: 'Formation',
  evenements: 'Événements',
  systeme: 'Système',
};

// Types et données pour Notifications
export type NotificationChannelType = 'email' | 'sms' | 'push' | 'in_app';
export type NotificationSubTab = 'canaux' | 'regles' | 'planification';

export interface NotificationChannel {
  id: string;
  nom: string;
  type: NotificationChannelType;
  actif: boolean;
  config: Record<string, any>;
}

export const mockNotificationChannels: NotificationChannel[] = [
  {
    id: 'channel-email',
    nom: 'Email SMTP',
    type: 'email',
    actif: true,
    config: {
      server: 'smtp.cpu-pme.ci',
      port: 587,
      senderEmail: 'noreply@cpu-pme.ci',
      senderName: 'CPU-PME Côte d\'Ivoire',
      encryption: 'TLS',
      replyTo: 'support@cpu-pme.ci',
    },
  },
  {
    id: 'channel-sms',
    nom: 'SMS Twilio',
    type: 'sms',
    actif: true,
    config: {},
  },
  {
    id: 'channel-push',
    nom: 'Push Firebase',
    type: 'push',
    actif: true,
    config: {},
  },
  {
    id: 'channel-inapp',
    nom: 'Notifications In-App',
    type: 'in_app',
    actif: true,
    config: {},
  },
];

// Types et données pour Partenaires
export type PartenaireType = 'propriete_intellectuelle' | 'certification' | 'finance' | 'institution' | 'technologie';

export interface Partenaire {
  id: string;
  nom: string;
  nomComplet: string;
  type: PartenaireType;
  statut: 'actif' | 'en_attente' | 'inactif';
  description?: string;
  tags: string[];
  siteWeb?: string;
  email?: string;
  dateFinContrat?: string;
}

export const mockPartenaires: Partenaire[] = [
  {
    id: 'part-001',
    nom: 'OAPI',
    nomComplet: 'Organisation Africaine de la Propriété Intellectuelle',
    type: 'propriete_intellectuelle',
    statut: 'actif',
    tags: ['Brevets', 'Marques', 'Dessins industriels'],
    siteWeb: 'https://oapi.int',
    email: 'contact@oapi.int',
    dateFinContrat: '2025-12-31',
  },
  {
    id: 'part-002',
    nom: 'CODINORM',
    nomComplet: 'Côte d\'Ivoire Normalisation',
    type: 'certification',
    statut: 'actif',
    tags: ['Certification ISO', 'Normes nationales', 'Audits qualité'],
    siteWeb: 'https://codinorm.ci',
    email: 'info@codinorm.ci',
    dateFinContrat: '2025-06-30',
  },
  {
    id: 'part-003',
    nom: 'BOAD',
    nomComplet: 'Banque Ouest Africaine de Développement',
    type: 'finance',
    statut: 'actif',
    tags: ['Prêts PME', 'Lignes de crédit', 'Garanties'],
    siteWeb: 'https://boad.org',
    email: 'contact@boad.org',
    dateFinContrat: '2026-12-31',
  },
  {
    id: 'part-004',
    nom: 'CEPICI',
    nomComplet: 'Centre de Promotion des Investissements en Côte d\'Ivoire',
    type: 'institution',
    statut: 'actif',
    tags: ['Création d\'entreprises', 'Guichet unique', 'Accompagnement investisseurs'],
    siteWeb: 'https://cepici.gouv.ci',
    email: 'contact@cepici.gouv.ci',
  },
  {
    id: 'part-005',
    nom: 'SGI Capital',
    nomComplet: 'Fonds d\'investissement PME',
    type: 'finance',
    statut: 'actif',
    tags: ['Capital-risque', 'Capital-développement', 'Conseil financier'],
    email: 'contact@sgi-capital.ci',
  },
  {
    id: 'part-006',
    nom: 'Bureau Veritas',
    nomComplet: 'Leader mondial de la certification',
    type: 'certification',
    statut: 'en_attente',
    tags: ['ISO 9001', 'ISO 14001', 'ISO 45001', 'ISO 27001'],
    siteWeb: 'https://bureauveritas.ci',
    email: 'ci@bureauveritas.com',
  },
];

export const partenaireTypeLabels: Record<PartenaireType, string> = {
  propriete_intellectuelle: 'Propriété Intellectuelle',
  certification: 'Certification',
  finance: 'Financement',
  institution: 'Institution',
  technologie: 'Technologie',
};

// Types et données pour Modules
export interface ModuleConfig {
  id: string;
  nom: string;
  actif: boolean;
  nombreParametres: number;
  parametres?: Record<string, any>;
}

export const mockModuleConfigs: ModuleConfig[] = [
  {
    id: 'module-marketplace',
    nom: 'Marketplace',
    actif: true,
    nombreParametres: 7,
  },
  {
    id: 'module-appels-offres',
    nom: 'Appels d\'offres',
    actif: true,
    nombreParametres: 6,
  },
  {
    id: 'module-financement',
    nom: 'Financement',
    actif: true,
    nombreParametres: 6,
  },
  {
    id: 'module-formation',
    nom: 'Formation',
    actif: true,
    nombreParametres: 6,
  },
  {
    id: 'module-evenements',
    nom: 'Événements',
    actif: true,
    nombreParametres: 6,
  },
  {
    id: 'module-incubateur',
    nom: 'Incubateur',
    actif: true,
    nombreParametres: 6,
  },
];

export interface AdvancedConfig {
  maintenanceMode: boolean;
  disableRegistrations: boolean;
  readOnlyMode: boolean;
}

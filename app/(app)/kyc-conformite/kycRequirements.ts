// Données des exigences KYC par type de membre et niveau

export type KYCLevel = 'minimum' | 'standard' | 'renforce';

export interface DocumentRequirement {
  id: string;
  label: string;
  required: boolean;
}

export interface KYCAccess {
  modules: string[];
  restrictions?: string[];
}

export interface KYCRequirement {
  level: KYCLevel;
  documents: DocumentRequirement[];
  access: KYCAccess;
}

export interface MemberTypeRequirements {
  type: 'individuel' | 'entreprise' | 'association' | 'cooperative' | 'federation' | 'institutionnel';
  requirements: {
    minimum: KYCRequirement;
    standard: KYCRequirement;
    renforce: KYCRequirement;
  };
}

export const kycRequirements: MemberTypeRequirements[] = [
  {
    type: 'individuel',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'cni', label: 'Pièce d\'identité (CNI / passeport / titre de séjour) – recto/verso', required: true },
          { id: 'adresse', label: 'Adresse (région + commune + quartier)', required: true },
          { id: 'declaration', label: 'Déclaration d\'activité (entrepreneur / étudiant / salarié / expert / autre)', required: true },
        ],
        access: {
          modules: ['Formation (base)', 'Événements publics', 'Consultation marketplace'],
          restrictions: ['Vente marketplace', 'Financement', 'VIP', 'Certains appels d\'offres'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'preuve_activite', label: 'Preuve d\'activité (attestation, carte professionnelle, lettre recommandation, photo site/atelier, lien page pro)', required: true },
          { id: 'references', label: 'Références (1 contact ou 1 justificatif simple)', required: true },
        ],
        access: {
          modules: ['Appels d\'offres', 'Vente marketplace'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'justificatif_residence', label: 'Justificatif de résidence (facture, attestation, contrat)', required: true },
          { id: 'rib', label: 'RIB / Mobile Money (pour versements / remboursements / paiements)', required: true },
          { id: 'verification_manuelle', label: 'Vérification manuelle (revue admin) si montant financement élevé', required: false },
          { id: 'declaration_conflits', label: 'Déclaration de conflits d\'intérêt (si expert/consultant sur AO)', required: false },
        ],
        access: {
          modules: ['Financement', 'Incubateur premium', 'Événements VIP'],
        },
      },
    },
  },
  {
    type: 'entreprise',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'rccm', label: 'RCCM (ou registre de commerce équivalent)', required: true },
          { id: 'idu', label: 'IDU / Numéro fiscal (si applicable)', required: false },
          { id: 'id_representant', label: 'Pièce d\'identité du représentant légal', required: true },
          { id: 'adresse_siege', label: 'Adresse siège', required: true },
          { id: 'contact', label: 'Téléphone & email de l\'entreprise (vérifiés)', required: true },
        ],
        access: {
          modules: ['Profil entreprise', 'Formation', 'Consultation AO/marketplace (lecture)'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'attestation_fiscale', label: 'Attestation fiscale de régularité (si disponible)', required: false },
          { id: 'rib_entreprise', label: 'RIB / Mobile Money entreprise', required: true },
          { id: 'statuts', label: 'Statuts (ou document de constitution)', required: true },
          { id: 'preuve_activite', label: 'Preuve d\'activité (site web, facture proforma, photos atelier, références clients)', required: true },
          { id: 'ubo', label: 'Bénéficiaire effectif (UBO) : nom(s) et %', required: true },
        ],
        access: {
          modules: ['Soumission AO', 'Publier annonces marketplace', 'Certains programmes'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'etats_financiers', label: 'États financiers (ou déclaration CA simplifiée)', required: true },
          { id: 'cnps', label: 'Attestation CNPS / effectifs (si applicable)', required: false },
          { id: 'certifications', label: 'Certifications (qualité, sanitaire, bio, etc.) + dates d\'expiration', required: false },
          { id: 'assurance', label: 'Assurance responsabilité (si secteur à risque)', required: false },
          { id: 'verification', label: 'Visite/contrôle (optionnel) ou validation "Entreprise vérifiée"', required: false },
        ],
        access: {
          modules: ['Financement', 'Badges "Entreprise vérifiée"', 'Accès prioritaire'],
        },
      },
    },
  },
  {
    type: 'association',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'recepisse', label: 'Récépissé / reconnaissance officielle', required: true },
          { id: 'statuts', label: 'Statuts', required: true },
          { id: 'pv_bureau', label: 'PV bureau', required: true },
          { id: 'id_signataires', label: 'ID signataires', required: true },
          { id: 'adresse', label: 'Adresse + zones', required: true },
        ],
        access: {
          modules: ['Formation (base)', 'Événements'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'liste_membres', label: 'Liste membres', required: true },
          { id: 'rapport_activites', label: 'Rapport d\'activités (ou preuves : photos, programmes, événements)', required: true },
          { id: 'rib', label: 'RIB / Mobile money', required: true },
          { id: 'charte', label: 'Charte de gouvernance / transparence (optionnel)', required: false },
        ],
        access: {
          modules: ['Certains programmes', 'Événements'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'comptes', label: 'Comptes / états financiers (simplifiés)', required: true },
          { id: 'partenariats', label: 'Partenariats / conventions', required: false },
          { id: 'procedures', label: 'Procédures anti-fraude / achats (si gère des fonds)', required: false },
        ],
        access: {
          modules: ['Financement', 'Partenariats institutionnels'],
        },
      },
    },
  },
  {
    type: 'cooperative',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'recepisse', label: 'Récépissé / agrément (coopérative)', required: true },
          { id: 'statuts', label: 'Statuts', required: true },
          { id: 'pv_bureau', label: 'PV de nomination du bureau (président/secrétaire/trésorier)', required: true },
          { id: 'id_signataires', label: 'Pièces d\'identité des signataires', required: true },
          { id: 'adresse', label: 'Adresse + zone d\'intervention', required: true },
        ],
        access: {
          modules: ['Gestion membres', 'Événements', 'Formation (base)'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'liste_membres', label: 'Liste des membres / adhérents (import Excel/PDF)', required: true },
          { id: 'rib', label: 'RIB / Mobile Money coop', required: true },
          { id: 'preuves_activite', label: 'Preuves d\'activité collective (projets, centre de collecte, magasin, etc.)', required: true },
          { id: 'reglement', label: 'Règlement intérieur / mécanisme de contrôle interne (optionnel)', required: false },
        ],
        access: {
          modules: ['Publier AO internes', 'Marketplace collectif', 'Soumettre certains dossiers'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'rapports', label: 'Rapports d\'activité', required: true },
          { id: 'etats_financiers', label: 'États financiers simplifiés', required: true },
          { id: 'contrats', label: 'Contrats / conventions (avec acheteurs, fournisseurs, projets)', required: false },
          { id: 'audit', label: 'Audit interne (optionnel) / attestation tiers', required: false },
        ],
        access: {
          modules: ['Financement', 'Partenariats institutionnels', 'Labels/badges'],
        },
      },
    },
  },
  {
    type: 'federation',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'acte_creation', label: 'Acte de création / reconnaissance', required: true },
          { id: 'statuts', label: 'Statuts', required: true },
          { id: 'pv_bureau', label: 'PV du bureau', required: true },
          { id: 'id_dirigeants', label: 'ID des dirigeants', required: true },
          { id: 'perimetre', label: 'Périmètre filière (N1/N2/N3) + zones couvertes', required: true },
        ],
        access: {
          modules: ['Formation (base)', 'Événements'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'liste_organisations', label: 'Liste des organisations membres (coops/assos/entreprises)', required: true },
          { id: 'procedure_adhesion', label: 'Procédure d\'adhésion & validation (code, commission, critères)', required: true },
          { id: 'rib', label: 'RIB / Mobile money', required: true },
          { id: 'rapport_annuel', label: 'Rapport annuel (ou note d\'activité)', required: true },
        ],
        access: {
          modules: ['Certains programmes'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'gouvernance', label: 'Gouvernance (commissions, contrôle interne)', required: true },
          { id: 'etats_financiers', label: 'États financiers / audit', required: true },
          { id: 'accords_cadres', label: 'Accords cadres (État, bailleurs, corporates)', required: false },
        ],
        access: {
          modules: ['Administration à grande échelle', 'Data hub avancé', 'Partenariats', 'Programmes'],
        },
      },
    },
  },
  {
    type: 'institutionnel',
    requirements: {
      minimum: {
        level: 'minimum',
        documents: [
          { id: 'registre', label: 'Registre / autorisation d\'exercice', required: true },
          { id: 'representant', label: 'Représentant légal + ID', required: true },
          { id: 'adresse', label: 'Adresse siège', required: true },
          { id: 'contact', label: 'Contact officiel', required: true },
          { id: 'contrat', label: 'Contrat/Convention CPU-PME (obligatoire)', required: true },
        ],
        access: {
          modules: ['Consultation', 'Formation'],
        },
      },
      standard: {
        level: 'standard',
        documents: [
          { id: 'ubo', label: 'UBO + conformité interne (selon exigences)', required: true },
          { id: 'aml_cft', label: 'Politique AML/CFT (si finance)', required: false },
          { id: 'procedure_ao', label: 'Procédure AO / sélection fournisseurs', required: true },
          { id: 'rib', label: 'RIB / modalités paiement', required: true },
        ],
        access: {
          modules: ['Appels d\'offres', 'Partenariats'],
        },
      },
      renforce: {
        level: 'renforce',
        documents: [
          { id: 'sla', label: 'SLA + audit sécurité', required: true },
          { id: 'rgpd', label: 'Clauses RGPD / protection données', required: true },
          { id: 'anti_corruption', label: 'Procédures anti-corruption', required: true },
          { id: 'reporting', label: 'Reporting impact', required: true },
        ],
        access: {
          modules: ['Programmes avancés', 'Data hub', 'Partenariats stratégiques'],
        },
      },
    },
  },
];

// Règles de gating par module
export interface ModuleGatingRule {
  module: string;
  kycLevel: KYCLevel;
  additionalRequirements: string[];
  description: string;
}

export const moduleGatingRules: ModuleGatingRule[] = [
  {
    module: 'Marketplace vendeur',
    kycLevel: 'standard',
    additionalRequirements: ['Doc identité', 'Moyen paiement (RIB/MM)'],
    description: 'KYC Standard + doc identité + moyen paiement (RIB/MM)',
  },
  {
    module: 'Financement',
    kycLevel: 'renforce',
    additionalRequirements: ['Profil ≥ 80%', 'Pièces financières minimales'],
    description: 'KYC Renforcé + profil ≥ 80% + pièces financières minimales',
  },
  {
    module: 'Appels d\'offres (soumission)',
    kycLevel: 'standard',
    additionalRequirements: ['Profil complet', 'Anti-doublon OK'],
    description: 'KYC Standard + profil complet + anti-doublon OK',
  },
  {
    module: 'Événements VIP',
    kycLevel: 'standard',
    additionalRequirements: ['Abonnement Or/Institutionnel'],
    description: 'KYC Standard + abonnement Or/Institutionnel',
  },
  {
    module: 'Data Hub exports',
    kycLevel: 'renforce',
    additionalRequirements: ['Abonnement Argent/Or/Institutionnel', 'Conformité OK'],
    description: 'Abonnement Argent/Or/Institutionnel + conformité OK',
  },
];

// Documents expirables
export const expirableDocuments = [
  'ID (date d\'expiration)',
  'RCCM / registre',
  'IDU / fiscal',
  'Agrément / licence',
  'Certifications qualité/sanitaire',
  'Assurances',
  'Attestation fiscale',
  'Attestation CNPS',
  'Mandats (PV bureau)',
];


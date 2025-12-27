// Types étendus pour USER-360 et workflows

export interface Affiliation {
  id: string;
  type: 'federation' | 'cooperative' | 'none';
  nom: string;
  dateAffiliation: string;
  dateFin?: string;
}

export interface Abonnement {
  id: string;
  plan: 'basic' | 'silver' | 'gold' | 'federation';
  dateDebut: string;
  dateFin?: string;
  statut: 'actif' | 'suspendu' | 'expire' | 'annule';
  prix: number;
  modules: string[];
}

export interface ModuleDroit {
  module: 'incubateur' | 'marketplace' | 'made_in_ci' | 'ao' | 'financement' | 'formation' | 'evenements' | 'data_hub';
  acces: boolean;
  quotas?: {
    max?: number;
    utilise?: number;
  };
  restrictions?: string[];
}

export interface Badge {
  type: 'certif' | 'made_in_ci' | 'market_ready' | 'kyc_verified';
  libelle: string;
  dateObtention: string;
  dateExpiration?: string;
  statut: 'actif' | 'expire' | 'revoke';
}

export interface Transaction {
  id: string;
  type: 'commande' | 'paiement' | 'remboursement' | 'abonnement';
  module: string;
  montant?: number;
  date: string;
  statut: string;
  reference: string;
}

export interface Contenu {
  id: string;
  type: 'annonce' | 'ao' | 'projet' | 'dossier' | 'cours' | 'evenement';
  module: string;
  titre: string;
  dateCreation: string;
  statut: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  acteur: {
    type: 'user' | 'admin' | 'partner';
    id: string;
    nom: string;
    role?: string;
  };
  module: string;
  action: string;
  objetType: string;
  objetId: string;
  avant?: Record<string, unknown>;
  apres?: Record<string, unknown>;
  resultat: 'success' | 'failed';
  motif?: string;
  ip?: string;
}

export interface Sanction {
  id: string;
  module: string;
  type: 'bloquer_publication' | 'bloquer_ao' | 'bloquer_finance' | 'bloquer_payouts' | 'bloquer_exports' | 'bloquer_messagerie' | 'bloquer_evenements';
  dateDebut: string;
  dateFin?: string;
  motif: string;
  statut: 'actif' | 'expire' | 'annule';
}

export interface User360Data {
  // Identité & contacts
  identite: {
    nom: string;
    prenom?: string;
    email: string;
    telephone?: string;
    dateNaissance?: string;
    lieuNaissance?: string;
  };
  
  // Localisation
  localisation: {
    region?: string;
    ville?: string;
    adresse?: string;
    codePostal?: string;
  };
  
  // Filière/activité/métier
  secteur: {
    filiere?: string;
    activite?: string;
    metier?: string;
  };
  
  // Affiliations
  affiliations: Affiliation[];
  affiliationActuelle?: Affiliation;
  
  // Abonnement
  abonnementActuel?: Abonnement;
  historiqueAbonnements: Abonnement[];
  
  // Modules & droits
  modulesDroits: ModuleDroit[];
  
  // Badges
  badges: Badge[];
  
  // Contenus & transactions
  contenus: Contenu[];
  transactions: Transaction[];
  
  // Historique
  historique: AuditEvent[];
  
  // Sanctions
  sanctions: Sanction[];
}


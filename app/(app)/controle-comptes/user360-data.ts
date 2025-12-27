import type { User360Data } from './types';

// Données mock pour USER-360
export const mockUser360Data: Record<string, User360Data> = {
  'E1': {
    identite: {
      nom: 'Ivoire Tech Solutions',
      email: 'contact@ivoiretech.ci',
      telephone: '+225 27 22 00 01',
    },
    localisation: {
      region: 'Abidjan',
      ville: 'Cocody',
      adresse: 'Boulevard de la République, Cocody',
    },
    secteur: {
      filiere: 'Numérique & Tech',
      activite: 'Développement logiciel',
      metier: 'Ingénieur logiciel',
    },
    affiliations: [
      {
        id: 'aff-001',
        type: 'federation',
        nom: 'Fédération Tech & Innovation',
        dateAffiliation: '2021-08-01',
      },
    ],
    affiliationActuelle: {
      id: 'aff-001',
      type: 'federation',
      nom: 'Fédération Tech & Innovation',
      dateAffiliation: '2021-08-01',
    },
    abonnementActuel: {
      id: 'sub-001',
      plan: 'gold',
      dateDebut: '2024-01-01',
      statut: 'actif',
      prix: 10000,
      modules: ['marketplace', 'ao', 'formation', 'incubateur'],
    },
    historiqueAbonnements: [
      {
        id: 'sub-001',
        plan: 'gold',
        dateDebut: '2024-01-01',
        statut: 'actif',
        prix: 10000,
        modules: ['marketplace', 'ao', 'formation', 'incubateur'],
      },
      {
        id: 'sub-002',
        plan: 'silver',
        dateDebut: '2023-01-01',
        dateFin: '2023-12-31',
        statut: 'expire',
        prix: 5000,
        modules: ['marketplace', 'formation'],
      },
    ],
    modulesDroits: [
      {
        module: 'marketplace',
        acces: true,
        quotas: { max: 100, utilise: 45 },
      },
      {
        module: 'ao',
        acces: true,
        quotas: { max: 50, utilise: 12 },
      },
      {
        module: 'formation',
        acces: true,
      },
      {
        module: 'incubateur',
        acces: true,
      },
      {
        module: 'financement',
        acces: false,
      },
    ],
    badges: [
      {
        type: 'kyc_verified',
        libelle: 'KYC Vérifié',
        dateObtention: '2023-05-10',
        statut: 'actif',
      },
      {
        type: 'market_ready',
        libelle: 'Market Ready',
        dateObtention: '2023-08-15',
        statut: 'actif',
      },
    ],
    contenus: [
      {
        id: 'cont-001',
        type: 'annonce',
        module: 'marketplace',
        titre: 'Service de développement web sur mesure',
        dateCreation: '2024-11-15',
        statut: 'actif',
      },
      {
        id: 'cont-002',
        type: 'ao',
        module: 'ao',
        titre: 'Soumission AO-2024-089',
        dateCreation: '2024-12-10',
        statut: 'en_attente',
      },
    ],
    transactions: [
      {
        id: 'trans-001',
        type: 'abonnement',
        module: 'system',
        montant: 10000,
        date: '2024-01-01',
        statut: 'complete',
        reference: 'SUB-2024-001',
      },
      {
        id: 'trans-002',
        type: 'commande',
        module: 'marketplace',
        montant: 150000,
        date: '2024-11-20',
        statut: 'complete',
        reference: 'CMD-2024-4521',
      },
    ],
    historique: [
      {
        id: 'audit-001',
        timestamp: '2024-12-20T10:30:00Z',
        acteur: {
          type: 'admin',
          id: 'ADM-001',
          nom: 'Jean Kouassi',
          role: 'super_admin',
        },
        module: 'controle_comptes',
        action: 'changer_abonnement',
        objetType: 'compte',
        objetId: 'E1',
        avant: { plan: 'silver' },
        apres: { plan: 'gold' },
        resultat: 'success',
        motif: 'Upgrade demandé par le client',
      },
      {
        id: 'audit-002',
        timestamp: '2024-11-15T14:20:00Z',
        acteur: {
          type: 'user',
          id: 'E1',
          nom: 'Ivoire Tech Solutions',
        },
        module: 'marketplace',
        action: 'creer_annonce',
        objetType: 'annonce',
        objetId: 'cont-001',
        resultat: 'success',
      },
    ],
    sanctions: [],
  },
  'I1': {
    identite: {
      nom: 'Koffi',
      prenom: 'Assouan',
      email: 'k.assouan@gmail.com',
      telephone: '+225 05 00 00 01',
    },
    localisation: {
      region: 'Abidjan',
      ville: 'Yopougon',
    },
    secteur: {
      activite: 'Consulting',
      metier: 'Consultant',
    },
    affiliations: [],
    abonnementActuel: {
      id: 'sub-003',
      plan: 'basic',
      dateDebut: '2023-05-10',
      statut: 'actif',
      prix: 0,
      modules: [],
    },
    historiqueAbonnements: [
      {
        id: 'sub-003',
        plan: 'basic',
        dateDebut: '2023-05-10',
        statut: 'actif',
        prix: 0,
        modules: [],
      },
    ],
    modulesDroits: [
      {
        module: 'marketplace',
        acces: false,
        restrictions: ['Abonnement requis'],
      },
      {
        module: 'formation',
        acces: true,
      },
    ],
    badges: [
      {
        type: 'kyc_verified',
        libelle: 'KYC Vérifié',
        dateObtention: '2023-05-15',
        statut: 'actif',
      },
    ],
    contenus: [],
    transactions: [],
    historique: [
      {
        id: 'audit-003',
        timestamp: '2023-05-10T09:00:00Z',
        acteur: {
          type: 'user',
          id: 'I1',
          nom: 'Koffi Assouan',
        },
        module: 'system',
        action: 'creer_compte',
        objetType: 'compte',
        objetId: 'I1',
        resultat: 'success',
      },
    ],
    sanctions: [],
  },
};

// Fonction helper pour obtenir les données USER-360
export const getUser360Data = (compteId: string): User360Data | null => {
  return mockUser360Data[compteId] || null;
};


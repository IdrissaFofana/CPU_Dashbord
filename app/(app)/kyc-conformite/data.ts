// Types pour KYC & Conformité

export type KYCStatus = 'en_attente' | 'en_revue' | 'approuve' | 'rejete' | 'suspendu';
export type KYCType = 'individuel' | 'entreprise' | 'association' | 'institutionnel';
export type DocumentType = 'cni' | 'passeport' | 'permis_conduire' | 'extrait_naissance' | 'kbis' | 'statuts' | 'attestation_fiscale' | 'rib' | 'autre';
export type ConformiteType = 'rgpd' | 'anti_blanchiment' | 'kyc' | 'sanctions' | 'pep' | 'autre';

export interface KYCDocument {
  id: string;
  type: DocumentType;
  nom: string;
  url: string;
  dateUpload: string;
  statut: 'valide' | 'invalide' | 'en_attente' | 'expire';
  commentaires?: string;
  verifiePar?: string;
  dateVerification?: string;
}

export interface KYCRequest {
  id: string;
  compteId: string;
  compteCode: string;
  compteNom: string;
  compteEmail: string;
  type: KYCType;
  statut: KYCStatus;
  niveau: 'minimum' | 'standard' | 'renforce';
  dateSoumission: string;
  dateDerniereModification: string;
  documents: KYCDocument[];
  conformite: {
    rgpd: boolean;
    antiBlanchiment: boolean;
    sanctions: boolean;
    pep: boolean;
    score: number; // 0-100
  };
  commentaires?: string;
  traitePar?: string;
  dateTraitement?: string;
  motifRejet?: string;
  priorite: 'basse' | 'normale' | 'haute' | 'critique';
  region?: string;
  secteur?: string;
}

export interface ConformiteCheck {
  id: string;
  compteId: string;
  type: ConformiteType;
  statut: 'conforme' | 'non_conforme' | 'en_attente' | 'expire';
  dateVerification: string;
  dateExpiration?: string;
  resultat: string;
  documents?: string[];
  verifiePar: string;
}

// Données mock
export const mockKYCRequests: KYCRequest[] = [
  {
    id: 'KYC-001',
    compteId: 'E1',
    compteCode: 'CPU-2024-00158',
    compteNom: 'Jean Kouassi',
    compteEmail: 'contact@techivoire.ci',
    type: 'entreprise',
    statut: 'en_attente',
    niveau: 'renforce',
    dateSoumission: '2024-12-15',
    dateDerniereModification: '2024-12-20',
    priorite: 'haute',
    region: 'LAGUNES',
    secteur: 'Technologie',
    documents: [
      {
        id: 'DOC-001',
        type: 'kbis',
        nom: 'Extrait Kbis - TechIvoire.pdf',
        url: '/documents/kbis-techivoire.pdf',
        dateUpload: '2024-12-15',
        statut: 'valide',
        verifiePar: 'Admin KYC',
        dateVerification: '2024-12-16',
      },
      {
        id: 'DOC-002',
        type: 'rib',
        nom: 'RIB - Banque Atlantique.pdf',
        url: '/documents/rib-techivoire.pdf',
        dateUpload: '2024-12-15',
        statut: 'en_attente',
      },
      {
        id: 'DOC-003',
        type: 'attestation_fiscale',
        nom: 'Attestation fiscale 2024.pdf',
        url: '/documents/attestation-fiscale.pdf',
        dateUpload: '2024-12-18',
        statut: 'valide',
        verifiePar: 'Admin KYC',
        dateVerification: '2024-12-19',
      },
    ],
    conformite: {
      rgpd: true,
      antiBlanchiment: true,
      sanctions: false,
      pep: false,
      score: 85,
    },
  },
  {
    id: 'KYC-002',
    compteId: 'I1',
    compteCode: 'CPU-2024-00078',
    compteNom: 'Jean-Paul Bamba',
    compteEmail: 'jpbamba@outlook.com',
    type: 'individuel',
    statut: 'en_revue',
    niveau: 'standard',
    dateSoumission: '2024-12-10',
    dateDerniereModification: '2024-12-19',
    priorite: 'normale',
    region: 'LACS',
    documents: [
      {
        id: 'DOC-004',
        type: 'cni',
        nom: 'CNI - Jean-Paul Bamba.pdf',
        url: '/documents/cni-bamba.pdf',
        dateUpload: '2024-12-10',
        statut: 'valide',
        verifiePar: 'Admin KYC',
        dateVerification: '2024-12-11',
      },
      {
        id: 'DOC-005',
        type: 'rib',
        nom: 'RIB - BICICI.pdf',
        url: '/documents/rib-bamba.pdf',
        dateUpload: '2024-12-10',
        statut: 'invalide',
        commentaires: 'RIB illisible, demande de nouveau document',
        verifiePar: 'Admin KYC',
        dateVerification: '2024-12-12',
      },
    ],
    conformite: {
      rgpd: true,
      antiBlanchiment: true,
      sanctions: false,
      pep: false,
      score: 70,
    },
    commentaires: 'En attente de nouveau RIB',
  },
  {
    id: 'KYC-003',
    compteId: 'A1',
    compteCode: 'CPU-2024-00301',
    compteNom: 'Coopérative Cacao Excellence',
    compteEmail: 'coop.cacao@gmail.com',
    type: 'association',
    statut: 'approuve',
    niveau: 'renforce',
    dateSoumission: '2024-11-20',
    dateDerniereModification: '2024-12-01',
    dateTraitement: '2024-12-01',
    traitePar: 'Marie Bamba',
    priorite: 'normale',
    region: 'HAUT-SASSANDRA',
    secteur: 'Agriculture',
    documents: [
      {
        id: 'DOC-006',
        type: 'statuts',
        nom: 'Statuts - Coopérative Cacao.pdf',
        url: '/documents/statuts-cooperative.pdf',
        dateUpload: '2024-11-20',
        statut: 'valide',
        verifiePar: 'Marie Bamba',
        dateVerification: '2024-11-25',
      },
      {
        id: 'DOC-007',
        type: 'kbis',
        nom: 'Extrait Kbis - Coopérative.pdf',
        url: '/documents/kbis-cooperative.pdf',
        dateUpload: '2024-11-20',
        statut: 'valide',
        verifiePar: 'Marie Bamba',
        dateVerification: '2024-11-25',
      },
    ],
    conformite: {
      rgpd: true,
      antiBlanchiment: true,
      sanctions: false,
      pep: false,
      score: 95,
    },
  },
  {
    id: 'KYC-004',
    compteId: 'E2',
    compteCode: 'CPU-2024-00189',
    compteNom: 'Konan Yao',
    compteEmail: 'contact@agriplus.ci',
    type: 'entreprise',
    statut: 'rejete',
    niveau: 'standard',
    dateSoumission: '2024-12-05',
    dateDerniereModification: '2024-12-12',
    dateTraitement: '2024-12-12',
    traitePar: 'Paul Yao',
    priorite: 'haute',
    region: 'VALLÉE DU BANDAMA',
    secteur: 'Agriculture',
    documents: [
      {
        id: 'DOC-008',
        type: 'kbis',
        nom: 'Extrait Kbis - AgriPlus.pdf',
        url: '/documents/kbis-agriplus.pdf',
        dateUpload: '2024-12-05',
        statut: 'invalide',
        commentaires: 'Document expiré',
        verifiePar: 'Paul Yao',
        dateVerification: '2024-12-10',
      },
    ],
    conformite: {
      rgpd: false,
      antiBlanchiment: true,
      sanctions: true,
      pep: false,
      score: 30,
    },
    motifRejet: 'Document expiré et sanctions détectées',
  },
  {
    id: 'KYC-005',
    compteId: 'I2',
    compteCode: 'CPU-2024-00245',
    compteNom: 'Awa Diallo',
    compteEmail: 'awa@boutiqueawa.ci',
    type: 'individuel',
    statut: 'en_attente',
    niveau: 'minimum',
    dateSoumission: '2024-12-18',
    dateDerniereModification: '2024-12-18',
    priorite: 'basse',
    region: 'HAUT-SASSANDRA',
    documents: [
      {
        id: 'DOC-009',
        type: 'cni',
        nom: 'CNI - Awa Diallo.pdf',
        url: '/documents/cni-diallo.pdf',
        dateUpload: '2024-12-18',
        statut: 'en_attente',
      },
    ],
    conformite: {
      rgpd: true,
      antiBlanchiment: false,
      sanctions: false,
      pep: false,
      score: 50,
    },
  },
];

export const kycStats = {
  total: mockKYCRequests.length,
  enAttente: mockKYCRequests.filter(r => r.statut === 'en_attente').length,
  enRevue: mockKYCRequests.filter(r => r.statut === 'en_revue').length,
  approuve: mockKYCRequests.filter(r => r.statut === 'approuve').length,
  rejete: mockKYCRequests.filter(r => r.statut === 'rejete').length,
  suspendu: mockKYCRequests.filter(r => r.statut === 'suspendu').length,
  prioriteHaute: mockKYCRequests.filter(r => r.priorite === 'haute' || r.priorite === 'critique').length,
  moyenneScore: Math.round(
    mockKYCRequests.reduce((acc, r) => acc + r.conformite.score, 0) / mockKYCRequests.length
  ),
};


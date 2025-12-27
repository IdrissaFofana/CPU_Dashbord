/**
 * Types pour le versioning et l'historique des référentiels
 */

export interface ReferentielVersion {
  id: string;
  referentielId: string;
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
  version: number;
  data: Record<string, any>;
  createdAt: string;
  createdBy: string;
  motif?: string;
}

export interface ReferentielHistory {
  id: string;
  referentielId: string;
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
  action: 'create' | 'update' | 'delete' | 'restore' | 'activate' | 'deactivate';
  actor: string;
  actorRole: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
  motif?: string;
  requiresApproval: boolean;
  approvedBy?: string;
  approvedAt?: string;
  timestamp: string;
  ip?: string;
  userAgent?: string;
}

export interface ReferentielChangeRequest {
  id: string;
  referentielId: string;
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
  changes: Record<string, { before: any; after: any }>;
  motif: string;
  requiresApproval: boolean;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  requestedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionMotif?: string;
}


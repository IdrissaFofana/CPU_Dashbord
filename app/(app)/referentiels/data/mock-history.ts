/**
 * Données mock pour l'historique et le versioning
 */

import { ReferentielHistory, ReferentielVersion, ReferentielChangeRequest } from '../types';

export const mockHistory: ReferentielHistory[] = [
  {
    id: 'hist-1',
    referentielId: '1',
    referentielType: 'region',
    action: 'create',
    actor: 'admin@cpu-pme.ci',
    actorRole: 'Super Admin',
    after: { code: 'ABJ', libelle: 'Abidjan' },
    motif: 'Création initiale',
    requiresApproval: false,
    timestamp: '2024-01-01T10:00:00Z',
    ip: '192.168.1.1',
    userAgent: 'Mozilla/5.0',
  },
  {
    id: 'hist-2',
    referentielId: '1',
    referentielType: 'region',
    action: 'update',
    actor: 'admin@cpu-pme.ci',
    actorRole: 'Super Admin',
    before: { population: 5000000 },
    after: { population: 5616633 },
    motif: 'Mise à jour de la population',
    requiresApproval: false,
    timestamp: '2024-06-15T14:30:00Z',
    ip: '192.168.1.1',
    userAgent: 'Mozilla/5.0',
  },
  {
    id: 'hist-3',
    referentielId: '2',
    referentielType: 'secteur',
    action: 'create',
    actor: 'user@cpu-pme.ci',
    actorRole: 'Admin',
    after: { code: 'AGR', libelle: 'Agriculture & Élevage' },
    motif: 'Ajout nouveau secteur',
    requiresApproval: true,
    approvedBy: 'superadmin@cpu-pme.ci',
    approvedAt: '2024-01-02T09:00:00Z',
    timestamp: '2024-01-01T16:00:00Z',
    ip: '192.168.1.2',
    userAgent: 'Mozilla/5.0',
  },
];

export const mockVersions: ReferentielVersion[] = [
  {
    id: 'ver-1',
    referentielId: '1',
    referentielType: 'region',
    version: 1,
    data: { code: 'ABJ', libelle: 'Abidjan', population: 5000000 },
    createdAt: '2024-01-01T10:00:00Z',
    createdBy: 'admin@cpu-pme.ci',
    motif: 'Version initiale',
  },
  {
    id: 'ver-2',
    referentielId: '1',
    referentielType: 'region',
    version: 2,
    data: { code: 'ABJ', libelle: 'Abidjan', population: 5616633 },
    createdAt: '2024-06-15T14:30:00Z',
    createdBy: 'admin@cpu-pme.ci',
    motif: 'Mise à jour population',
  },
];

export const mockChangeRequests: ReferentielChangeRequest[] = [
  {
    id: 'req-1',
    referentielId: '1',
    referentielType: 'region',
    changes: {
      population: { before: 5616633, after: 6000000 },
    },
    motif: 'Mise à jour suite au recensement 2024',
    requiresApproval: true,
    status: 'pending',
    requestedBy: 'admin@cpu-pme.ci',
    requestedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 'req-2',
    referentielId: '2',
    referentielType: 'secteur',
    changes: {
      libelle: { before: 'Agriculture & Élevage', after: 'Agriculture, Élevage & Pêche' },
    },
    motif: 'Extension du secteur',
    requiresApproval: true,
    status: 'approved',
    requestedBy: 'user@cpu-pme.ci',
    requestedAt: '2024-11-15T14:00:00Z',
    approvedBy: 'superadmin@cpu-pme.ci',
    approvedAt: '2024-11-16T09:00:00Z',
  },
];

/**
 * Obtenir l'historique d'un référentiel
 */
export function getHistoryForReferentiel(
  referentielId: string,
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'
): ReferentielHistory[] {
  return mockHistory.filter(
    h => h.referentielId === referentielId && h.referentielType === referentielType
  );
}

/**
 * Obtenir les versions d'un référentiel
 */
export function getVersionsForReferentiel(
  referentielId: string,
  referentielType: 'region' | 'secteur' | 'typeMembre' | 'siteWeb'
): ReferentielVersion[] {
  return mockVersions.filter(
    v => v.referentielId === referentielId && v.referentielType === referentielType
  );
}

/**
 * Obtenir les demandes de changement en attente
 */
export function getPendingChangeRequests(): ReferentielChangeRequest[] {
  return mockChangeRequests.filter(r => r.status === 'pending');
}


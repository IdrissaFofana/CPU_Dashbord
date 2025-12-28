import { axiosMockInstance } from '@/lib/axios.instance';
import type { User360Data } from '@/app/(app)/controle-comptes/types';
import type { WorkflowData } from '@/components/controle-comptes';

// Types pour les réponses API
export interface CompteResponse {
  data: any; // Type à définir selon votre backend
}

export interface User360Response {
  data: User360Data;
}

export interface WorkflowResponse {
  data: {
    id: string;
    status: 'pending' | 'approved' | 'rejected';
    requiresApproval?: boolean;
  };
}

const comptesService = {
  /**
   * Récupérer tous les comptes avec filtres optionnels
   */
  async getAll(params?: {
    type?: string;
    statut?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<CompteResponse> {
    const response = await axiosMockInstance.get<CompteResponse>('/comptes', { params });
    return response.data;
  },

  /**
   * Récupérer un compte par ID
   */
  async getById(id: string): Promise<CompteResponse> {
    const response = await axiosMockInstance.get<CompteResponse>(`/comptes/${id}`);
    return response.data;
  },

  /**
   * Récupérer les données USER-360 d'un compte
   */
  async getUser360(id: string): Promise<User360Data> {
    const response = await axiosMockInstance.get<User360Response>(`/comptes/${id}/user360`);
    return response.data.data;
  },

  /**
   * Changer l'affiliation d'un compte
   */
  async changerAffiliation(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/changer-affiliation`,
      data
    );
    return response.data;
  },

  /**
   * Changer l'abonnement d'un compte
   */
  async changerAbonnement(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/changer-abonnement`,
      data
    );
    return response.data;
  },

  /**
   * Changer le statut d'un compte
   */
  async changerStatut(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/changer-statut`,
      data
    );
    return response.data;
  },

  /**
   * Bannir un compte (nécessite double-approbation)
   */
  async bannir(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/bannir`,
      data
    );
    return response.data;
  },

  /**
   * Appliquer une sanction sur un module
   */
  async sanctionnerModule(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/sanction-module`,
      data
    );
    return response.data;
  },

  /**
   * Fusionner deux comptes
   */
  async fusionnerDoublons(id: string, data: WorkflowData): Promise<WorkflowResponse> {
    const response = await axiosMockInstance.post<WorkflowResponse>(
      `/comptes/${id}/fusionner`,
      data
    );
    return response.data;
  },

  /**
   * Recalculer les droits et quotas d'un compte
   */
  async recalculerDroits(id: string): Promise<CompteResponse> {
    const response = await axiosMockInstance.post<CompteResponse>(
      `/comptes/${id}/recalculer-droits`
    );
    return response.data;
  },

  /**
   * Récupérer l'historique d'un compte
   */
  async getHistorique(id: string, params?: {
    module?: string;
    action?: string;
    dateDebut?: string;
    dateFin?: string;
  }): Promise<{ data: any[] }> {
    const response = await axiosMockInstance.get<{ data: any[] }>(
      `/comptes/${id}/historique`,
      { params }
    );
    return response.data;
  },
};

export default comptesService;


'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CreditCard,
  UserCheck,
  Ban,
  AlertCircle,
  Shield,
  Calendar,
  FileText,
  X,
  CheckCircle2,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export type WorkflowType =
  | 'changer_affiliation'
  | 'changer_abonnement'
  | 'changer_statut'
  | 'bannir'
  | 'sanction_module'
  | 'fusionner_doublons';

interface WorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflowType: WorkflowType;
  compteNom: string;
  compteId: string;
  onConfirm: (data: WorkflowData) => void;
  requireDoubleApproval?: boolean;
}

export interface WorkflowData {
  motif: string;
  dateEffective: string;
  notifications?: boolean;
  preuves?: string[];
  nouvelleAffiliation?: string;
  nouveauPlan?: string;
  nouveauStatut?: string;
  moduleSanction?: string;
  typeSanction?: string;
  dureeSanction?: string;
  compteCible?: string;
}

const workflowConfig: Record<
  WorkflowType,
  {
    title: string;
    icon: typeof Building2;
    description: string;
    fields: Array<{
      key: keyof WorkflowData;
      label: string;
      type: 'text' | 'textarea' | 'select' | 'date' | 'file' | 'checkbox';
      required: boolean;
      options?: Array<{ value: string; label: string }>;
    }>;
  }
> = {
  changer_affiliation: {
    title: 'Changer affiliation',
    icon: Building2,
    description: 'Modifier l\'affiliation du compte (coopérative/fédération)',
    fields: [
      {
        key: 'nouvelleAffiliation',
        label: 'Nouvelle affiliation',
        type: 'select',
        required: true,
        options: [
          { value: 'fed-001', label: 'Fédération Éleveurs CASA' },
          { value: 'fed-002', label: 'Fédération Cacao Côte d\'Ivoire' },
          { value: 'coop-001', label: 'Coopérative Bovins Nord' },
          { value: 'none', label: 'Aucune affiliation' },
        ],
      },
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
      {
        key: 'notifications',
        label: 'Envoyer des notifications',
        type: 'checkbox',
        required: false,
      },
    ],
  },
  changer_abonnement: {
    title: 'Changer abonnement',
    icon: CreditCard,
    description: 'Modifier le plan d\'abonnement (upgrade/downgrade/prolongation)',
    fields: [
      {
        key: 'nouveauPlan',
        label: 'Nouveau plan',
        type: 'select',
        required: true,
        options: [
          { value: 'basic', label: 'Basic (Inclus)' },
          { value: 'silver', label: 'Silver (5 000 FCFA/mois)' },
          { value: 'gold', label: 'Gold (10 000 FCFA/mois)' },
          { value: 'federation', label: 'Fédération (30 000 FCFA/mois)' },
        ],
      },
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
      {
        key: 'notifications',
        label: 'Recalculer les droits modules',
        type: 'checkbox',
        required: false,
      },
    ],
  },
  changer_statut: {
    title: 'Changer statut',
    icon: UserCheck,
    description: 'Modifier le statut du compte (Active/OnHold/Suspended/Banned/Closed)',
    fields: [
      {
        key: 'nouveauStatut',
        label: 'Nouveau statut',
        type: 'select',
        required: true,
        options: [
          { value: 'actif', label: 'Actif' },
          { value: 'on_hold', label: 'En attente (On Hold)' },
          { value: 'suspendu', label: 'Suspendu' },
          { value: 'banni', label: 'Banni' },
          { value: 'ferme', label: 'Fermé' },
        ],
      },
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
      {
        key: 'notifications',
        label: 'Envoyer des notifications',
        type: 'checkbox',
        required: false,
      },
    ],
  },
  bannir: {
    title: 'Bannir le compte',
    icon: Ban,
    description: 'Bannir définitivement le compte (nécessite double-approbation)',
    fields: [
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'preuves',
        label: 'Preuves (fichiers)',
        type: 'file',
        required: false,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
      {
        key: 'notifications',
        label: 'Envoyer des notifications',
        type: 'checkbox',
        required: false,
      },
    ],
  },
  sanction_module: {
    title: 'Sanction par module',
    icon: Shield,
    description: 'Appliquer une restriction granulaire sur un module spécifique',
    fields: [
      {
        key: 'moduleSanction',
        label: 'Module',
        type: 'select',
        required: true,
        options: [
          { value: 'marketplace', label: 'Marketplace' },
          { value: 'ao', label: 'Appels d\'Offres' },
          { value: 'financement', label: 'Financement' },
          { value: 'incubateur', label: 'Incubateur' },
          { value: 'formation', label: 'Formation' },
          { value: 'evenements', label: 'Événements' },
        ],
      },
      {
        key: 'typeSanction',
        label: 'Type de restriction',
        type: 'select',
        required: true,
        options: [
          { value: 'bloquer_publication', label: 'Bloquer publication' },
          { value: 'bloquer_ao', label: 'Bloquer AO' },
          { value: 'bloquer_finance', label: 'Bloquer financement' },
          { value: 'bloquer_payouts', label: 'Bloquer payouts' },
          { value: 'bloquer_exports', label: 'Bloquer exports' },
          { value: 'bloquer_messagerie', label: 'Bloquer messagerie' },
          { value: 'bloquer_evenements', label: 'Bloquer événements' },
        ],
      },
      {
        key: 'dureeSanction',
        label: 'Durée',
        type: 'select',
        required: true,
        options: [
          { value: '7j', label: '7 jours' },
          { value: '30j', label: '30 jours' },
          { value: '90j', label: '90 jours' },
          { value: 'permanent', label: 'Permanent' },
        ],
      },
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
    ],
  },
  fusionner_doublons: {
    title: 'Fusionner doublons',
    icon: User,
    description: 'Fusionner ce compte avec un autre compte similaire',
    fields: [
      {
        key: 'compteCible',
        label: 'Compte cible (ID ou email)',
        type: 'text',
        required: true,
      },
      {
        key: 'motif',
        label: 'Motif *',
        type: 'textarea',
        required: true,
      },
      {
        key: 'dateEffective',
        label: 'Date effective *',
        type: 'date',
        required: true,
      },
    ],
  },
};

export const WorkflowModal = ({
  isOpen,
  onClose,
  workflowType,
  compteNom,
  compteId,
  onConfirm,
  requireDoubleApproval = false,
}: WorkflowModalProps) => {
  const config = workflowConfig[workflowType];
  const Icon = config.icon;

  const [formData, setFormData] = useState<WorkflowData>({
    motif: '',
    dateEffective: new Date().toISOString().split('T')[0],
    notifications: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (key: keyof WorkflowData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    config.fields.forEach((field) => {
      if (field.required && !formData[field.key]) {
        newErrors[field.key] = 'Ce champ est obligatoire';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onConfirm(formData);
    onClose();
    setFormData({
      motif: '',
      dateEffective: new Date().toISOString().split('T')[0],
      notifications: false,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4 p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
            <Icon className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{config.title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{config.description}</p>
            <div className="mt-2">
              <Badge variant="outline" className="text-xs">
                {compteNom}
              </Badge>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Double approval warning */}
        {requireDoubleApproval && (
          <div className="mx-6 mt-4 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">Double-approbation requise</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                  Cette action nécessite l'approbation d'un second administrateur.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {config.fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  value={(formData[field.key] as string) || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  rows={4}
                  className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                    errors[field.key]
                      ? 'border-red-300 dark:border-red-700'
                      : 'border-slate-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
                  placeholder={`Saisir ${field.label.toLowerCase()}`}
                />
              ) : field.type === 'select' ? (
                <select
                  value={(formData[field.key] as string) || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                    errors[field.key]
                      ? 'border-red-300 dark:border-red-700'
                      : 'border-slate-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
                >
                  <option value="">Sélectionner...</option>
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'date' ? (
                <input
                  type="date"
                  value={(formData[field.key] as string) || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                    errors[field.key]
                      ? 'border-red-300 dark:border-red-700'
                      : 'border-slate-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
                />
              ) : field.type === 'checkbox' ? (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(formData[field.key] as boolean) || false}
                    onChange={(e) => handleChange(field.key, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Cocher pour activer</span>
                </label>
              ) : field.type === 'file' ? (
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).map((f) => f.name);
                      handleChange(field.key, files.join(', '));
                    }}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={(formData[field.key] as string) || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                    errors[field.key]
                      ? 'border-red-300 dark:border-red-700'
                      : 'border-slate-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
                  placeholder={`Saisir ${field.label.toLowerCase()}`}
                />
              )}
              {errors[field.key] && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field.key]}</p>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200 dark:border-slate-800">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {requireDoubleApproval ? 'Soumettre pour approbation' : 'Confirmer'}
          </Button>
        </div>
      </div>
    </div>
  );
};


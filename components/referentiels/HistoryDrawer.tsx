'use client';

import { useState } from 'react';
import { History, Clock, User, ArrowLeft, GitBranch, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { ReferentielHistory, ReferentielVersion } from '@/app/(app)/referentiels/types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ReferentielHistory[];
  versions: ReferentielVersion[];
  itemName: string;
}

export function HistoryDrawer({ isOpen, onClose, history, versions, itemName }: HistoryDrawerProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'versions'>('history');

  const getActionIcon = (action: ReferentielHistory['action']) => {
    switch (action) {
      case 'create':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'update':
        return <AlertCircle className="h-4 w-4 text-amber-500" />;
      case 'delete':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'restore':
        return <ArrowLeft className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-slate-500" />;
    }
  };

  const getActionLabel = (action: ReferentielHistory['action']) => {
    const labels = {
      create: 'Création',
      update: 'Modification',
      delete: 'Suppression',
      restore: 'Restauration',
      activate: 'Activation',
      deactivate: 'Désactivation',
    };
    return labels[action] || action;
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={`Historique - ${itemName}`} size="lg">
      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === 'history'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <History className="h-4 w-4 inline mr-2" />
            Historique ({history.length})
          </button>
          <button
            onClick={() => setActiveTab('versions')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === 'versions'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <GitBranch className="h-4 w-4 inline mr-2" />
            Versions ({versions.length})
          </button>
        </div>

        {/* Historique */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucun historique disponible</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">{getActionIcon(entry.action)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {getActionLabel(entry.action)}
                          </span>
                          {entry.requiresApproval && (
                            <Badge variant="outline" className="text-xs border-amber-200 text-amber-700">
                              Approbation requise
                            </Badge>
                          )}
                          {entry.approvedBy && (
                            <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-700">
                              Approuvé
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-2">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {entry.actor} ({entry.actorRole})
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(entry.timestamp).toLocaleString('fr-FR')}
                          </div>
                        </div>
                        {entry.motif && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                            <span className="font-medium">Motif:</span> {entry.motif}
                          </p>
                        )}
                        {entry.before && entry.after && (
                          <div className="mt-2 p-2 bg-slate-100 dark:bg-slate-900 rounded text-xs">
                            <p className="font-medium mb-1">Changements:</p>
                            <div className="space-y-1">
                              {Object.keys(entry.after).map((key) => {
                                const beforeValue = entry.before?.[key];
                                const afterValue = entry.after?.[key];
                                if (beforeValue !== afterValue) {
                                  return (
                                    <div key={key} className="flex gap-2">
                                      <span className="text-slate-500">{key}:</span>
                                      <span className="text-red-600 line-through">{String(beforeValue)}</span>
                                      <span className="text-emerald-600">→ {String(afterValue)}</span>
                                    </div>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Versions */}
        {activeTab === 'versions' && (
          <div className="space-y-4">
            {versions.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune version disponible</p>
              </div>
            ) : (
              <div className="space-y-3">
                {versions.map((version) => (
                  <div
                    key={version.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          Version {version.version}
                        </Badge>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(version.createdAt).toLocaleString('fr-FR')}
                        </span>
                      </div>
                      <Button variant="outline" size="sm">
                        Restaurer
                      </Button>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                      <span className="font-medium">Créé par:</span> {version.createdBy}
                    </div>
                    {version.motif && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-medium">Motif:</span> {version.motif}
                      </p>
                    )}
                    <div className="mt-3 p-2 bg-slate-100 dark:bg-slate-900 rounded text-xs">
                      <pre className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                        {JSON.stringify(version.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}


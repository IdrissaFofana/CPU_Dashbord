'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, User, AlertCircle } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { ReferentielChangeRequest } from '@/app/(app)/referentiels/types';

interface ApprovalRequestsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  requests: ReferentielChangeRequest[];
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, motif: string) => void;
}

export function ApprovalRequestsDrawer({
  isOpen,
  onClose,
  requests,
  onApprove,
  onReject,
}: ApprovalRequestsDrawerProps) {
  const [rejectMotif, setRejectMotif] = useState<Record<string, string>>({});
  const [showRejectForm, setShowRejectForm] = useState<string | null>(null);

  const pendingRequests = requests.filter(r => r.status === 'pending');

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Demandes d'approbation" size="lg">
      <div className="p-6 space-y-6">
        {pendingRequests.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50 text-emerald-500" />
            <p>Aucune demande en attente d'approbation</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs border-amber-200 text-amber-700">
                        <Clock className="h-3 w-3 mr-1" />
                        En attente
                      </Badge>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(request.requestedAt).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-1">
                      {request.referentielType} - {request.referentielId}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <User className="h-3 w-3" />
                      Demandé par: {request.requestedBy}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
                      <span className="font-medium">Motif:</span> {request.motif}
                    </p>
                    {Object.keys(request.changes).length > 0 && (
                      <div className="p-3 bg-slate-100 dark:bg-slate-900 rounded text-xs mb-3">
                        <p className="font-medium mb-2">Changements proposés:</p>
                        {Object.entries(request.changes).map(([key, change]) => (
                          <div key={key} className="flex gap-2 mb-1">
                            <span className="text-slate-500">{key}:</span>
                            <span className="text-red-600 line-through">{String(change.before)}</span>
                            <span className="text-emerald-600">→ {String(change.after)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {showRejectForm === request.id ? (
                  <div className="space-y-3 mt-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <div>
                      <label className="block text-sm font-medium text-red-700 dark:text-red-300 mb-2">
                        Motif de rejet <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={rejectMotif[request.id] || ''}
                        onChange={(e) =>
                          setRejectMotif(prev => ({ ...prev, [request.id]: e.target.value }))
                        }
                        placeholder="Indiquez le motif du rejet..."
                        rows={3}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-red-300 dark:border-red-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (rejectMotif[request.id]?.trim()) {
                            onReject(request.id, rejectMotif[request.id]);
                            setShowRejectForm(null);
                            setRejectMotif(prev => {
                              const newMotif = { ...prev };
                              delete newMotif[request.id];
                              return newMotif;
                            });
                          }
                        }}
                        disabled={!rejectMotif[request.id]?.trim()}
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        Rejeter
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowRejectForm(null);
                          setRejectMotif(prev => {
                            const newMotif = { ...prev };
                            delete newMotif[request.id];
                            return newMotif;
                          });
                        }}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onApprove(request.id)}
                      className="flex-1"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Approuver
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowRejectForm(request.id)}
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="h-3 w-3 mr-1" />
                      Rejeter
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}


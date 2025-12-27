'use client';

import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Briefcase,
  Award,
  CreditCard,
  Shield,
  FileText,
  ShoppingCart,
  Calendar,
  History,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import type { User360Data } from '@/app/(app)/controle-comptes/types';

interface User360Props {
  isOpen: boolean;
  onClose: () => void;
  compteId: string;
  data: User360Data;
}

type TabType = 'identite' | 'contenus' | 'transactions' | 'historique' | 'sanctions';

const tabs: { id: TabType; label: string; icon: typeof User }[] = [
  { id: 'identite', label: 'Identité & Droits', icon: User },
  { id: 'contenus', label: 'Contenus', icon: FileText },
  { id: 'transactions', label: 'Transactions', icon: ShoppingCart },
  { id: 'historique', label: 'Historique', icon: History },
  { id: 'sanctions', label: 'Sanctions', icon: AlertTriangle },
];

export const User360 = ({ isOpen, onClose, compteId, data }: User360Props) => {
  const [activeTab, setActiveTab] = useState<TabType>('identite');

  const getStatusBadge = (statut: string) => {
    const config: Record<string, { icon: typeof CheckCircle2; label: string; class: string }> = {
      actif: {
        icon: CheckCircle2,
        label: 'Actif',
        class: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400',
      },
      expire: {
        icon: XCircle,
        label: 'Expiré',
        class: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
      },
      suspendu: {
        icon: AlertTriangle,
        label: 'Suspendu',
        class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
      },
      en_attente: {
        icon: Clock,
        label: 'En attente',
        class: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
      },
    };
    const { icon: Icon, label, class: className } = config[statut] || config.actif;
    return (
      <Badge variant="outline" className={`text-xs ${className}`}>
        <Icon className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    );
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="USER-360" size="xl" resizable={true}>
      <div className="flex flex-col h-full">
        {/* Onglets */}
        <div className="border-b border-slate-200 dark:border-slate-800 px-6">
          <nav className="flex gap-4 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-3 px-2 border-b-2 whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'identite' && (
            <div className="space-y-6">
              {/* Identité & Contacts */}
              <section className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Identité & Contacts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <User className="h-5 w-5 text-slate-400" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Nom complet</span>
                    </div>
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {data.identite.prenom} {data.identite.nom}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <Mail className="h-5 w-5 text-slate-400" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
                    </div>
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{data.identite.email}</p>
                  </div>
                  {data.identite.telephone && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-3 mb-3">
                        <Phone className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Téléphone</span>
                      </div>
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{data.identite.telephone}</p>
                    </div>
                  )}
                  {data.localisation.ville && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-3 mb-3">
                        <MapPin className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Localisation</span>
                      </div>
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {data.localisation.ville}
                        {data.localisation.region && `, ${data.localisation.region}`}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Filière/Activité/Métier */}
              {data.secteur.filiere && (
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Secteur d'activité</h3>
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {data.secteur.filiere && (
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">Filière</span>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{data.secteur.filiere}</p>
                        </div>
                      )}
                      {data.secteur.activite && (
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">Activité</span>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{data.secteur.activite}</p>
                        </div>
                      )}
                      {data.secteur.metier && (
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">Métier</span>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{data.secteur.metier}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* Affiliation actuelle */}
              {data.affiliationActuelle && (
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Affiliation actuelle</h3>
                  <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {data.affiliationActuelle.nom}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Depuis {new Date(data.affiliationActuelle.dateAffiliation).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                        {data.affiliationActuelle.type === 'federation' ? 'Fédération' : 'Coopérative'}
                      </Badge>
                    </div>
                  </div>
                </section>
              )}

              {/* Abonnement actuel */}
              {data.abonnementActuel && (
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Abonnement actuel</h3>
                  <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 capitalize">
                            Plan {data.abonnementActuel.plan}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {data.abonnementActuel.prix.toLocaleString('fr-FR')} FCFA/mois
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(data.abonnementActuel.statut)}
                    </div>
                    {data.abonnementActuel.modules.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Modules inclus :</p>
                        <div className="flex flex-wrap gap-2">
                          {data.abonnementActuel.modules.map((module) => (
                            <Badge key={module} variant="outline" className="text-xs">
                              {module}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Modules & Droits */}
              <section className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Modules & Droits</h3>
                <div className="space-y-2">
                  {data.modulesDroits.map((droit) => (
                    <div
                      key={droit.module}
                      className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Shield className={`h-5 w-5 ${droit.acces ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 capitalize">
                              {droit.module.replace('_', ' ')}
                            </p>
                            {droit.quotas && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {droit.quotas.utilise || 0} / {droit.quotas.max || '∞'} utilisés
                              </p>
                            )}
                          </div>
                        </div>
                        {droit.acces ? (
                          <Badge variant="outline" className="text-xs border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400">
                            Accès autorisé
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            Accès refusé
                          </Badge>
                        )}
                      </div>
                      {droit.restrictions && droit.restrictions.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                          <p className="text-xs text-amber-600 dark:text-amber-400">Restrictions : {droit.restrictions.join(', ')}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Badges */}
              {data.badges.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Badges & Certifications</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.badges.map((badge) => (
                      <div
                        key={badge.type}
                        className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Award className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            <div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{badge.libelle}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Obtenu le {new Date(badge.dateObtention).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                          </div>
                          {getStatusBadge(badge.statut)}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'contenus' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Contenus & Activités</h3>
              {data.contenus.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun contenu trouvé</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.contenus.map((contenu) => (
                    <div
                      key={contenu.id}
                      className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">{contenu.module}</Badge>
                            <Badge variant="outline" className="text-xs">{contenu.type}</Badge>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{contenu.titre}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {new Date(contenu.dateCreation).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(contenu.statut)}
                          <Button variant="outline" size="sm">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Transactions</h3>
              {data.transactions.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune transaction trouvée</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">{transaction.module}</Badge>
                            <Badge variant="outline" className="text-xs">{transaction.type}</Badge>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {transaction.reference}
                          </p>
                          {transaction.montant && (
                            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                              {transaction.montant.toLocaleString('fr-FR')} FCFA
                            </p>
                          )}
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {new Date(transaction.date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        {getStatusBadge(transaction.statut)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'historique' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Historique complet</h3>
              {data.historique.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun historique trouvé</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {data.historique.map((event) => (
                    <div
                      key={event.id}
                      className="relative pl-8 pb-4 border-l-2 border-slate-200 dark:border-slate-700 last:border-l-0"
                    >
                      <div className="absolute left-0 top-0 -translate-x-1/2">
                        <div
                          className={`h-4 w-4 rounded-full border-2 ${
                            event.resultat === 'success'
                              ? 'bg-emerald-500 border-emerald-600'
                              : 'bg-red-500 border-red-600'
                          }`}
                        />
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {event.action} - {event.objetType}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Par {event.acteur.nom} ({event.acteur.type}) • {event.module}
                            </p>
                          </div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date(event.timestamp).toLocaleString('fr-FR')}
                          </span>
                        </div>
                        {event.motif && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 italic">Motif : {event.motif}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sanctions' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Sanctions actives</h3>
              {data.sanctions.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune sanction active</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.sanctions.map((sanction) => (
                    <div
                      key={sanction.id}
                      className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">{sanction.module}</Badge>
                            <Badge variant="outline" className="text-xs">{sanction.type.replace('_', ' ')}</Badge>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{sanction.motif}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Depuis le {new Date(sanction.dateDebut).toLocaleDateString('fr-FR')}
                            {sanction.dateFin && ` jusqu'au ${new Date(sanction.dateFin).toLocaleDateString('fr-FR')}`}
                          </p>
                        </div>
                        {getStatusBadge(sanction.statut)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};


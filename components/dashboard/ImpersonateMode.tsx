'use client';

import { useState } from 'react';
import { User, X, AlertTriangle, Clock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Drawer } from '@/components/ui/Drawer';

interface ImpersonateModeProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (userId: string, motif: string) => void;
  currentUser: {
    id: string;
    name: string;
    role: string;
  };
}

export const ImpersonateMode = ({ isOpen, onClose, onStart, currentUser }: ImpersonateModeProps) => {
  const [userId, setUserId] = useState('');
  const [motif, setMotif] = useState('');
  const [errors, setErrors] = useState<{ userId?: string; motif?: string }>({});

  const handleStart = () => {
    const newErrors: { userId?: string; motif?: string } = {};
    if (!userId.trim()) {
      newErrors.userId = 'L\'ID ou email est obligatoire';
    }
    if (!motif.trim()) {
      newErrors.motif = 'Le motif est obligatoire';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onStart(userId, motif);
    setUserId('');
    setMotif('');
    setErrors({});
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Mode Impersonate / Voir comme..." size="md">
      <div className="p-6 space-y-6">
        {/* Avertissement */}
        <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">Mode Impersonate</p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                Vous allez voir la plateforme comme si vous étiez cet utilisateur. Cette action sera journalisée dans l'audit log.
              </p>
            </div>
          </div>
        </div>

        {/* Utilisateur actuel */}
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <User className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Vous êtes connecté en tant que</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser.name} ({currentUser.role})</p>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ID utilisateur ou email *
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                if (errors.userId) setErrors((prev) => ({ ...prev, userId: undefined }));
              }}
              placeholder="Ex: user-123 ou user@example.com"
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                errors.userId ? 'border-red-300 dark:border-red-700' : 'border-slate-200 dark:border-slate-700'
              } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
            />
            {errors.userId && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.userId}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Motif * <span className="text-xs text-slate-500">(obligatoire pour audit)</span>
            </label>
            <textarea
              value={motif}
              onChange={(e) => {
                setMotif(e.target.value);
                if (errors.motif) setErrors((prev) => ({ ...prev, motif: undefined }));
              }}
              rows={4}
              placeholder="Ex: Support client - résolution problème de connexion"
              className={`w-full px-4 py-2.5 text-sm rounded-lg border ${
                errors.motif ? 'border-red-300 dark:border-red-700' : 'border-slate-200 dark:border-slate-700'
              } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent`}
            />
            {errors.motif && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.motif}</p>}
          </div>

          {/* Informations */}
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 dark:text-blue-400">
                <p className="font-semibold mb-1">Sécurité & Audit</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Durée limitée : session expire automatiquement après 2h</li>
                  <li>Journal d'audit : toutes vos actions seront enregistrées</li>
                  <li>Notification : l'utilisateur sera notifié de l'accès</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={handleStart}>
            <User className="h-4 w-4 mr-2" />
            Démarrer l'impersonation
          </Button>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
};

// Composant pour afficher le mode impersonate actif
export const ImpersonateBanner = ({
  targetUser,
  onStop,
  timeRemaining,
}: {
  targetUser: { name: string; email: string };
  onStop: () => void;
  timeRemaining: number;
}) => {
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}min`;
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 dark:bg-amber-600 border-b border-amber-600 dark:border-amber-700">
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-white" />
          <div>
            <p className="text-sm font-semibold text-white">
              Mode Impersonate actif - Vous voyez comme : {targetUser.name}
            </p>
            <p className="text-xs text-amber-100">
              {targetUser.email} • Temps restant : {formatTime(timeRemaining)}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onStop} className="border-white text-white hover:bg-amber-600">
          <X className="h-4 w-4 mr-2" />
          Arrêter
        </Button>
      </div>
    </div>
  );
};


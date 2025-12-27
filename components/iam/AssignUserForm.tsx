'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Search, Users, Mail, UserCheck, X } from 'lucide-react';
import { mockUsers } from '@/mocks/data';

interface AssignUserFormProps {
  roleId: string;
  roleName: string;
  onAssign: (userId: string, userName: string, userEmail: string, roleId: string) => void;
  onCancel: () => void;
}

// Liste étendue d'utilisateurs mock pour la démonstration
const getAllAvailableUsers = () => {
  // Utilisateurs de base
  const baseUsers = mockUsers.map(user => ({
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    status: 'active' as const,
  }));

  // Utilisateurs supplémentaires pour la démo
  const additionalUsers = [
    { id: 'u1', name: 'Jean Koné', email: 'j.kone@cpupme.ci', status: 'active' as const },
    { id: 'u2', name: 'Marie Bamba', email: 'm.bamba@cpupme.ci', status: 'active' as const },
    { id: 'u3', name: 'Admin System', email: 'admin@cpupme.ci', status: 'active' as const },
    { id: 'u4', name: 'Paul Yao', email: 'p.yao@cpupme.ci', status: 'active' as const },
    { id: 'u5', name: 'Awa Diallo', email: 'a.diallo@cpupme.ci', status: 'active' as const },
    { id: 'u6', name: 'Kouassi Yao', email: 'k.yao@federation.ci', status: 'active' as const },
    { id: 'u7', name: 'Diallo Fatou', email: 'd.fatou@cpupme.ci', status: 'active' as const },
    { id: 'u8', name: 'Yao Kouassi', email: 'y.kouassi@cpupme.ci', status: 'active' as const },
    { id: 'u9', name: 'Bamba Marie', email: 'b.marie@cpupme.ci', status: 'active' as const },
    { id: 'u10', name: 'Koné Jean', email: 'k.jean@cpupme.ci', status: 'active' as const },
  ];

  return [...baseUsers, ...additionalUsers];
};

export const AssignUserForm = ({ roleId, roleName, onAssign, onCancel }: AssignUserFormProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const allUsers = useMemo(() => getAllAvailableUsers(), []);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return allUsers;
    
    const query = searchQuery.toLowerCase();
    return allUsers.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  }, [allUsers, searchQuery]);

  const selectedUser = useMemo(() => {
    if (!selectedUserId) return null;
    return allUsers.find(u => u.id === selectedUserId);
  }, [selectedUserId, allUsers]);

  const handleAssign = () => {
    if (selectedUser) {
      onAssign(selectedUser.id, selectedUser.name, selectedUser.email, roleId);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Informations sur le rôle */}
      <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
        <div className="flex items-center gap-2 mb-2">
          <UserCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">Rôle sélectionné</h4>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300">{roleName}</p>
      </div>

      {/* Recherche */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Rechercher un utilisateur
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
          />
        </div>
      </div>

      {/* Utilisateur sélectionné */}
      {selectedUser && (
        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{selectedUser.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedUser.email}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedUserId(null)}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Liste des utilisateurs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Utilisateurs disponibles
          </h4>
          <Badge variant="outline" className="text-xs">
            {filteredUsers.length} utilisateur{filteredUsers.length > 1 ? 's' : ''}
          </Badge>
        </div>
        
        <div className="max-h-[400px] overflow-y-auto space-y-2">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              <Users className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p>Aucun utilisateur trouvé</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isSelected = selectedUserId === user.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setSelectedUserId(user.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 ring-2 ring-emerald-500 dark:ring-emerald-400'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      isSelected
                        ? 'bg-emerald-100 dark:bg-emerald-900/30'
                        : 'bg-slate-100 dark:bg-slate-800'
                    }`}>
                      <Users className={`h-5 w-5 ${
                        isSelected
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`} />
                    </div>
                    <div className="text-left">
                      <p className={`font-semibold ${
                        isSelected
                          ? 'text-emerald-900 dark:text-emerald-100'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}>
                        {user.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="h-3 w-3 text-slate-400" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="flex-shrink-0">
                      <div className="h-6 w-6 rounded-full bg-emerald-500 dark:bg-emerald-400 flex items-center justify-center">
                        <UserCheck className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button 
          variant="primary" 
          onClick={handleAssign}
          disabled={!selectedUser}
        >
          Assigner au rôle
        </Button>
      </div>
    </div>
  );
};


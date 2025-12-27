'use client';

import { useState } from 'react';
import {
  Shield,
  Users,
  Lock,
  AlertTriangle,
  Eye,
  Edit2,
  Copy,
  ChevronRight,
  UserPlus,
  Trash2,
  UserX,
  UserCog,
  Settings,
  UserCheck,
  Ban,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Key,
  Search,
  Plus,
  FileText,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

// Types
interface Permission {
  id: string;
  name: string;
  type: 'view' | 'manage' | 'critical' | 'assign' | 'create';
  category: string;
}

interface PermissionCategory {
  name: string;
  permissions: Permission[];
}

interface RoleUser {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive' | 'suspended';
  assignedAt: string;
  assignedBy: string;
  lastActivity: string;
}

interface RoleHistory {
  id: string;
  action: 'created' | 'updated' | 'permission_added' | 'permission_removed' | 'user_assigned' | 'user_removed' | 'deleted';
  actor: string;
  actorEmail: string;
  timestamp: string;
  details: string;
  changes?: {
    field: string;
    oldValue?: string;
    newValue?: string;
  }[];
}

interface Role {
  id: string;
  name: string;
  description: string;
  type: 'rbac' | 'abac';
  permissions: string[];
  permissionsByCategory: PermissionCategory[];
  usersCount: number;
  permissionsCount: number;
  criticalPermissionsCount: number;
  level: number;
  createdAt: string;
  status: 'active' | 'inactive';
  isSystem: boolean;
  iconColor: 'red' | 'green' | 'blue' | 'orange' | 'yellow';
}

// Données mock - à remplacer par un appel API
const mockRoles: Role[] = [
  {
    id: '1',
    name: 'Super Admin',
    description: 'Accès complet à toutes les fonctionnalités du système',
    type: 'rbac',
    permissions: ['*'],
    permissionsByCategory: [
      {
        name: 'Comptes',
        permissions: [
          { id: '1', name: 'Voir les comptes', type: 'view', category: 'Comptes' },
          { id: '2', name: 'Créer un compte', type: 'create', category: 'Comptes' },
          { id: '3', name: 'Modifier un compte', type: 'manage', category: 'Comptes' },
          { id: '4', name: 'Supprimer un compte', type: 'critical', category: 'Comptes' },
          { id: '5', name: 'Suspendre un compte', type: 'manage', category: 'Comptes' },
          { id: '6', name: 'Impersonation', type: 'critical', category: 'Comptes' },
        ],
      },
      {
        name: 'IAM & Sécurité',
        permissions: [
          { id: '7', name: 'Voir IAM', type: 'view', category: 'IAM & Sécurité' },
          { id: '8', name: 'Gérer les rôles', type: 'critical', category: 'IAM & Sécurité' },
          { id: '9', name: 'Assigner permissions', type: 'critical', category: 'IAM & Sécurité' },
          { id: '10', name: 'Assigner utilisateurs', type: 'manage', category: 'IAM & Sécurité' },
          { id: '11', name: 'Voir sessions', type: 'view', category: 'IAM & Sécurité' },
          { id: '12', name: 'Révoquer sessions', type: 'manage', category: 'IAM & Sécurité' },
        ],
      },
      {
        name: 'KYC & Conformité',
        permissions: [
          { id: '13', name: 'Voir KYC', type: 'view', category: 'KYC & Conformité' },
          { id: '14', name: 'Réviser KYC', type: 'manage', category: 'KYC & Conformité' },
          { id: '15', name: 'Override KYC', type: 'critical', category: 'KYC & Conformité' },
        ],
      },
      {
        name: 'Incubateur',
        permissions: [
          { id: '16', name: 'Voir Incubateur', type: 'view', category: 'Incubateur' },
          { id: '17', name: 'Gérer Incubateur', type: 'manage', category: 'Incubateur' },
          { id: '18', name: 'Graduer projets', type: 'manage', category: 'Incubateur' },
        ],
      },
      {
        name: 'Marketplace',
        permissions: [
          { id: '19', name: 'Voir Marketplace', type: 'view', category: 'Marketplace' },
          { id: '20', name: 'Modérer Marketplace', type: 'manage', category: 'Marketplace' },
          { id: '21', name: 'Gérer labels', type: 'manage', category: 'Marketplace' },
        ],
      },
    ],
    usersCount: 3,
    permissionsCount: 26,
    criticalPermissionsCount: 6,
    level: 10,
    createdAt: '2024-01-15',
    status: 'active',
    isSystem: true,
    iconColor: 'red',
  },
  {
    id: '2',
    name: 'Admin Module',
    description: 'Administration des modules métier (Incubateur, Marketplace, etc.)',
    type: 'rbac',
    permissions: ['modules.manage', 'modules.read', 'modules.write', 'content.manage', 'reports.view'],
    permissionsByCategory: [
      {
        name: 'Incubateur',
        permissions: [
          { id: '16', name: 'Voir Incubateur', type: 'view', category: 'Incubateur' },
          { id: '17', name: 'Gérer Incubateur', type: 'manage', category: 'Incubateur' },
        ],
      },
      {
        name: 'Marketplace',
        permissions: [
          { id: '19', name: 'Voir Marketplace', type: 'view', category: 'Marketplace' },
          { id: '20', name: 'Modérer Marketplace', type: 'manage', category: 'Marketplace' },
        ],
      },
    ],
    usersCount: 8,
    permissionsCount: 12,
    criticalPermissionsCount: 0,
    level: 7,
    createdAt: '2024-01-20',
    status: 'active',
    isSystem: true,
    iconColor: 'green',
  },
  {
    id: '3',
    name: 'Admin Fédération',
    description: 'Gestion des membres d\'une Fédération spécifique',
    type: 'rbac',
    permissions: ['federation.manage', 'members.view', 'members.manage'],
    permissionsByCategory: [],
    usersCount: 24,
    permissionsCount: 5,
    criticalPermissionsCount: 0,
    level: 6,
    createdAt: '2024-02-01',
    status: 'active',
    isSystem: true,
    iconColor: 'blue',
  },
  {
    id: '4',
    name: 'Modérateur',
    description: 'Modération du contenu et des demandes',
    type: 'rbac',
    permissions: ['content.moderate', 'content.approve', 'reports.view'],
    permissionsByCategory: [
      {
        name: 'Marketplace',
        permissions: [
          { id: '19', name: 'Voir Marketplace', type: 'view', category: 'Marketplace' },
          { id: '20', name: 'Modérer Marketplace', type: 'manage', category: 'Marketplace' },
        ],
      },
    ],
    usersCount: 12,
    permissionsCount: 5,
    criticalPermissionsCount: 0,
    level: 5,
    createdAt: '2024-02-01',
    status: 'active',
    isSystem: true,
    iconColor: 'orange',
  },
  {
    id: '5',
    name: 'Support',
    description: 'Assistance aux utilisateurs et traitement des tickets',
    type: 'rbac',
    permissions: ['tickets.view', 'tickets.manage', 'users.view'],
    permissionsByCategory: [],
    usersCount: 24,
    permissionsCount: 4,
    criticalPermissionsCount: 0,
    level: 3,
    createdAt: '2024-02-10',
    status: 'active',
    isSystem: false,
    iconColor: 'yellow',
  },
  {
    id: '6',
    name: 'Auditeur',
    description: 'Consultation des logs et rapports uniquement',
    type: 'rbac',
    permissions: ['logs.view', 'reports.view', 'audit.view'],
    permissionsByCategory: [],
    usersCount: 5,
    permissionsCount: 4,
    criticalPermissionsCount: 0,
    level: 2,
    createdAt: '2024-02-15',
    status: 'active',
    isSystem: false,
    iconColor: 'blue',
  },
  {
    id: '7',
    name: 'Lecteur',
    description: 'Accès en lecture seule',
    type: 'rbac',
    permissions: ['read.all'],
    permissionsByCategory: [],
    usersCount: 156,
    permissionsCount: 3,
    criticalPermissionsCount: 0,
    level: 1,
    createdAt: '2024-02-20',
    status: 'active',
    isSystem: true,
    iconColor: 'blue',
  },
];

export const RolesPermissionsManager = () => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(mockRoles[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleDetailTab, setRoleDetailTab] = useState<'permissions' | 'users' | 'history'>('permissions');

  const getRoleIconColor = (color: 'red' | 'green' | 'blue' | 'orange' | 'yellow') => {
    switch (color) {
      case 'red':
        return 'text-red-600 dark:text-red-400';
      case 'green':
        return 'text-emerald-600 dark:text-emerald-400';
      case 'blue':
        return 'text-blue-600 dark:text-blue-400';
      case 'orange':
        return 'text-orange-600 dark:text-orange-400';
      case 'yellow':
        return 'text-yellow-600 dark:text-yellow-400';
    }
  };

  const getPermissionBadgeColor = (type: 'view' | 'manage' | 'critical' | 'assign' | 'create') => {
    switch (type) {
      case 'view':
        return 'bg-emerald-50/50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800';
      case 'create':
        return 'bg-blue-50/50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
      case 'manage':
        return 'bg-orange-50/50 dark:bg-orange-900/10 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800';
      case 'critical':
        return 'bg-red-50/50 dark:bg-red-900/10 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800';
      case 'assign':
        return 'bg-yellow-50/50 dark:bg-yellow-900/10 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
    }
  };

  const getPermissionIcon = (name: string, type: 'view' | 'manage' | 'critical' | 'assign' | 'create') => {
    const nameLower = name.toLowerCase();
    
    if (nameLower.includes('voir') || nameLower.includes('view')) {
      return Eye;
    }
    if (nameLower.includes('créer') || nameLower.includes('create')) {
      return UserPlus;
    }
    if (nameLower.includes('modifier') || nameLower.includes('edit') || nameLower.includes('modify')) {
      return Edit2;
    }
    if (nameLower.includes('supprimer') || nameLower.includes('delete') || nameLower.includes('remove')) {
      return Trash2;
    }
    if (nameLower.includes('suspendre') || nameLower.includes('suspend')) {
      return UserX;
    }
    if (nameLower.includes('impersonation') || nameLower.includes('impersonate')) {
      return UserCog;
    }
    if (nameLower.includes('gérer') || nameLower.includes('manage')) {
      return Settings;
    }
    if (nameLower.includes('assigner') || nameLower.includes('assign')) {
      return UserCheck;
    }
    if (nameLower.includes('révoquer') || nameLower.includes('revoke')) {
      return Ban;
    }
    if (nameLower.includes('override')) {
      return Zap;
    }
    if (nameLower.includes('graduer') || nameLower.includes('graduate')) {
      return CheckCircle2;
    }
    if (nameLower.includes('modérer') || nameLower.includes('moderate')) {
      return ShieldCheck;
    }
    
    // Default icons by type
    switch (type) {
      case 'view':
        return Eye;
      case 'create':
        return UserPlus;
      case 'manage':
        return Settings;
      case 'critical':
        return AlertTriangle;
      case 'assign':
        return UserCheck;
      default:
        return Key;
    }
  };

  const filteredRoles = mockRoles.filter(role =>
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Fonction pour récupérer les utilisateurs d'un rôle
  const getRoleUsers = (roleId: string): RoleUser[] => {
    const roleUsersMap: Record<string, RoleUser[]> = {
      '1': [
        { id: 'u1', name: 'Jean Koné', email: 'j.kone@cpupme.ci', status: 'active', assignedAt: '15/01/2024', assignedBy: 'Admin System', lastActivity: 'Il y a 2 min' },
        { id: 'u2', name: 'Marie Bamba', email: 'm.bamba@cpupme.ci', status: 'active', assignedAt: '20/01/2024', assignedBy: 'Jean Koné', lastActivity: 'Il y a 1h' },
        { id: 'u3', name: 'Admin System', email: 'admin@cpupme.ci', status: 'active', assignedAt: '01/01/2024', assignedBy: 'System', lastActivity: 'Il y a 5 min' },
      ],
      '2': [
        { id: 'u4', name: 'Paul Yao', email: 'p.yao@cpupme.ci', status: 'active', assignedAt: '25/01/2024', assignedBy: 'Jean Koné', lastActivity: 'Il y a 30 min' },
        { id: 'u5', name: 'Awa Diallo', email: 'a.diallo@cpupme.ci', status: 'active', assignedAt: '28/01/2024', assignedBy: 'Marie Bamba', lastActivity: 'Il y a 2h' },
      ],
    };
    return roleUsersMap[roleId] || [];
  };

  // Fonction pour récupérer l'historique d'un rôle
  const getRoleHistory = (roleId: string): RoleHistory[] => {
    const roleHistoryMap: Record<string, RoleHistory[]> = {
      '1': [
        {
          id: 'h1',
          action: 'created',
          actor: 'Admin System',
          actorEmail: 'admin@cpupme.ci',
          timestamp: '15/01/2024 10:30',
          details: 'Rôle Super Admin créé avec toutes les permissions',
        },
        {
          id: 'h2',
          action: 'permission_added',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          timestamp: '20/01/2024 14:15',
          details: 'Permission "Impersonation" ajoutée à la catégorie Comptes',
          changes: [
            { field: 'Permission', newValue: 'Impersonation (Comptes)' },
          ],
        },
        {
          id: 'h3',
          action: 'user_assigned',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          timestamp: '22/01/2024 09:00',
          details: 'Utilisateur "Marie Bamba" assigné au rôle',
          changes: [
            { field: 'Utilisateur', newValue: 'Marie Bamba (m.bamba@cpupme.ci)' },
          ],
        },
      ],
    };
    return roleHistoryMap[roleId] || [];
  };

  const getActionLabel = (action: RoleHistory['action']): string => {
    const labels: Record<RoleHistory['action'], string> = {
      created: 'Rôle créé',
      updated: 'Rôle modifié',
      permission_added: 'Permission ajoutée',
      permission_removed: 'Permission retirée',
      user_assigned: 'Utilisateur assigné',
      user_removed: 'Utilisateur retiré',
      deleted: 'Rôle supprimé',
    };
    return labels[action];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Colonne gauche : Liste des rôles */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Rôles</h3>
          <Button variant="primary" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Nouveau
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
          />
        </div>
        <div className="space-y-2">
          {filteredRoles.map((role) => {
            const IconColor = getRoleIconColor(role.iconColor);
            return (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  selectedRole?.id === role.id
                    ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 flex-shrink-0">
                    <Shield className={`h-5 w-5 ${IconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{role.name}</h4>
                      {role.isSystem && (
                        <Badge variant="outline" className="text-xs rounded-full px-2 py-0.5 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          Système
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 line-clamp-2">{role.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-500">
                      <span className="rounded-full px-2 py-0.5 bg-slate-100 dark:bg-slate-800">{role.usersCount} utilisateurs</span>
                      <span className="rounded-full px-2 py-0.5 bg-slate-100 dark:bg-slate-800">{role.permissionsCount} permissions</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-600" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Colonne droite : Détails du rôle */}
      <div className="lg:col-span-2">
        {selectedRole ? (
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full max-h-[calc(100vh-12rem)]">
            {/* En-tête du rôle - Fixe */}
            <div className="flex-shrink-0 p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <Shield className={`h-6 w-6 ${getRoleIconColor(selectedRole.iconColor)}`} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{selectedRole.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{selectedRole.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center rounded-full px-3 py-1.5 border-2 border-slate-300 dark:border-slate-600 !bg-slate-50 dark:!bg-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  <Users className="h-3.5 w-3.5 mr-1.5 text-slate-700 dark:text-slate-300" />
                  {selectedRole.usersCount} utilisateurs
                </span>
                <span className="inline-flex items-center rounded-full px-3 py-1.5 border-2 border-slate-300 dark:border-slate-600 !bg-slate-50 dark:!bg-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                  <Lock className="h-3.5 w-3.5 mr-1.5 text-slate-700 dark:text-slate-300" />
                  {selectedRole.permissionsCount} permissions
                </span>
                <span className="inline-flex items-center rounded-full px-3 py-1.5 border-2 border-red-400 dark:border-red-600 !bg-red-100 dark:!bg-red-900/40 text-red-800 dark:text-red-300 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5 mr-1.5 text-red-700 dark:text-red-400" />
                  {selectedRole.criticalPermissionsCount} critiques
                </span>
                <span className="inline-flex items-center rounded-full px-3 py-1.5 border-2 border-slate-400 dark:border-slate-500 !bg-slate-200 dark:!bg-slate-700 text-slate-900 dark:text-slate-100 font-medium">
                  Niveau {selectedRole.level}/10
                </span>
              </div>
            </div>

            {/* Onglets - Fixe */}
            <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-800">
              <nav className="flex gap-1 px-6" aria-label="Onglets détails">
                {(['permissions', 'users', 'history'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setRoleDetailTab(tab)}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      roleDetailTab === tab
                        ? 'border-emerald-500 dark:border-emerald-400 text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/50'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {tab === 'permissions' ? 'Permissions' : tab === 'users' ? 'Utilisateurs' : 'Historique'}
                  </button>
                ))}
              </nav>
            </div>

            {/* Contenu des onglets - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              {roleDetailTab === 'permissions' && (
                <div className="space-y-5">
                  {selectedRole.permissionsByCategory.map((category) => {
                    const totalPermissions = category.permissions.length;
                    const criticalCount = category.permissions.filter(p => p.type === 'critical').length;
                    
                    return (
                      <div 
                        key={category.name} 
                        className="border-2 border-slate-200 dark:border-slate-700 rounded-xl p-5 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 shadow-md hover:shadow-lg transition-all duration-200"
                      >
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-700">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
                              <Shield className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                            </div>
                            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">{category.name}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            {criticalCount > 0 && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700">
                                <AlertTriangle className="h-3 w-3" />
                                {criticalCount} critique{criticalCount > 1 ? 's' : ''}
                              </span>
                            )}
                            <Badge variant="outline" className="text-xs rounded-full px-3 py-1 border-2 border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                              {totalPermissions} permission{totalPermissions > 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {category.permissions.map((permission) => {
                            const PermissionIcon = getPermissionIcon(permission.name, permission.type);
                            const isCritical = permission.type === 'critical';
                            
                            return (
                              <div
                                key={permission.id}
                                className={`group relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg ${getPermissionBadgeColor(permission.type)} ${isCritical ? 'ring-2 ring-red-300 dark:ring-red-700' : ''}`}
                              >
                                <PermissionIcon className={`h-4 w-4 ${isCritical ? 'animate-pulse' : ''}`} />
                                <span>{permission.name}</span>
                                {isCritical && (
                                  <div className="absolute -top-1 -right-1">
                                    <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                                    <div className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {roleDetailTab === 'users' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Utilisateurs avec ce rôle
                      </h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {selectedRole.usersCount} utilisateur{selectedRole.usersCount > 1 ? 's' : ''} assigné{selectedRole.usersCount > 1 ? 's' : ''}
                      </p>
                    </div>
                    <Button variant="primary" size="sm" className="gap-2">
                      <UserPlus className="h-4 w-4" />
                      Assigner
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {getRoleUsers(selectedRole.id).map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                            <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  user.status === 'active'
                                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                    : user.status === 'suspended'
                                    ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {user.status === 'active' ? 'Actif' : user.status === 'suspended' ? 'Suspendu' : 'Inactif'}
                              </Badge>
                              <span className="text-xs text-slate-400 dark:text-slate-500">
                                Assigné le {user.assignedAt}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" className="gap-2">
                            <Eye className="h-4 w-4" />
                            Voir
                          </Button>
                          <Button variant="ghost" size="sm" className="gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300">
                            <UserX className="h-4 w-4" />
                            Retirer
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {roleDetailTab === 'history' && (
                <div className="space-y-4">
                  <div className="mb-4">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Historique des modifications
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Journal complet des actions effectuées sur ce rôle
                    </p>
                  </div>
                  <div className="space-y-3">
                    {getRoleHistory(selectedRole.id).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900"
                      >
                        <div className={`h-2 w-2 rounded-full mt-2 flex-shrink-0 ${
                          entry.action === 'created' ? 'bg-emerald-500' :
                          entry.action === 'updated' ? 'bg-blue-500' :
                          entry.action === 'permission_added' ? 'bg-emerald-500' :
                          entry.action === 'permission_removed' ? 'bg-orange-500' :
                          entry.action === 'user_assigned' ? 'bg-blue-500' :
                          entry.action === 'user_removed' ? 'bg-red-500' :
                          'bg-red-600'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {getActionLabel(entry.action)}
                            </p>
                            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap ml-2">{entry.timestamp}</span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{entry.details}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Users className="h-3 w-3" />
                            <span>{entry.actor}</span>
                            <span>•</span>
                            <span>{entry.actorEmail}</span>
                          </div>
                          {entry.changes && entry.changes.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                              <div className="space-y-2">
                                {entry.changes.map((change, idx) => (
                                  <div key={idx} className="text-xs">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{change.field}:</span>
                                    {change.oldValue && (
                                      <span className="text-red-600 dark:text-red-400 line-through ml-2">{change.oldValue}</span>
                                    )}
                                    {change.newValue && (
                                      <span className="text-emerald-600 dark:text-emerald-400 ml-2">{change.newValue}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-12 shadow-sm">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-800">
                  <Shield className="h-12 w-12 text-slate-400 dark:text-slate-600" />
                </div>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Sélectionnez un rôle pour voir ses détails</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


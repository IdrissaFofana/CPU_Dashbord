'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Shield, CheckCircle2 } from 'lucide-react';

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

interface NewRoleFormProps {
  onSave: (role: Role) => void;
  onCancel: () => void;
}

// Liste complète de toutes les permissions disponibles dans le système
const ALL_PERMISSIONS_BY_CATEGORY: PermissionCategory[] = [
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
  {
    name: 'Financement',
    permissions: [
      { id: '22', name: 'Voir Financement', type: 'view', category: 'Financement' },
      { id: '23', name: 'Gérer Financement', type: 'manage', category: 'Financement' },
      { id: '24', name: 'Approuver Financement', type: 'critical', category: 'Financement' },
    ],
  },
  {
    name: 'Formation',
    permissions: [
      { id: '25', name: 'Voir Formation', type: 'view', category: 'Formation' },
      { id: '26', name: 'Gérer Formation', type: 'manage', category: 'Formation' },
      { id: '27', name: 'Créer Formation', type: 'create', category: 'Formation' },
    ],
  },
  {
    name: 'CMS',
    permissions: [
      { id: '28', name: 'Voir CMS', type: 'view', category: 'CMS' },
      { id: '29', name: 'Gérer CMS', type: 'manage', category: 'CMS' },
      { id: '30', name: 'Publier contenu', type: 'critical', category: 'CMS' },
    ],
  },
];

export const NewRoleForm = ({ onSave, onCancel }: NewRoleFormProps) => {
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
    type: 'rbac' as 'rbac' | 'abac',
    iconColor: 'blue' as 'red' | 'green' | 'blue' | 'orange' | 'yellow',
  });

  // Calculer le niveau automatiquement en fonction des permissions actives
  const calculatedLevel = useMemo(() => {
    const totalPermissions = ALL_PERMISSIONS_BY_CATEGORY.flatMap(cat => cat.permissions).length;
    const activePermissions = selectedPermissions.size;
    
    if (activePermissions === 0) return 1;
    if (activePermissions === totalPermissions) return 10;
    
    // Calculer le niveau proportionnellement (1-10)
    const percentage = (activePermissions / totalPermissions) * 100;
    const level = Math.max(1, Math.min(10, Math.round((percentage / 10) + 1)));
    return level;
  }, [selectedPermissions.size]);

  const handleTogglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(permissionId)) {
        newSet.delete(permissionId);
      } else {
        newSet.add(permissionId);
      }
      return newSet;
    });
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.description.trim()) {
      return;
    }

    // Reconstruire les permissions par catégorie avec seulement les permissions sélectionnées
    const updatedPermissionsByCategory = ALL_PERMISSIONS_BY_CATEGORY.map(category => ({
      ...category,
      permissions: category.permissions.filter(p => selectedPermissions.has(p.id)),
    })).filter(category => category.permissions.length > 0);

    // Calculer les permissions critiques
    const allPermissions = ALL_PERMISSIONS_BY_CATEGORY.flatMap(cat => cat.permissions);
    const criticalCount = allPermissions.filter(p => selectedPermissions.has(p.id) && p.type === 'critical').length;

    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      type: formData.type,
      status: formData.status,
      iconColor: formData.iconColor,
      isSystem: false,
      usersCount: 0,
      permissions: Array.from(selectedPermissions),
      permissionsByCategory: updatedPermissionsByCategory,
      permissionsCount: selectedPermissions.size,
      criticalPermissionsCount: criticalCount,
      level: calculatedLevel,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSave(newRole);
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

  return (
    <div className="space-y-6 p-6">
      {/* Informations de base */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Nom du rôle *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            placeholder="Nom du rôle"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent resize-none"
            placeholder="Description du rôle"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'rbac' | 'abac' })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            >
              <option value="rbac">RBAC</option>
              <option value="abac">ABAC</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Statut
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            >
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Couleur de l'icône
            </label>
            <select
              value={formData.iconColor}
              onChange={(e) => setFormData({ ...formData, iconColor: e.target.value as 'red' | 'green' | 'blue' | 'orange' | 'yellow' })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
            >
              <option value="red">Rouge</option>
              <option value="green">Vert</option>
              <option value="blue">Bleu</option>
              <option value="orange">Orange</option>
              <option value="yellow">Jaune</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Niveau (1-10) <span className="text-xs text-slate-500 dark:text-slate-400">(calculé automatiquement)</span>
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={calculatedLevel}
              readOnly
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Permissions</h4>
          <Badge variant="outline" className="text-xs">
            {selectedPermissions.size} sélectionnée{selectedPermissions.size > 1 ? 's' : ''}
          </Badge>
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          {ALL_PERMISSIONS_BY_CATEGORY.map((category) => {
            const activeCount = category.permissions.filter(p => selectedPermissions.has(p.id)).length;
            return (
              <div key={category.name} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <h5 className="font-semibold text-slate-900 dark:text-slate-100">{category.name}</h5>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {activeCount}/{category.permissions.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.permissions.map((permission) => {
                    const isSelected = selectedPermissions.has(permission.id);
                    return (
                      <button
                        key={permission.id}
                        type="button"
                        onClick={() => handleTogglePermission(permission.id)}
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                          isSelected
                            ? `${getPermissionBadgeColor(permission.type)} ring-2 ring-emerald-500 dark:ring-emerald-400`
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-3 w-3" />}
                        {permission.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSave}
          disabled={!formData.name.trim() || !formData.description.trim()}
        >
          Créer le rôle
        </Button>
      </div>
    </div>
  );
};


'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  Shield,
  Users,
  Key,
  Lock,
  UserCheck,
  AlertTriangle,
  AlertCircle,
  Settings,
  Activity,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Trash2,
  Edit2,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Smartphone,
  Mail,
  Globe,
  Server,
  Ban,
  RefreshCw,
  ShieldCheck,
  UserCog,
  FileText,
  Download,
  Bell,
  LogOut,
  Monitor,
  Tablet,
  Smartphone as PhoneIcon,
  Copy,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  UserPlus,
  UserMinus,
  UserX,
  Zap,
  Calendar,
  Info,
  History,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ToastContainer } from '@/components/ui/Toast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EditRoleForm } from '@/components/iam/EditRoleForm';
import { NewRoleForm } from '@/components/iam/NewRoleForm';
import { AssignUserForm } from '@/components/iam/AssignUserForm';
import { User360 } from '@/components/controle-comptes/User360';
import { getUser360Data } from '@/app/(app)/controle-comptes/user360-data';
import { useDebounce } from '@/hooks/common/useDebounce';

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
  avatar?: string;
}

interface RoleHistory {
  id: string;
  action: 'created' | 'updated' | 'permission_added' | 'permission_removed' | 'user_assigned' | 'user_removed' | 'deleted';
  actor: string;
  actorEmail: string;
  actorRole?: string;
  timestamp: string;
  details: string;
  ipAddress?: string;
  userAgent?: string;
  changes?: {
    field: string;
    oldValue?: string;
    newValue?: string;
  }[];
  metadata?: {
    reason?: string;
    requiresApproval?: boolean;
    approvedBy?: string;
    approvedAt?: string;
  };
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

interface Session {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole?: string;
  ipAddress: string;
  userAgent: string;
  device: 'desktop' | 'tablet' | 'mobile';
  deviceName?: string;
  os?: string;
  browser?: string;
  location: string;
  country?: string;
  city?: string;
  lastActivity: string;
  createdAt: string;
  expiresAt?: string;
  duration?: string;
  mfaEnabled?: boolean;
  status: 'active' | 'expired' | 'revoked';
  isCurrent?: boolean;
}

interface MFAConfig {
  userId: string;
  userName: string;
  userEmail: string;
  method: 'sms' | 'email' | 'app' | 'none';
  enabled: boolean;
  lastUsed: string;
  backupCodes: number;
}

interface SecurityRule {
  id: string;
  name: string;
  description: string;
  type: 'ip_whitelist' | 'ip_blacklist' | 'rate_limit' | 'password_policy' | 'session_policy';
  status: 'active' | 'inactive';
  config: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface FraudAlert {
  id: string;
  type: 'suspicious_login' | 'multiple_failed_attempts' | 'unusual_activity' | 'ip_change' | 'data_breach_attempt' | 'privilege_escalation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId: string;
  userName: string;
  userEmail?: string;
  description: string;
  timestamp: string;
  status: 'new' | 'investigating' | 'resolved' | 'false_positive';
  ipAddress?: string;
  location?: string;
  device?: string;
  actionTaken?: string;
  assignedTo?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

interface AuditLog {
  id: string;
  action: string;
  actor: string;
  actorEmail: string;
  actorRole?: string;
  module: string;
  objectType: string;
  objectId: string;
  timestamp: string;
  outcome: 'success' | 'failed' | 'partial';
  ipAddress?: string;
  userAgent?: string;
  details?: string;
  changes?: {
    field: string;
    oldValue?: string;
    newValue?: string;
  }[];
}

// Données mock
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
          { id: '10', name: 'Voir Incubateur', type: 'view', category: 'Incubateur' },
          { id: '11', name: 'Gérer Incubateur', type: 'manage', category: 'Incubateur' },
        ],
      },
      {
        name: 'Marketplace',
        permissions: [
          { id: '13', name: 'Voir Marketplace', type: 'view', category: 'Marketplace' },
          { id: '14', name: 'Modérer Marketplace', type: 'manage', category: 'Marketplace' },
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
          { id: '13', name: 'Voir Marketplace', type: 'view', category: 'Marketplace' },
          { id: '14', name: 'Modérer Marketplace', type: 'manage', category: 'Marketplace' },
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

const mockSessions: Session[] = [
  {
    id: 'sess-1',
    userId: '1',
    userName: 'Jean Koné',
    userEmail: 'j.kone@cpupme.ci',
    userRole: 'Super Admin',
    ipAddress: '192.168.1.45',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    device: 'desktop',
    deviceName: 'MacBook Pro',
    os: 'macOS 14.2.1',
    browser: 'Chrome 120.0.0.0',
    location: 'Abidjan, Côte d\'Ivoire',
    country: 'Côte d\'Ivoire',
    city: 'Abidjan',
    lastActivity: 'Il y a 2 min',
    createdAt: '15/03/2024 08:00:00',
    expiresAt: '15/03/2024 20:00:00',
    duration: '6h 30min',
    mfaEnabled: true,
    status: 'active',
    isCurrent: true,
  },
  {
    id: 'sess-2',
    userId: '2',
    userName: 'Marie Bamba',
    userEmail: 'm.bamba@cpupme.ci',
    userRole: 'Super Admin',
    ipAddress: '10.0.0.123',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15',
    device: 'mobile',
    deviceName: 'iPhone 15 Pro',
    os: 'iOS 17.0',
    browser: 'Safari Mobile',
    location: 'Yamoussoukro, Côte d\'Ivoire',
    country: 'Côte d\'Ivoire',
    city: 'Yamoussoukro',
    lastActivity: 'Il y a 15 min',
    createdAt: '15/03/2024 09:15:00',
    expiresAt: '15/03/2024 21:15:00',
    duration: '5h 15min',
    mfaEnabled: true,
    status: 'active',
  },
  {
    id: 'sess-3',
    userId: '3',
    userName: 'Paul Yao',
    userEmail: 'p.yao@cpupme.ci',
    userRole: 'Admin Module',
    ipAddress: '192.168.1.102',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0) AppleWebKit/605.1.15',
    device: 'tablet',
    deviceName: 'iPad Pro',
    os: 'iPadOS 17.0',
    browser: 'Safari',
    location: 'Bouaké, Côte d\'Ivoire',
    country: 'Côte d\'Ivoire',
    city: 'Bouaké',
    lastActivity: 'Il y a 1h',
    createdAt: '15/03/2024 10:30:00',
    expiresAt: '15/03/2024 22:30:00',
    duration: '4h 30min',
    mfaEnabled: false,
    status: 'active',
  },
  {
    id: 'sess-4',
    userId: '1',
    userName: 'Jean Koné',
    userEmail: 'j.kone@cpupme.ci',
    userRole: 'Super Admin',
    ipAddress: '192.168.1.45',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    device: 'desktop',
    deviceName: 'PC Windows',
    os: 'Windows 10',
    browser: 'Chrome 120.0.0.0',
    location: 'Abidjan, Côte d\'Ivoire',
    country: 'Côte d\'Ivoire',
    city: 'Abidjan',
    lastActivity: 'Il y a 2h',
    createdAt: '2024-03-14 08:00:00',
    status: 'expired',
  },
];

const mockMFAConfigs: MFAConfig[] = [
  {
    userId: '1',
    userName: 'Jean Dupont',
    userEmail: 'jean.dupont@example.com',
    method: 'app',
    enabled: true,
    lastUsed: '2024-03-15 14:30:00',
    backupCodes: 8,
  },
  {
    userId: '2',
    userName: 'Marie Kouassi',
    userEmail: 'marie.kouassi@example.com',
    method: 'sms',
    enabled: true,
    lastUsed: '2024-03-15 14:25:00',
    backupCodes: 10,
  },
  {
    userId: '3',
    userName: 'Paul Yao',
    userEmail: 'paul.yao@example.com',
    method: 'email',
    enabled: true,
    lastUsed: '2024-03-15 13:45:00',
    backupCodes: 0,
  },
  {
    userId: '4',
    userName: 'Awa Diallo',
    userEmail: 'awa.diallo@example.com',
    method: 'none',
    enabled: false,
    lastUsed: '-',
    backupCodes: 0,
  },
];

const mockSecurityRules: SecurityRule[] = [
  {
    id: 'rule-1',
    name: 'Whitelist IP Admin',
    description: 'Liste blanche des adresses IP autorisées pour les administrateurs',
    type: 'ip_whitelist',
    status: 'active',
    config: { ips: ['192.168.1.0/24', '10.0.0.0/8'] },
    createdAt: '2024-01-15',
    updatedAt: '2024-03-01',
  },
  {
    id: 'rule-2',
    name: 'Blacklist IP Suspectes',
    description: 'Liste noire des adresses IP bloquées',
    type: 'ip_blacklist',
    status: 'active',
    config: { ips: ['203.0.113.0/24'] },
    createdAt: '2024-02-01',
    updatedAt: '2024-03-10',
  },
  {
    id: 'rule-3',
    name: 'Limite de taux de connexion',
    description: 'Maximum 5 tentatives de connexion par minute',
    type: 'rate_limit',
    status: 'active',
    config: { maxAttempts: 5, windowMinutes: 1 },
    createdAt: '2024-02-10',
    updatedAt: '2024-02-10',
  },
  {
    id: 'rule-4',
    name: 'Politique de mot de passe',
    description: 'Minimum 8 caractères, majuscules, minuscules, chiffres et symboles',
    type: 'password_policy',
    status: 'active',
    config: { minLength: 8, requireUpper: true, requireLower: true, requireNumbers: true, requireSymbols: true },
    createdAt: '2024-01-20',
    updatedAt: '2024-01-20',
  },
  {
    id: 'rule-5',
    name: 'Politique de session',
    description: 'Session expire après 2 heures d\'inactivité',
    type: 'session_policy',
    status: 'active',
    config: { timeoutMinutes: 120, maxSessions: 3 },
    createdAt: '2024-02-15',
    updatedAt: '2024-02-15',
  },
];

const mockFraudAlerts: FraudAlert[] = [
  {
    id: 'alert-1',
    type: 'suspicious_login',
    severity: 'high',
    userId: '5',
    userName: 'Amadou Koné',
    userEmail: 'a.kone@cpupme.ci',
    description: 'Connexion depuis une nouvelle localisation (Korhogo) sans préavis',
    timestamp: '15/03/2024 14:45:00',
    status: 'new',
    ipAddress: '41.202.45.123',
    location: 'Korhogo, Côte d\'Ivoire',
    device: 'mobile',
  },
  {
    id: 'alert-2',
    type: 'multiple_failed_attempts',
    severity: 'medium',
    userId: '6',
    userName: 'Fatou Traoré',
    userEmail: 'f.traore@cpupme.ci',
    description: '5 tentatives de connexion échouées en 2 minutes depuis la même IP',
    timestamp: '15/03/2024 14:30:00',
    status: 'investigating',
    ipAddress: '192.168.1.200',
    location: 'Abidjan, Côte d\'Ivoire',
    device: 'desktop',
    assignedTo: 'Jean Koné',
  },
  {
    id: 'alert-3',
    type: 'unusual_activity',
    severity: 'critical',
    userId: '7',
    userName: 'Ibrahim Sanogo',
    userEmail: 'i.sanogo@cpupme.ci',
    description: 'Accès simultané depuis 3 localisations différentes (Abidjan, Yamoussoukro, Bouaké)',
    timestamp: '15/03/2024 13:15:00',
    status: 'new',
    ipAddress: '41.202.45.123, 192.168.1.102, 10.0.0.50',
    location: 'Multiples',
    device: 'multiple',
  },
  {
    id: 'alert-4',
    type: 'ip_change',
    severity: 'low',
    userId: '8',
    userName: 'Mariama Diallo',
    userEmail: 'm.diallo@cpupme.ci',
    description: 'Changement d\'adresse IP détecté - vérification normale',
    timestamp: '15/03/2024 12:00:00',
    status: 'resolved',
    ipAddress: '192.168.1.45',
    location: 'Abidjan, Côte d\'Ivoire',
    device: 'desktop',
    resolvedAt: '15/03/2024 12:15:00',
    resolvedBy: 'Marie Bamba',
    actionTaken: 'Vérification effectuée - Comportement normal',
  },
  {
    id: 'alert-5',
    type: 'data_breach_attempt',
    severity: 'critical',
    userId: '9',
    userName: 'Inconnu',
    userEmail: 'unknown@external.com',
    description: 'Tentative d\'accès non autorisé à des données sensibles',
    timestamp: '15/03/2024 11:30:00',
    status: 'investigating',
    ipAddress: '203.0.113.45',
    location: 'Externe',
    device: 'desktop',
    assignedTo: 'Admin System',
  },
  {
    id: 'alert-6',
    type: 'privilege_escalation',
    severity: 'high',
    userId: '10',
    userName: 'Kouassi Yao',
    userEmail: 'k.yao@federation.ci',
    description: 'Tentative d\'élévation de privilèges détectée',
    timestamp: '15/03/2024 10:00:00',
    status: 'resolved',
    ipAddress: '192.168.1.200',
    location: 'Korhogo, Côte d\'Ivoire',
    device: 'desktop',
    resolvedAt: '15/03/2024 10:30:00',
    resolvedBy: 'Jean Koné',
    actionTaken: 'Tentative bloquée - Utilisateur notifié',
  },
];

const mockAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    action: 'Connexion réussie',
    actor: 'Jean Koné',
    actorEmail: 'j.kone@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Session',
    objectId: 'sess-1',
    timestamp: '15/03/2024 14:45:00',
    outcome: 'success',
    ipAddress: '192.168.1.45',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: 'Connexion réussie depuis MacBook Pro',
  },
  {
    id: 'log-2',
    action: 'Rôle modifié',
    actor: 'Marie Bamba',
    actorEmail: 'm.bamba@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Rôle',
    objectId: 'role-2',
    timestamp: '15/03/2024 14:30:00',
    outcome: 'success',
    ipAddress: '10.0.0.123',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
    details: 'Permissions ajoutées au rôle Modérateur',
    changes: [
      { field: 'Permissions', newValue: 'Voir Marketplace, Modérer Marketplace' },
    ],
  },
  {
    id: 'log-3',
    action: 'Utilisateur assigné au rôle',
    actor: 'Jean Koné',
    actorEmail: 'j.kone@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Rôle',
    objectId: 'role-1',
    timestamp: '15/03/2024 14:15:00',
    outcome: 'success',
    ipAddress: '192.168.1.45',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: 'Utilisateur Paul Yao assigné au rôle Admin Module',
    changes: [
      { field: 'Utilisateur', newValue: 'Paul Yao (p.yao@cpupme.ci)' },
    ],
  },
  {
    id: 'log-4',
    action: 'Session révoquée',
    actor: 'Admin System',
    actorEmail: 'admin@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Session',
    objectId: 'sess-8',
    timestamp: '15/03/2024 13:00:00',
    outcome: 'success',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    details: 'Session de Diallo Fatou révoquée pour sécurité',
  },
  {
    id: 'log-5',
    action: 'Tentative de connexion échouée',
    actor: 'Inconnu',
    actorEmail: 'unknown@external.com',
    module: 'Authentification',
    objectType: 'Session',
    objectId: 'failed-1',
    timestamp: '15/03/2024 12:45:00',
    outcome: 'failed',
    ipAddress: '203.0.113.45',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    details: 'Mot de passe incorrect - 3 tentatives',
  },
  {
    id: 'log-6',
    action: 'Permission retirée',
    actor: 'Jean Koné',
    actorEmail: 'j.kone@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Rôle',
    objectId: 'role-1',
    timestamp: '15/03/2024 12:30:00',
    outcome: 'success',
    ipAddress: '192.168.1.45',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: 'Permission "Supprimer un compte" retirée temporairement',
    changes: [
      { field: 'Permission', oldValue: 'Supprimer un compte (Comptes)', newValue: '—' },
    ],
  },
  {
    id: 'log-7',
    action: 'Export de données',
    actor: 'Marie Bamba',
    actorEmail: 'm.bamba@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'Audit',
    objectType: 'Export',
    objectId: 'export-1',
    timestamp: '15/03/2024 11:00:00',
    outcome: 'success',
    ipAddress: '10.0.0.123',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
    details: 'Export de 150 utilisateurs - Format CSV',
  },
  {
    id: 'log-8',
    action: 'Rôle créé',
    actor: 'Admin System',
    actorEmail: 'admin@cpupme.ci',
    actorRole: 'Super Admin',
    module: 'IAM & Sécurité',
    objectType: 'Rôle',
    objectId: 'role-7',
    timestamp: '15/03/2024 10:00:00',
    outcome: 'success',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    details: 'Nouveau rôle "Support" créé avec 4 permissions',
  },
];

type TabType = 'roles' | 'sessions' | 'alerts' | 'journal';

export default function IAMSecuritePage() {
  const [activeTab, setActiveTab] = useState<TabType>('roles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [roleDetailTab, setRoleDetailTab] = useState<'permissions' | 'users' | 'history'>('permissions');
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isNewRoleOpen, setIsNewRoleOpen] = useState(false);
  const [isUser360Open, setIsUser360Open] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isAssignUserOpen, setIsAssignUserOpen] = useState(false);
  const [alertFilter, setAlertFilter] = useState<'all' | 'new' | 'investigating' | 'resolved' | 'false_positive'>('all');
  const [alertSeverityFilter, setAlertSeverityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  const [alertSearchQuery, setAlertSearchQuery] = useState('');
  const [journalFilter, setJournalFilter] = useState<'all' | 'success' | 'failed' | 'partial'>('all');
  const [journalModuleFilter, setJournalModuleFilter] = useState<string>('all');
  const [journalSearchQuery, setJournalSearchQuery] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'active' | 'expired' | 'revoked'>('all');
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' | 'warning' | 'info' }>>([]);
  
  // États pour les confirmations
  const [confirmAction, setConfirmAction] = useState<{
    type: 'revoke_session' | 'remove_user' | 'resolve_alert' | 'false_positive_alert';
    id: string;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  
  // États de chargement
  const [isLoading, setIsLoading] = useState<{
    saveRole?: boolean;
    createRole?: boolean;
    assignUser?: boolean;
    revokeSession?: boolean;
    resolveAlert?: boolean;
  }>({});
  
  // États pour la pagination
  const [currentPage, setCurrentPage] = useState<{
    sessions: number;
    alerts: number;
    journal: number;
  }>({ sessions: 1, alerts: 1, journal: 1 });
  const itemsPerPage = 10;
  
  // États pour le tri
  const [sortConfig, setSortConfig] = useState<{
    sessions?: { field: string; direction: 'asc' | 'desc' };
    alerts?: { field: string; direction: 'asc' | 'desc' };
    journal?: { field: string; direction: 'asc' | 'desc' };
  }>({});
  
  // État pour le rafraîchissement
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  
  // Debounce pour les recherches
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const debouncedSessionSearchQuery = useDebounce(sessionSearchQuery, 300);
  const debouncedAlertSearchQuery = useDebounce(alertSearchQuery, 300);
  const debouncedJournalSearchQuery = useDebounce(journalSearchQuery, 300);

  // Calculs pour les statistiques (mémorisés)
  const stats = useMemo(() => ({
    totalRoles: mockRoles.length,
    totalPermissions: 26, // Total des permissions uniques
    totalUsers: mockRoles.reduce((sum, role) => sum + role.usersCount, 0),
    criticalPermissions: 6, // Permissions critiques
    activeSessions: mockSessions.filter(s => s.status === 'active').length,
    mfaActive: Math.round((mockMFAConfigs.filter(m => m.enabled).length / mockMFAConfigs.length) * 100),
    activeImpersonations: 3, // Mock
  }), []);

  const tabs = [
    { id: 'roles' as TabType, label: 'Rôles & Permissions', icon: Users },
    { id: 'sessions' as TabType, label: 'Sessions', icon: Activity },
    { id: 'alerts' as TabType, label: 'Alertes', icon: AlertTriangle },
    { id: 'journal' as TabType, label: 'Journal', icon: FileText },
  ];

  const getDeviceIcon = (device: Session['device']) => {
    switch (device) {
      case 'desktop':
        return Monitor;
      case 'tablet':
        return Tablet;
      case 'mobile':
        return PhoneIcon;
      default:
        return Monitor;
    }
  };

  const getSeverityColor = (severity: FraudAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'low':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  // Filtres optimisés avec useMemo
  const filteredRoles = useMemo(() => 
    mockRoles.filter(role =>
      role.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      role.description.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
    ), [debouncedSearchQuery]
  );


  // Fonction de tri pour les sessions
  const sortSessions = useCallback((sessions: Session[], sortConfig?: { field: string; direction: 'asc' | 'desc' }) => {
    if (!sortConfig) return sessions;
    
    return [...sessions].sort((a, b) => {
      let aValue: any = a[sortConfig.field as keyof Session];
      let bValue: any = b[sortConfig.field as keyof Session];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, []);
  
  const filteredSessions = useMemo(() => {
    let filtered = mockSessions.filter(session => {
      const matchesSearch = 
        session.userName.toLowerCase().includes(debouncedSessionSearchQuery.toLowerCase()) ||
        session.userEmail.toLowerCase().includes(debouncedSessionSearchQuery.toLowerCase()) ||
        session.ipAddress.includes(debouncedSessionSearchQuery) ||
        session.location.toLowerCase().includes(debouncedSessionSearchQuery.toLowerCase());
      
      const matchesFilter = 
        sessionFilter === 'all' || 
        session.status === sessionFilter;
      
      return matchesSearch && matchesFilter;
    });
    
    // Appliquer le tri
    filtered = sortSessions(filtered, sortConfig.sessions);
    
    return filtered;
  }, [debouncedSessionSearchQuery, sessionFilter, sortConfig.sessions, sortSessions]);
  
  // Pagination pour les sessions
  const paginatedSessions = useMemo(() => {
    const startIndex = (currentPage.sessions - 1) * itemsPerPage;
    return filteredSessions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSessions, currentPage.sessions]);

  // Fonction de tri pour les alertes
  const sortAlerts = useCallback((alerts: FraudAlert[], sortConfig?: { field: string; direction: 'asc' | 'desc' }) => {
    if (!sortConfig) return alerts;
    
    return [...alerts].sort((a, b) => {
      let aValue: any = a[sortConfig.field as keyof FraudAlert];
      let bValue: any = b[sortConfig.field as keyof FraudAlert];
      
      if (sortConfig.field === 'timestamp') {
        // Convertir les timestamps en dates pour la comparaison
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, []);
  
  const filteredAlerts = useMemo(() => {
    let filtered = mockFraudAlerts.filter(alert => {
      const matchesSearch = 
        alert.userName.toLowerCase().includes(debouncedAlertSearchQuery.toLowerCase()) ||
        alert.userEmail?.toLowerCase().includes(debouncedAlertSearchQuery.toLowerCase()) ||
        alert.description.toLowerCase().includes(debouncedAlertSearchQuery.toLowerCase()) ||
        alert.ipAddress?.includes(debouncedAlertSearchQuery) ||
        alert.type.toLowerCase().includes(debouncedAlertSearchQuery.toLowerCase());
      
      const matchesStatusFilter = 
        alertFilter === 'all' || 
        alert.status === alertFilter;
      
      const matchesSeverityFilter = 
        alertSeverityFilter === 'all' || 
        alert.severity === alertSeverityFilter;
      
      return matchesSearch && matchesStatusFilter && matchesSeverityFilter;
    });
    
    // Appliquer le tri
    filtered = sortAlerts(filtered, sortConfig.alerts);
    
    return filtered;
  }, [debouncedAlertSearchQuery, alertFilter, alertSeverityFilter, sortConfig.alerts, sortAlerts]);
  
  // Pagination pour les alertes
  const paginatedAlerts = useMemo(() => {
    const startIndex = (currentPage.alerts - 1) * itemsPerPage;
    return filteredAlerts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAlerts, currentPage.alerts]);

  // Fonction de tri pour les logs
  const sortLogs = useCallback((logs: AuditLog[], sortConfig?: { field: string; direction: 'asc' | 'desc' }) => {
    if (!sortConfig) return logs;
    
    return [...logs].sort((a, b) => {
      let aValue: any = a[sortConfig.field as keyof AuditLog];
      let bValue: any = b[sortConfig.field as keyof AuditLog];
      
      if (sortConfig.field === 'timestamp') {
        // Convertir les timestamps en dates pour la comparaison
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, []);
  
  const filteredAuditLogs = useMemo(() => {
    let filtered = mockAuditLogs.filter(log => {
      const matchesSearch = 
        log.actor.toLowerCase().includes(debouncedJournalSearchQuery.toLowerCase()) ||
        log.actorEmail.toLowerCase().includes(debouncedJournalSearchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(debouncedJournalSearchQuery.toLowerCase()) ||
        log.module.toLowerCase().includes(debouncedJournalSearchQuery.toLowerCase()) ||
        log.details?.toLowerCase().includes(debouncedJournalSearchQuery.toLowerCase());
      
      const matchesOutcomeFilter = 
        journalFilter === 'all' || 
        log.outcome === journalFilter;
      
      const matchesModuleFilter = 
        journalModuleFilter === 'all' || 
        log.module === journalModuleFilter;
      
      return matchesSearch && matchesOutcomeFilter && matchesModuleFilter;
    });
    
    // Appliquer le tri
    filtered = sortLogs(filtered, sortConfig.journal);
    
    return filtered;
  }, [debouncedJournalSearchQuery, journalFilter, journalModuleFilter, sortConfig.journal, sortLogs]);
  
  // Pagination pour les logs
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage.journal - 1) * itemsPerPage;
    return filteredAuditLogs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAuditLogs, currentPage.journal]);

  // Statistiques mémorisées
  const sessionsStats = useMemo(() => ({
    total: mockSessions.length,
    active: mockSessions.filter(s => s.status === 'active').length,
    expired: mockSessions.filter(s => s.status === 'expired').length,
    revoked: mockSessions.filter(s => s.status === 'revoked').length,
    withMFA: mockSessions.filter(s => s.mfaEnabled).length,
  }), []);

  const alertsStats = useMemo(() => ({
    total: mockFraudAlerts.length,
    new: mockFraudAlerts.filter(a => a.status === 'new').length,
    investigating: mockFraudAlerts.filter(a => a.status === 'investigating').length,
    resolved: mockFraudAlerts.filter(a => a.status === 'resolved').length,
    critical: mockFraudAlerts.filter(a => a.severity === 'critical').length,
  }), []);

  const journalStats = useMemo(() => ({
    total: mockAuditLogs.length,
    success: mockAuditLogs.filter(l => l.outcome === 'success').length,
    failed: mockAuditLogs.filter(l => l.outcome === 'failed').length,
    today: mockAuditLogs.filter(l => l.timestamp.includes('15/03/2024')).length,
  }), []);

  // Fonction pour rafraîchir les données
  const handleRefresh = useCallback(() => {
    setLastRefresh(new Date());
    // Ici, vous feriez un appel API pour rafraîchir les données
    showToast('Données actualisées', 'success');
  }, []);

  // Fonction pour gérer le tri
  const handleSort = useCallback((tab: 'sessions' | 'alerts' | 'journal', field: string) => {
    setSortConfig(prev => {
      const currentSort = prev[tab];
      const newDirection = currentSort?.field === field && currentSort.direction === 'asc' ? 'desc' : 'asc';
      return {
        ...prev,
        [tab]: { field, direction: newDirection },
      };
    });
    // Réinitialiser la page à 1 lors du tri
    setCurrentPage(prev => ({ ...prev, [tab]: 1 }));
  }, []);

  // Fonction pour obtenir l'icône de tri
  const getSortIcon = useCallback((tab: 'sessions' | 'alerts' | 'journal', field: string) => {
    const currentSort = sortConfig[tab];
    if (currentSort?.field === field) {
      return currentSort.direction === 'asc' ? ChevronUp : ChevronDown;
    }
    return Settings;
  }, [sortConfig]);

  // Fonction pour exporter en CSV
  const handleExportCSV = useCallback((type: 'sessions' | 'alerts' | 'journal') => {
    try {
      let data: any[] = [];
      let filename = '';
      let headers: string[] = [];

      if (type === 'sessions') {
        data = filteredSessions;
        filename = `sessions_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['Utilisateur', 'Email', 'Appareil', 'IP', 'Localisation', 'Statut', 'MFA', 'Dernière activité'];
      } else if (type === 'alerts') {
        data = filteredAlerts;
        filename = `alertes_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['Type', 'Gravité', 'Utilisateur', 'Description', 'Date', 'Statut', 'IP', 'Localisation'];
      } else if (type === 'journal') {
        data = filteredAuditLogs;
        filename = `journal_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['Action', 'Acteur', 'Module', 'Objet', 'Résultat', 'Date', 'IP'];
      }

      // Convertir en CSV
      const csvContent = [
        headers.join(','),
        ...data.map(item => {
          if (type === 'sessions') {
            return [
              item.userName,
              item.userEmail,
              item.device,
              item.ipAddress,
              item.location,
              item.status,
              item.mfaEnabled ? 'Oui' : 'Non',
              item.lastActivity,
            ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
          } else if (type === 'alerts') {
            return [
              item.type,
              item.severity,
              item.userName,
              item.description,
              item.timestamp,
              item.status,
              item.ipAddress || '',
              item.location || '',
            ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
          } else {
            return [
              item.action,
              item.actor,
              item.module,
              `${item.objectType} (${item.objectId})`,
              item.outcome,
              item.timestamp,
              item.ipAddress || '',
            ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
          }
        }),
      ].join('\n');

      // Télécharger
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);

      showToast(`Export ${type} réussi`, 'success');
    } catch (error) {
      showToast(`Erreur lors de l'export ${type}`, 'error');
    }
  }, [filteredSessions, filteredAlerts, filteredAuditLogs]);

  const handleRevokeSession = useCallback((sessionId: string) => {
    const session = mockSessions.find(s => s.id === sessionId);
    if (!session) {
      showToast('Session introuvable', 'error');
      return;
    }

    setConfirmAction({
      type: 'revoke_session',
      id: sessionId,
      title: 'Révoquer la session',
      message: `Êtes-vous sûr de vouloir révoquer la session de ${session.userName} ? Cette action est irréversible.`,
      onConfirm: async () => {
        try {
          setIsLoading(prev => ({ ...prev, revokeSession: true }));
          // Ici, vous feriez un appel API pour révoquer la session
          await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
          session.status = 'revoked';
          setConfirmAction(null);
          showToast(`Session de ${session.userName} révoquée avec succès`, 'success');
        } catch (error) {
          showToast('Erreur lors de la révocation de la session', 'error');
        } finally {
          setIsLoading(prev => ({ ...prev, revokeSession: false }));
        }
      },
    });
  }, []);

  // Fonction pour récupérer les utilisateurs d'un rôle
  const getRoleUsers = (roleId: string): RoleUser[] => {
    // Mock data - à remplacer par un appel API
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
      '3': [
        { id: 'u6', name: 'Kouassi Yao', email: 'k.yao@federation.ci', status: 'active', assignedAt: '05/02/2024', assignedBy: 'Jean Koné', lastActivity: 'Il y a 15 min' },
      ],
      '4': [
        { id: 'u7', name: 'Diallo Fatou', email: 'd.fatou@cpupme.ci', status: 'active', assignedAt: '10/02/2024', assignedBy: 'Marie Bamba', lastActivity: 'Il y a 45 min' },
      ],
    };
    return roleUsersMap[roleId] || [];
  };

  // Fonction pour récupérer l'historique d'un rôle
  const getRoleHistory = (roleId: string): RoleHistory[] => {
    // Mock data - à remplacer par un appel API
    const roleHistoryMap: Record<string, RoleHistory[]> = {
      '1': [
        {
          id: 'h1',
          action: 'created',
          actor: 'Admin System',
          actorEmail: 'admin@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '15/01/2024 10:30:45',
          details: 'Rôle Super Admin créé avec toutes les permissions système',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          metadata: {
            reason: 'Création du rôle système principal',
          },
        },
        {
          id: 'h2',
          action: 'permission_added',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '20/01/2024 14:15:32',
          details: 'Permission "Impersonation" ajoutée à la catégorie Comptes',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          changes: [
            { field: 'Permission', newValue: 'Impersonation (Comptes)' },
            { field: 'Catégorie', newValue: 'Comptes' },
            { field: 'Type', newValue: 'critical' },
          ],
          metadata: {
            reason: 'Nouvelle fonctionnalité d\'impersonation requise',
          },
        },
        {
          id: 'h3',
          action: 'user_assigned',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '22/01/2024 09:00:12',
          details: 'Utilisateur "Marie Bamba" assigné au rôle Super Admin',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          changes: [
            { field: 'Utilisateur', newValue: 'Marie Bamba (m.bamba@cpupme.ci)' },
            { field: 'Date d\'assignation', newValue: '22/01/2024 09:00' },
          ],
          metadata: {
            reason: 'Promotion au rôle Super Admin',
          },
        },
        {
          id: 'h4',
          action: 'updated',
          actor: 'Admin System',
          actorEmail: 'admin@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '25/01/2024 16:45:28',
          details: 'Description et niveau du rôle mis à jour',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          changes: [
            { field: 'Description', oldValue: 'Accès complet', newValue: 'Accès complet à toutes les fonctionnalités du système' },
            { field: 'Niveau', oldValue: '9', newValue: '10' },
          ],
          metadata: {
            reason: 'Mise à jour de la documentation du rôle',
          },
        },
        {
          id: 'h5',
          action: 'permission_removed',
          actor: 'Marie Bamba',
          actorEmail: 'm.bamba@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '28/01/2024 11:20:15',
          details: 'Permission "Supprimer un compte" temporairement retirée pour maintenance',
          ipAddress: '10.0.0.123',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0)',
          changes: [
            { field: 'Permission', oldValue: 'Supprimer un compte (Comptes)', newValue: '—' },
          ],
          metadata: {
            reason: 'Maintenance préventive - fonctionnalité temporairement désactivée',
            requiresApproval: true,
            approvedBy: 'Admin System',
            approvedAt: '28/01/2024 11:15:00',
          },
        },
        {
          id: 'h6',
          action: 'user_removed',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '30/01/2024 14:30:00',
          details: 'Utilisateur "Test User" retiré du rôle pour non-conformité',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          changes: [
            { field: 'Utilisateur', oldValue: 'Test User (test@cpupme.ci)', newValue: '—' },
          ],
          metadata: {
            reason: 'Retrait suite à audit de sécurité',
            requiresApproval: true,
            approvedBy: 'Admin System',
            approvedAt: '30/01/2024 14:25:00',
          },
        },
      ],
      '2': [
        {
          id: 'h7',
          action: 'created',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '20/01/2024 11:00:00',
          details: 'Rôle Admin Module créé pour la gestion des modules métier',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          metadata: {
            reason: 'Nouveau rôle requis pour la gestion des modules',
          },
        },
        {
          id: 'h8',
          action: 'user_assigned',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '25/01/2024 10:30:22',
          details: 'Utilisateur "Paul Yao" assigné au rôle Admin Module',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          changes: [
            { field: 'Utilisateur', newValue: 'Paul Yao (p.yao@cpupme.ci)' },
            { field: 'Date d\'assignation', newValue: '25/01/2024 10:30' },
          ],
          metadata: {
            reason: 'Nouvelle responsabilité - gestion des modules',
          },
        },
      ],
      '4': [
        {
          id: 'h9',
          action: 'created',
          actor: 'Admin System',
          actorEmail: 'admin@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '01/02/2024 08:00:00',
          details: 'Rôle Modérateur créé pour la modération du contenu',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          metadata: {
            reason: 'Création du rôle de modération',
          },
        },
        {
          id: 'h10',
          action: 'permission_added',
          actor: 'Jean Koné',
          actorEmail: 'j.kone@cpupme.ci',
          actorRole: 'Super Admin',
          timestamp: '02/02/2024 10:15:00',
          details: 'Permissions Marketplace ajoutées au rôle Modérateur',
          ipAddress: '192.168.1.45',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          changes: [
            { field: 'Permission', newValue: 'Voir Marketplace (Marketplace)' },
            { field: 'Permission', newValue: 'Modérer Marketplace (Marketplace)' },
          ],
          metadata: {
            reason: 'Extension des permissions de modération',
          },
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

  // Fonction pour calculer le niveau d'un rôle en fonction de ses permissions
  const calculateRoleLevel = (role: Role): number => {
    // Compter le nombre réel de permissions dans permissionsByCategory
    const actualPermissionsCount = role.permissionsByCategory.reduce(
      (sum, category) => sum + category.permissions.length,
      0
    );
    
    // Total des permissions dans le système (doit correspondre à ALL_PERMISSIONS_BY_CATEGORY dans EditRoleForm)
    const totalSystemPermissions = 30; // 6 Comptes + 6 IAM + 3 KYC + 3 Incubateur + 3 Marketplace + 3 Financement + 3 Formation + 3 CMS
    
    if (actualPermissionsCount === 0) return 1;
    if (actualPermissionsCount === totalSystemPermissions) return 10;
    
    const percentage = (actualPermissionsCount / totalSystemPermissions) * 100;
    const level = Math.max(1, Math.min(10, Math.round((percentage / 10) + 1)));
    return level;
  };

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

  // Fonction pour afficher un toast
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Fonction pour copier un rôle
  const handleCopyRole = useCallback((role: Role | null) => {
    if (!role) return;
    
    try {
      const roleText = `Rôle: ${role.name}\nDescription: ${role.description}\nType: ${role.type}\nUtilisateurs: ${role.usersCount}\nPermissions: ${role.permissionsCount}\nNiveau: ${role.level}/10\n\nPermissions par catégorie:\n${role.permissionsByCategory.map(cat => `\n${cat.name}:\n${cat.permissions.map(p => `  - ${p.name}`).join('\n')}`).join('\n')}`;
      
      navigator.clipboard.writeText(roleText).then(() => {
        showToast('Rôle copié dans le presse-papiers', 'success');
      }).catch(() => {
        showToast('Erreur lors de la copie', 'error');
      });
    } catch (error) {
      showToast('Erreur lors de la copie', 'error');
    }
  }, []);

  // Fonction pour sauvegarder les modifications d'un rôle
  const handleSaveRole = useCallback(async (updatedRole: Role) => {
    try {
      setIsLoading(prev => ({ ...prev, saveRole: true }));
      // Ici, vous feriez un appel API pour sauvegarder
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
      
      // Mettre à jour le rôle dans la liste mock
      const roleIndex = mockRoles.findIndex(r => r.id === updatedRole.id);
      if (roleIndex !== -1) {
        mockRoles[roleIndex] = updatedRole;
      }
      
      // Mettre à jour le rôle sélectionné
      setSelectedRole(updatedRole);
      setIsEditRoleOpen(false);
      setEditingRole(null);
      showToast('Rôle modifié avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de la modification du rôle', 'error');
    } finally {
      setIsLoading(prev => ({ ...prev, saveRole: false }));
    }
  }, []);

  // Fonction pour créer un nouveau rôle
  const handleCreateRole = useCallback(async (newRole: Role) => {
    try {
      setIsLoading(prev => ({ ...prev, createRole: true }));
      // Ici, vous feriez un appel API pour créer
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
      
      // Ajouter le nouveau rôle à la liste mock
      mockRoles.push(newRole);
      
      // Sélectionner le nouveau rôle
      setSelectedRole(newRole);
      setIsNewRoleOpen(false);
      showToast('Rôle créé avec succès', 'success');
    } catch (error) {
      showToast('Erreur lors de la création du rôle', 'error');
    } finally {
      setIsLoading(prev => ({ ...prev, createRole: false }));
    }
  }, []);

  // Fonction pour retirer un utilisateur d'un rôle
  const handleRemoveUserFromRole = useCallback((userId: string, roleId: string) => {
    const user = getRoleUsers(roleId).find(u => u.id === userId);
    if (!user) {
      showToast('Utilisateur introuvable', 'error');
      return;
    }

    setConfirmAction({
      type: 'remove_user',
      id: userId,
      title: 'Retirer l\'utilisateur du rôle',
      message: `Êtes-vous sûr de vouloir retirer ${user.name} de ce rôle ?`,
      onConfirm: async () => {
        try {
          // Ici, vous feriez un appel API pour retirer l'utilisateur
          await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
          
          // Mettre à jour le nombre d'utilisateurs du rôle
          const role = mockRoles.find(r => r.id === roleId);
          if (role) {
            role.usersCount = Math.max(0, role.usersCount - 1);
            // Mettre à jour le rôle sélectionné si c'est le même
            if (selectedRole && selectedRole.id === roleId) {
              setSelectedRole({ ...selectedRole, usersCount: role.usersCount });
            }
          }
          
          setConfirmAction(null);
          showToast('Utilisateur retiré du rôle avec succès', 'success');
        } catch (error) {
          showToast('Erreur lors du retrait de l\'utilisateur', 'error');
        }
      },
    });
  }, [selectedRole]);

  // Fonction pour assigner un utilisateur à un rôle
  const handleAssignUserToRole = useCallback(async (userId: string, userName: string, userEmail: string, roleId: string) => {
    try {
      setIsLoading(prev => ({ ...prev, assignUser: true }));
      // Ici, vous feriez un appel API pour assigner l'utilisateur
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
      
      // Mettre à jour le nombre d'utilisateurs du rôle
      const role = mockRoles.find(r => r.id === roleId);
      if (role) {
        role.usersCount = (role.usersCount || 0) + 1;
        // Mettre à jour le rôle sélectionné si c'est le même
        if (selectedRole && selectedRole.id === roleId) {
          setSelectedRole({ ...selectedRole, usersCount: role.usersCount });
        }
      }
      
      setIsAssignUserOpen(false);
      showToast(`Utilisateur ${userName} assigné au rôle avec succès`, 'success');
    } catch (error) {
      showToast('Erreur lors de l\'assignation de l\'utilisateur', 'error');
    } finally {
      setIsLoading(prev => ({ ...prev, assignUser: false }));
    }
  }, [selectedRole]);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">IAM & Sécurité</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestion des rôles, permissions et sécurité du système
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          className="gap-2"
          aria-label="Actualiser les données"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </Button>
      </div>
      
      {/* Indicateur de dernière actualisation */}
      <div className="text-xs text-slate-500 dark:text-slate-400">
        Dernière actualisation : {lastRefresh.toLocaleTimeString('fr-FR')}
      </div>

      {/* Statistiques rapides en haut */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <Shield className={`h-6 w-6 ${getRoleIconColor('blue')}`} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Rôles RBAC</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.totalRoles} rôles configurés</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <Lock className="h-6 w-6 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Sessions</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.activeSessions} actives</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <ShieldCheck className="h-6 w-6 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">MFA</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.mfaActive}% active</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <Eye className="h-6 w-6 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Impersonation</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.activeImpersonations} actives</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Gestion des Rôles & Permissions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Gestion des Rôles & Permissions</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Configuration RBAC avancée</p>
          </div>
          <Button 
            variant="primary" 
            className="gap-2"
            onClick={() => setIsNewRoleOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Nouveau rôle
          </Button>
        </div>

        {/* Onglets */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <nav className="flex gap-4 sm:gap-8 overflow-x-auto scrollbar-hide" aria-label="Onglets">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-3 px-1 border-b-2 whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : ''}`} />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Statistiques sous les onglets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <Shield className={`h-5 w-5 ${getRoleIconColor('blue')}`} />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Rôles</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.totalRoles} rôles configurés</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <Key className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Permissions</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.totalPermissions} permissions</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <Users className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Utilisateurs</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.totalUsers} utilisateurs adoptés</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Permissions critiques</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.criticalPermissions} permissions critiques</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu des onglets */}
      <div className="space-y-6">
        {/* Onglet Rôles & Permissions */}
        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Colonne gauche : Liste des rôles */}
            <div className="lg:col-span-1 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">Rôles</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600 focus:border-transparent"
                    aria-label="Rechercher un rôle"
                  />
                </div>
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
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-9 w-9 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyRole(selectedRole);
                          }}
                          title="Copier le rôle"
                          aria-label="Copier le rôle"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-9 w-9 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingRole(selectedRole);
                            setIsEditRoleOpen(true);
                          }}
                          title="Modifier le rôle"
                          aria-label="Modifier le rôle"
                        >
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
                        Niveau {calculateRoleLevel(selectedRole)}/10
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
                      <div role="tabpanel" id="role-permissions-panel" aria-labelledby="role-permissions-tab" className="space-y-5">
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
                                className={`group relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 hover:shadow-md ${getPermissionBadgeColor(permission.type)} ${isCritical ? 'ring-1 ring-red-200 dark:ring-red-800' : ''}`}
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
                      <div role="tabpanel" id="role-users-panel" aria-labelledby="role-users-tab" className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                              Utilisateurs avec ce rôle
                            </h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              {selectedRole.usersCount} utilisateur{selectedRole.usersCount > 1 ? 's' : ''} assigné{selectedRole.usersCount > 1 ? 's' : ''}
                            </p>
                          </div>
                          <Button 
                            variant="primary" 
                            size="sm" 
                            className="gap-2"
                            onClick={() => setIsAssignUserOpen(true)}
                          >
                            <UserPlus className="h-4 w-4" />
                            Assigner
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {getRoleUsers(selectedRole.id).map((user) => (
                            <div
                              key={user.id}
                              className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                              role="listitem"
                              aria-label={`Utilisateur ${user.name}`}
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
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="gap-2"
                                  onClick={() => {
                                    setSelectedUserId(user.id);
                                    setIsUser360Open(true);
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                  Voir
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                                  onClick={() => handleRemoveUserFromRole(user.id, selectedRole.id)}
                                >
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
                      <div role="tabpanel" id="role-history-panel" aria-labelledby="role-history-tab" className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                              Historique des modifications
                            </h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              Journal complet des actions effectuées sur ce rôle
                            </p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {getRoleHistory(selectedRole.id).length} entrée{getRoleHistory(selectedRole.id).length > 1 ? 's' : ''}
                          </Badge>
                        </div>
                        
                        <div className="space-y-4">
                          {getRoleHistory(selectedRole.id).map((entry, index) => {
                            const getActionIcon = () => {
                              switch (entry.action) {
                                case 'created':
                                  return { Icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' };
                                case 'updated':
                                  return { Icon: Edit2, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' };
                                case 'permission_added':
                                  return { Icon: UserPlus, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' };
                                case 'permission_removed':
                                  return { Icon: UserMinus, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' };
                                case 'user_assigned':
                                  return { Icon: UserCheck, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' };
                                case 'user_removed':
                                  return { Icon: UserX, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' };
                                case 'deleted':
                                  return { Icon: Trash2, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' };
                                default:
                                  return { Icon: Info, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800' };
                              }
                            };

                            const { Icon: ActionIcon, color, bg } = getActionIcon();
                            const isLast = index === getRoleHistory(selectedRole.id).length - 1;

                            return (
                              <div key={entry.id} className="relative">
                                {/* Ligne de connexion */}
                                {!isLast && (
                                  <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
                                )}
                                
                                <div className="flex items-start gap-4">
                                  {/* Icône d'action */}
                                  <div className={`flex-shrink-0 h-12 w-12 rounded-full ${bg} flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm`}>
                                    <ActionIcon className={`h-6 w-6 ${color}`} />
                                  </div>

                                  {/* Contenu */}
                                  <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                                    {/* En-tête */}
                                    <div className="flex items-start justify-between mb-3">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {getActionLabel(entry.action)}
                                          </p>
                                          {entry.metadata?.requiresApproval && (
                                            <Badge variant="outline" className="text-xs border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400">
                                              <AlertTriangle className="h-3 w-3 mr-1" />
                                              Approuvé
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-slate-600 dark:text-slate-400">{entry.details}</p>
                                      </div>
                                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 ml-4">
                                        <Clock className="h-3 w-3" />
                                        <span className="whitespace-nowrap">{entry.timestamp}</span>
                                      </div>
                                    </div>

                                    {/* Informations sur l'acteur */}
                                    <div className="flex items-center gap-4 mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                                      <div className="flex items-center gap-2">
                                        <Users className="h-3.5 w-3.5 text-slate-400" />
                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{entry.actor}</span>
                                        {entry.actorRole && (
                                          <Badge variant="outline" className="text-xs px-1.5 py-0">
                                            {entry.actorRole}
                                          </Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        <Mail className="h-3 w-3" />
                                        <span>{entry.actorEmail}</span>
                                      </div>
                                    </div>

                                    {/* Informations techniques */}
                                    {(entry.ipAddress || entry.userAgent) && (
                                      <div className="flex items-center gap-4 mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                                        {entry.ipAddress && (
                                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                            <Globe className="h-3 w-3" />
                                            <span className="font-mono">{entry.ipAddress}</span>
                                          </div>
                                        )}
                                        {entry.userAgent && (
                                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                            <Monitor className="h-3 w-3" />
                                            <span className="truncate max-w-xs">{entry.userAgent}</span>
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {/* Motif */}
                                    {entry.metadata?.reason && (
                                      <div className="mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                                        <div className="flex items-start gap-2">
                                          <Info className="h-3.5 w-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                                          <div>
                                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Motif</p>
                                            <p className="text-xs text-slate-700 dark:text-slate-300">{entry.metadata.reason}</p>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* Approbation */}
                                    {entry.metadata?.approvedBy && (
                                      <div className="mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                                        <div className="flex items-center gap-2">
                                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                          <div>
                                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Approuvé par</p>
                                            <p className="text-xs text-slate-700 dark:text-slate-300">
                                              {entry.metadata.approvedBy}
                                              {entry.metadata.approvedAt && (
                                                <span className="text-slate-500 dark:text-slate-400 ml-2">
                                                  le {entry.metadata.approvedAt}
                                                </span>
                                              )}
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* Changements */}
                                    {entry.changes && entry.changes.length > 0 && (
                                      <div>
                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">
                                          Modifications
                                        </p>
                                        <div className="space-y-2">
                                          {entry.changes.map((change, idx) => (
                                            <div key={idx} className="flex items-start gap-3 p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                                              <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                                                  {change.field}
                                                </p>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                  {change.oldValue && (
                                                    <div className="flex items-center gap-1.5">
                                                      <span className="text-xs text-slate-500 dark:text-slate-400">Ancien:</span>
                                                      <span className="text-xs px-2 py-0.5 rounded bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 line-through">
                                                        {change.oldValue}
                                                      </span>
                                                    </div>
                                                  )}
                                                  {change.newValue && (
                                                    <div className="flex items-center gap-1.5">
                                                      {change.oldValue && (
                                                        <ChevronRight className="h-3 w-3 text-slate-400" />
                                                      )}
                                                      <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {change.oldValue ? 'Nouveau:' : 'Valeur:'}
                                                      </span>
                                                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                                        {change.newValue}
                                                      </span>
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {getRoleHistory(selectedRole.id).length === 0 && (
                          <div className="text-center py-12">
                            <History className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                            <p className="text-sm text-slate-500 dark:text-slate-400">Aucun historique disponible</p>
                          </div>
                        )}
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
        )}

        {/* Onglet Sessions */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Key className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{sessionsStats.total}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Actives</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{sessionsStats.active}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <Clock className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Expirées</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{sessionsStats.expired}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                    <Ban className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Révoquées</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{sessionsStats.revoked}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <ShieldCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Avec MFA</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{sessionsStats.withMFA}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Barre de recherche et filtres */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={sessionSearchQuery}
                  onChange={(e) => setSessionSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom, email, IP ou localisation..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('sessions', 'userName')}
                  className="gap-2"
                  aria-label={`Trier par nom d'utilisateur ${sortConfig.sessions?.field === 'userName' ? (sortConfig.sessions.direction === 'asc' ? 'croissant' : 'décroissant') : ''}`}
                  title={`Trier par nom d'utilisateur ${sortConfig.sessions?.field === 'userName' ? (sortConfig.sessions.direction === 'asc' ? '(croissant)' : '(décroissant)') : ''}`}
                >
                  {(() => {
                    const SortIcon = getSortIcon('sessions', 'userName');
                    return <SortIcon className="h-4 w-4" />;
                  })()}
                  Trier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportCSV('sessions')}
                  className="gap-2"
                  aria-label="Exporter les sessions"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant={sessionFilter === 'all' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSessionFilter('all')}
                >
                  Toutes
                </Button>
                <Button
                  variant={sessionFilter === 'active' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSessionFilter('active')}
                >
                  Actives
                </Button>
                <Button
                  variant={sessionFilter === 'expired' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSessionFilter('expired')}
                >
                  Expirées
                </Button>
                <Button
                  variant={sessionFilter === 'revoked' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSessionFilter('revoked')}
                >
                  Révoquées
                </Button>
              </div>
            </div>

            {/* Liste des sessions */}
            <div className="space-y-4">
              {paginatedSessions.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <Key className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">Aucune session trouvée</p>
                </div>
              ) : (
                paginatedSessions.map((session) => {
                  const DeviceIcon = getDeviceIcon(session.device);
                  const getStatusColor = () => {
                    switch (session.status) {
                      case 'active':
                        return 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20';
                      case 'expired':
                        return 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800';
                      case 'revoked':
                        return 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20';
                      default:
                        return 'border-slate-200 dark:border-slate-800';
                    }
                  };

                  return (
                    <div
                      key={session.id}
                      className={`bg-white dark:bg-slate-900 rounded-lg border-2 ${getStatusColor()} p-5 shadow-sm hover:shadow-md transition-all`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          {/* Icône appareil */}
                          <div className={`p-3 rounded-lg ${
                            session.status === 'active'
                              ? 'bg-emerald-100 dark:bg-emerald-900/30'
                              : session.status === 'expired'
                              ? 'bg-slate-100 dark:bg-slate-800'
                              : 'bg-red-100 dark:bg-red-900/30'
                          }`}>
                            <DeviceIcon className={`h-6 w-6 ${
                              session.status === 'active'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : session.status === 'expired'
                                ? 'text-slate-600 dark:text-slate-400'
                                : 'text-red-600 dark:text-red-400'
                            }`} />
                          </div>

                          {/* Informations utilisateur */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                {session.userName}
                              </h4>
                              {session.isCurrent && (
                                <Badge variant="outline" className="text-xs border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                                  Session actuelle
                                </Badge>
                              )}
                              {session.mfaEnabled && (
                                <Badge variant="outline" className="text-xs border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400">
                                  <ShieldCheck className="h-3 w-3 mr-1" />
                                  MFA
                                </Badge>
                              )}
                              <Badge variant="outline" className={`text-xs ${
                                session.status === 'active'
                                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                  : session.status === 'expired'
                                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                  : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                              }`}>
                                {session.status === 'active' ? 'Actif' : session.status === 'expired' ? 'Expiré' : 'Révoqué'}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{session.userEmail}</p>
                            {session.userRole && (
                              <Badge variant="outline" className="text-xs mb-3">
                                {session.userRole}
                              </Badge>
                            )}

                            {/* Détails de l'appareil */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Appareil</p>
                                <div className="flex items-center gap-2">
                                  <DeviceIcon className="h-4 w-4 text-slate-400" />
                                  <p className="text-sm text-slate-700 dark:text-slate-300">
                                    {session.deviceName || session.device}
                                  </p>
                                </div>
                                {session.os && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{session.os}</p>
                                )}
                                {session.browser && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400">{session.browser}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Localisation</p>
                                <div className="flex items-center gap-1.5">
                                  <Globe className="h-4 w-4 text-slate-400" />
                                  <p className="text-sm text-slate-700 dark:text-slate-300">{session.location}</p>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Adresse IP</p>
                                <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{session.ipAddress}</p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Activité</p>
                                <div className="flex items-center gap-1.5">
                                  <Clock className="h-4 w-4 text-slate-400" />
                                  <p className="text-sm text-slate-700 dark:text-slate-300">{session.lastActivity}</p>
                                </div>
                                {session.duration && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Durée: {session.duration}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 ml-4">
                          {session.status === 'active' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedSession(session);
                                  setIsDrawerOpen(true);
                                }}
                                className="gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                Voir
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRevokeSession(session.id)}
                                className="gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                              >
                                <LogOut className="h-4 w-4" />
                                Révoquer
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Pagination pour les sessions */}
              {filteredSessions.length > itemsPerPage && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Affichage de {(currentPage.sessions - 1) * itemsPerPage + 1} à {Math.min(currentPage.sessions * itemsPerPage, filteredSessions.length)} sur {filteredSessions.length} sessions
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, sessions: prev.sessions - 1 }))}
                      disabled={currentPage.sessions === 1}
                      aria-label="Page précédente"
                    >
                      Précédent
                    </Button>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Page {currentPage.sessions} sur {Math.ceil(filteredSessions.length / itemsPerPage)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, sessions: prev.sessions + 1 }))}
                      disabled={currentPage.sessions >= Math.ceil(filteredSessions.length / itemsPerPage)}
                      aria-label="Page suivante"
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Onglet Alertes */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{alertsStats.total}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Nouvelles</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{alertsStats.new}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                    <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">En investigation</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{alertsStats.investigating}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Résolues</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{alertsStats.resolved}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Critiques</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{alertsStats.critical}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Barre de recherche et filtres */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={alertSearchQuery}
                  onChange={(e) => setAlertSearchQuery(e.target.value)}
                  placeholder="Rechercher par utilisateur, description, IP ou type..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('alerts', 'timestamp')}
                  className="gap-2"
                  aria-label={`Trier par date ${sortConfig.alerts?.field === 'timestamp' ? (sortConfig.alerts.direction === 'asc' ? 'croissant' : 'décroissant') : ''}`}
                  title={`Trier par date ${sortConfig.alerts?.field === 'timestamp' ? (sortConfig.alerts.direction === 'asc' ? '(croissant)' : '(décroissant)') : ''}`}
                >
                  {(() => {
                    const SortIcon = getSortIcon('alerts', 'timestamp');
                    return <SortIcon className="h-4 w-4" />;
                  })()}
                  Trier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportCSV('alerts')}
                  className="gap-2"
                  aria-label="Exporter les alertes"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant={alertFilter === 'all' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('all')}
                >
                  Toutes
                </Button>
                <Button
                  variant={alertFilter === 'new' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('new')}
                >
                  Nouvelles
                </Button>
                <Button
                  variant={alertFilter === 'investigating' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('investigating')}
                >
                  En investigation
                </Button>
                <Button
                  variant={alertFilter === 'resolved' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('resolved')}
                >
                  Résolues
                </Button>
                <select
                  value={alertSeverityFilter}
                  onChange={(e) => setAlertSeverityFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                >
                  <option value="all">Toutes gravités</option>
                  <option value="low">Faible</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Élevée</option>
                  <option value="critical">Critique</option>
                </select>
              </div>
            </div>

            {/* Liste des alertes */}
            <div className="space-y-4">
              {paginatedAlerts.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <AlertTriangle className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">Aucune alerte trouvée</p>
                </div>
              ) : (
                paginatedAlerts.map((alert) => {
                  const getSeverityIcon = () => {
                    switch (alert.severity) {
                      case 'critical':
                        return { Icon: AlertTriangle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' };
                      case 'high':
                        return { Icon: AlertTriangle, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' };
                      case 'medium':
                        return { Icon: AlertCircle, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-900/30' };
                      case 'low':
                        return { Icon: Info, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' };
                      default:
                        return { Icon: AlertTriangle, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800' };
                    }
                  };

                  const { Icon: SeverityIcon, color, bg } = getSeverityIcon();
                  const getStatusColor = () => {
                    switch (alert.status) {
                      case 'new':
                        return 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20';
                      case 'investigating':
                        return 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20';
                      case 'resolved':
                        return 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20';
                      case 'false_positive':
                        return 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800';
                      default:
                        return 'border-slate-200 dark:border-slate-800';
                    }
                  };

                  return (
                    <div
                      key={alert.id}
                      className={`bg-white dark:bg-slate-900 rounded-lg border-2 ${getStatusColor()} p-5 shadow-sm hover:shadow-md transition-all`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          {/* Icône de gravité */}
                          <div className={`p-3 rounded-lg ${bg}`}>
                            <SeverityIcon className={`h-6 w-6 ${color}`} />
                          </div>

                          {/* Informations de l'alerte */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                {alert.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </h4>
                              <Badge variant="outline" className={`text-xs border-2 ${getSeverityColor(alert.severity)}`}>
                                {alert.severity.toUpperCase()}
                              </Badge>
                              <Badge variant="outline" className={`text-xs ${
                                alert.status === 'new'
                                  ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                  : alert.status === 'investigating'
                                  ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                                  : alert.status === 'resolved'
                                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}>
                                {alert.status === 'new' ? 'Nouveau' : alert.status === 'investigating' ? 'En investigation' : alert.status === 'resolved' ? 'Résolu' : 'Faux positif'}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{alert.description}</p>

                            {/* Détails */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Utilisateur</p>
                                <div className="flex items-center gap-1.5">
                                  <Users className="h-4 w-4 text-slate-400" />
                                  <p className="text-sm text-slate-700 dark:text-slate-300">{alert.userName}</p>
                                </div>
                                {alert.userEmail && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{alert.userEmail}</p>
                                )}
                              </div>
                              {alert.ipAddress && (
                                <div>
                                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Adresse IP</p>
                                  <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{alert.ipAddress}</p>
                                </div>
                              )}
                              {alert.location && (
                                <div>
                                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Localisation</p>
                                  <div className="flex items-center gap-1.5">
                                    <Globe className="h-4 w-4 text-slate-400" />
                                    <p className="text-sm text-slate-700 dark:text-slate-300">{alert.location}</p>
                                  </div>
                                </div>
                              )}
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Date</p>
                                <div className="flex items-center gap-1.5">
                                  <Clock className="h-4 w-4 text-slate-400" />
                                  <p className="text-sm text-slate-700 dark:text-slate-300">{alert.timestamp}</p>
                                </div>
                              </div>
                            </div>

                            {/* Informations supplémentaires */}
                            {(alert.assignedTo || alert.resolvedBy || alert.actionTaken) && (
                              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                                {alert.assignedTo && (
                                  <div className="flex items-center gap-2">
                                    <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Assigné à: <span className="font-medium text-slate-700 dark:text-slate-300">{alert.assignedTo}</span>
                                    </p>
                                  </div>
                                )}
                                {alert.resolvedBy && (
                                  <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Résolu par: <span className="font-medium text-slate-700 dark:text-slate-300">{alert.resolvedBy}</span>
                                      {alert.resolvedAt && (
                                        <span className="ml-2">le {alert.resolvedAt}</span>
                                      )}
                                    </p>
                                  </div>
                                )}
                                {alert.actionTaken && (
                                  <div className="flex items-start gap-2">
                                    <Info className="h-3.5 w-3.5 text-slate-400 mt-0.5" />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      Action: <span className="font-medium text-slate-700 dark:text-slate-300">{alert.actionTaken}</span>
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-2"
                            onClick={() => {
                              setSelectedAlert(alert);
                              setIsAlertDrawerOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                            Voir
                          </Button>
                          {alert.status === 'new' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Résoudre
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Pagination pour les alertes */}
              {filteredAlerts.length > itemsPerPage && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Affichage de {(currentPage.alerts - 1) * itemsPerPage + 1} à {Math.min(currentPage.alerts * itemsPerPage, filteredAlerts.length)} sur {filteredAlerts.length} alertes
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, alerts: prev.alerts - 1 }))}
                      disabled={currentPage.alerts === 1}
                      aria-label="Page précédente"
                    >
                      Précédent
                    </Button>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Page {currentPage.alerts} sur {Math.ceil(filteredAlerts.length / itemsPerPage)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, alerts: prev.alerts + 1 }))}
                      disabled={currentPage.alerts >= Math.ceil(filteredAlerts.length / itemsPerPage)}
                      aria-label="Page suivante"
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Onglet Journal */}
        {activeTab === 'journal' && (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{journalStats.total}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Réussies</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{journalStats.success}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Échouées</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{journalStats.failed}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Aujourd'hui</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{journalStats.today}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Barre de recherche et filtres */}
            <div className="flex flex-col gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={journalSearchQuery}
                  onChange={(e) => setJournalSearchQuery(e.target.value)}
                  placeholder="Rechercher par acteur, action, module ou détails..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                  aria-label="Rechercher dans le journal"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('journal', 'timestamp')}
                  className="gap-2"
                  aria-label={`Trier par date ${sortConfig.journal?.field === 'timestamp' ? (sortConfig.journal.direction === 'asc' ? 'croissant' : 'décroissant') : ''}`}
                  title={`Trier par date ${sortConfig.journal?.field === 'timestamp' ? (sortConfig.journal.direction === 'asc' ? '(croissant)' : '(décroissant)') : ''}`}
                >
                  {(() => {
                    const SortIcon = getSortIcon('journal', 'timestamp');
                    return <SortIcon className="h-4 w-4" />;
                  })()}
                  Trier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportCSV('journal')}
                  className="gap-2"
                  aria-label="Exporter le journal"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant={journalFilter === 'all' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setJournalFilter('all')}
                >
                  Tous
                </Button>
                <Button
                  variant={journalFilter === 'success' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setJournalFilter('success')}
                >
                  Réussies
                </Button>
                <Button
                  variant={journalFilter === 'failed' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setJournalFilter('failed')}
                >
                  Échouées
                </Button>
                <select
                  value={journalModuleFilter}
                  onChange={(e) => setJournalModuleFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-600"
                >
                  <option value="all">Tous les modules</option>
                  <option value="IAM & Sécurité">IAM & Sécurité</option>
                  <option value="Authentification">Authentification</option>
                  <option value="Audit">Audit</option>
                </select>
              </div>
            </div>

            {/* Liste des logs */}
            <div className="space-y-4">
              {paginatedLogs.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">Aucun log trouvé</p>
                </div>
              ) : (
                paginatedLogs.map((log, index) => {
                  const getOutcomeIcon = () => {
                    switch (log.outcome) {
                      case 'success':
                        return { Icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' };
                      case 'failed':
                        return { Icon: XCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' };
                      case 'partial':
                        return { Icon: AlertCircle, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-900/30' };
                      default:
                        return { Icon: Info, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800' };
                    }
                  };

                  const { Icon: OutcomeIcon, color, bg } = getOutcomeIcon();
                  const isLast = index === filteredAuditLogs.length - 1;

                  return (
                    <div key={log.id} className="relative">
                      {/* Ligne de connexion */}
                      {!isLast && (
                        <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
                      )}
                      
                      <div className="flex items-start gap-4">
                        {/* Icône de résultat */}
                        <div className={`flex-shrink-0 h-12 w-12 rounded-full ${bg} flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm`}>
                          <OutcomeIcon className={`h-6 w-6 ${color}`} />
                        </div>

                        {/* Contenu */}
                        <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                          {/* En-tête */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-slate-900 dark:text-slate-100">
                                  {log.action}
                                </p>
                                <Badge variant="outline" className={`text-xs ${
                                  log.outcome === 'success'
                                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                    : log.outcome === 'failed'
                                    ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                    : 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                                }`}>
                                  {log.outcome === 'success' ? 'Réussi' : log.outcome === 'failed' ? 'Échoué' : 'Partiel'}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {log.module}
                                </Badge>
                              </div>
                              {log.details && (
                                <p className="text-sm text-slate-600 dark:text-slate-400">{log.details}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 ml-4">
                              <Clock className="h-3 w-3" />
                              <span className="whitespace-nowrap">{log.timestamp}</span>
                            </div>
                          </div>

                          {/* Informations sur l'acteur */}
                          <div className="flex items-center gap-4 mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                              <Users className="h-3.5 w-3.5 text-slate-400" />
                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{log.actor}</span>
                              {log.actorRole && (
                                <Badge variant="outline" className="text-xs px-1.5 py-0">
                                  {log.actorRole}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Mail className="h-3 w-3" />
                              <span>{log.actorEmail}</span>
                            </div>
                          </div>

                          {/* Informations techniques */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                            <div>
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Objet</p>
                              <p className="text-xs text-slate-700 dark:text-slate-300">
                                {log.objectType} ({log.objectId})
                              </p>
                            </div>
                            {log.ipAddress && (
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">IP</p>
                                <div className="flex items-center gap-1.5">
                                  <Globe className="h-3 w-3 text-slate-400" />
                                  <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{log.ipAddress}</span>
                                </div>
                              </div>
                            )}
                            {log.userAgent && (
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Appareil</p>
                                <div className="flex items-center gap-1.5">
                                  <Monitor className="h-3 w-3 text-slate-400" />
                                  <span className="text-xs text-slate-700 dark:text-slate-300 truncate max-w-xs">{log.userAgent}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Changements */}
                          {log.changes && log.changes.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">
                                Modifications
                              </p>
                              <div className="space-y-2">
                                {log.changes.map((change, idx) => (
                                  <div key={idx} className="flex items-start gap-3 p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                                        {change.field}
                                      </p>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        {change.oldValue && (
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Ancien:</span>
                                            <span className="text-xs px-2 py-0.5 rounded bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 line-through">
                                              {change.oldValue}
                                            </span>
                                          </div>
                                        )}
                                        {change.newValue && (
                                          <div className="flex items-center gap-1.5">
                                            {change.oldValue && (
                                              <ChevronRight className="h-3 w-3 text-slate-400" />
                                            )}
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                              {change.oldValue ? 'Nouveau:' : 'Valeur:'}
                                            </span>
                                            <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                              {change.newValue}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Pagination pour les logs */}
              {filteredAuditLogs.length > itemsPerPage && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Affichage de {(currentPage.journal - 1) * itemsPerPage + 1} à {Math.min(currentPage.journal * itemsPerPage, filteredAuditLogs.length)} sur {filteredAuditLogs.length} logs
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, journal: prev.journal - 1 }))}
                      disabled={currentPage.journal === 1}
                      aria-label="Page précédente"
                    >
                      Précédent
                    </Button>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Page {currentPage.journal} sur {Math.ceil(filteredAuditLogs.length / itemsPerPage)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => ({ ...prev, journal: prev.journal + 1 }))}
                      disabled={currentPage.journal >= Math.ceil(filteredAuditLogs.length / itemsPerPage)}
                      aria-label="Page suivante"
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}


      </div>
      
      {/* Modal de confirmation */}
      {confirmAction && (
        <ConfirmModal
          isOpen={!!confirmAction}
          onClose={() => setConfirmAction(null)}
          onConfirm={confirmAction.onConfirm}
          title={confirmAction.title}
          message={confirmAction.message}
          variant={confirmAction.type.includes('revoke') || confirmAction.type.includes('remove') ? 'danger' : 'warning'}
          isLoading={isLoading.revokeSession || isLoading.resolveAlert}
        />
      )}

      {/* Drawer de détails */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedRole(null);
          setSelectedSession(null);
        }}
        title={selectedRole ? "Détails du rôle" : selectedSession ? "Détails de la session" : "Détails"}
        size="md"
      >
        {selectedRole && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">{selectedRole.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{selectedRole.description}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Type</label>
                <Badge variant="outline" className={`mt-1 ${
                  selectedRole.type === 'rbac'
                    ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                    : 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400'
                }`}>
                  {selectedRole.type.toUpperCase()}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nombre d'utilisateurs</label>
                <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">{selectedRole.usersCount}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Permissions</label>
                <div className="mt-2 space-y-2">
                  {selectedRole.permissions.length === 1 && selectedRole.permissions[0] === '*' ? (
                    <Badge variant="outline" className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400">
                      Toutes les permissions
                    </Badge>
                  ) : (
                    selectedRole.permissions.map((permission, idx) => (
                      <Badge key={idx} variant="outline" className="mr-2 mb-2">
                        {permission}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Statut</label>
                <Badge variant="outline" className={`mt-1 ${
                  selectedRole.status === 'active'
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {selectedRole.status === 'active' ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Créé le</label>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{selectedRole.createdAt}</p>
              </div>
            </div>
          </div>
        )}

        {selectedSession && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">Session de {selectedSession.userName}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{selectedSession.userEmail}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Appareil</label>
                <div className="flex items-center gap-2 mt-1">
                  {(() => {
                    const DeviceIcon = getDeviceIcon(selectedSession.device);
                    return <DeviceIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />;
                  })()}
                  <span className="text-sm text-slate-900 dark:text-slate-100 capitalize">{selectedSession.device}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Adresse IP</label>
                <p className="text-sm text-slate-900 dark:text-slate-100 mt-1 font-mono">{selectedSession.ipAddress}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Localisation</label>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{selectedSession.location}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">User Agent</label>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 text-xs break-all">{selectedSession.userAgent}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Créée le</label>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{selectedSession.createdAt}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dernière activité</label>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{selectedSession.lastActivity}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Statut</label>
                <Badge variant="outline" className={`mt-1 ${
                  selectedSession.status === 'active'
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : selectedSession.status === 'expired'
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                }`}>
                  {selectedSession.status === 'active' ? 'Actif' : selectedSession.status === 'expired' ? 'Expiré' : 'Révoqué'}
                </Badge>
              </div>
              {selectedSession.status === 'active' && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <Button variant="danger" className="w-full" onClick={() => {
                    // Action gérée par handleRevokeSession avec confirmation
                    setIsDrawerOpen(false);
                  }}>
                    <Ban className="h-4 w-4 mr-2" />
                    Révoquer la session
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Drawer de filtres */}
      <Drawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title="Filtres"
        size="sm"
      >
        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Statut</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Actif</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Inactif</span>
              </label>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setIsFilterOpen(false)}>
                Réinitialiser
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => setIsFilterOpen(false)}>
                Appliquer
              </Button>
            </div>
          </div>
        </div>
      </Drawer>

      {/* Drawer pour modifier un rôle */}
      <Drawer
        isOpen={isEditRoleOpen}
        onClose={() => {
          setIsEditRoleOpen(false);
          setEditingRole(null);
        }}
        title="Modifier le rôle"
        size="lg"
      >
        {editingRole && (
          <EditRoleForm
            role={editingRole}
            onSave={handleSaveRole}
            onCancel={() => {
              setIsEditRoleOpen(false);
              setEditingRole(null);
            }}
          />
        )}
      </Drawer>

      {/* Drawer pour créer un nouveau rôle */}
      <Drawer
        isOpen={isNewRoleOpen}
        onClose={() => {
          setIsNewRoleOpen(false);
        }}
        title="Nouveau rôle"
        size="lg"
      >
        <NewRoleForm
          onSave={handleCreateRole}
          onCancel={() => {
            setIsNewRoleOpen(false);
          }}
        />
      </Drawer>

      {/* Drawer pour assigner un utilisateur à un rôle */}
      <Drawer
        isOpen={isAssignUserOpen}
        onClose={() => {
          setIsAssignUserOpen(false);
        }}
        title="Assigner un utilisateur"
        size="lg"
      >
        {selectedRole && (
          <AssignUserForm
            roleId={selectedRole.id}
            roleName={selectedRole.name}
            onAssign={handleAssignUserToRole}
            onCancel={() => {
              setIsAssignUserOpen(false);
            }}
          />
        )}
      </Drawer>

      {/* Drawer pour voir les détails d'une alerte */}
      <Drawer
        isOpen={isAlertDrawerOpen}
        onClose={() => {
          setIsAlertDrawerOpen(false);
          setSelectedAlert(null);
        }}
        title="Détails de l'alerte"
        size="lg"
      >
        {selectedAlert && (
          <div className="p-6 space-y-6">
            {/* En-tête */}
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {selectedAlert.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{selectedAlert.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`text-xs border-2 ${getSeverityColor(selectedAlert.severity)}`}>
                    {selectedAlert.severity.toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className={`text-xs ${
                    selectedAlert.status === 'new'
                      ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                      : selectedAlert.status === 'investigating'
                      ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                      : selectedAlert.status === 'resolved'
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {selectedAlert.status === 'new' ? 'Nouveau' : selectedAlert.status === 'investigating' ? 'En investigation' : selectedAlert.status === 'resolved' ? 'Résolu' : 'Faux positif'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Informations utilisateur */}
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Utilisateur concerné</h4>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{selectedAlert.userName}</p>
                      {selectedAlert.userEmail && (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{selectedAlert.userEmail}</p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ID: {selectedAlert.userId}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations techniques */}
              <div>
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Informations techniques</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedAlert.ipAddress && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-slate-400" />
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Adresse IP</label>
                      </div>
                      <p className="text-sm font-mono text-slate-900 dark:text-slate-100">{selectedAlert.ipAddress}</p>
                    </div>
                  )}
                  {selectedAlert.location && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-slate-400" />
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Localisation</label>
                      </div>
                      <p className="text-sm text-slate-900 dark:text-slate-100">{selectedAlert.location}</p>
                    </div>
                  )}
                  {selectedAlert.device && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Monitor className="h-4 w-4 text-slate-400" />
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Appareil</label>
                      </div>
                      <p className="text-sm text-slate-900 dark:text-slate-100 capitalize">{selectedAlert.device}</p>
                    </div>
                  )}
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Date & Heure</label>
                    </div>
                    <p className="text-sm text-slate-900 dark:text-slate-100">{selectedAlert.timestamp}</p>
                  </div>
                </div>
              </div>

              {/* Informations de gestion */}
              {(selectedAlert.assignedTo || selectedAlert.resolvedBy || selectedAlert.actionTaken) && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Gestion de l'alerte</h4>
                  <div className="space-y-3">
                    {selectedAlert.assignedTo && (
                      <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2 mb-1">
                          <UserCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assigné à</label>
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{selectedAlert.assignedTo}</p>
                      </div>
                    )}
                    {selectedAlert.resolvedBy && (
                      <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Résolu par</label>
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{selectedAlert.resolvedBy}</p>
                        {selectedAlert.resolvedAt && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Le {selectedAlert.resolvedAt}</p>
                        )}
                      </div>
                    )}
                    {selectedAlert.actionTaken && (
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                          <Info className="h-4 w-4 text-slate-400" />
                          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Action prise</label>
                        </div>
                        <p className="text-sm text-slate-900 dark:text-slate-100">{selectedAlert.actionTaken}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              {selectedAlert.status === 'new' && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => {
                        // Ici, vous feriez un appel API pour résoudre l'alerte
                        setConfirmAction({
                          type: 'resolve_alert',
                          id: selectedAlert.id,
                          title: 'Résoudre l\'alerte',
                          message: `Êtes-vous sûr de vouloir résoudre cette alerte ?`,
                          onConfirm: async () => {
                            try {
                              setIsLoading(prev => ({ ...prev, resolveAlert: true }));
                              // Ici, vous feriez un appel API pour résoudre l'alerte
                              await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
                              const alert = mockFraudAlerts.find(a => a.id === selectedAlert.id);
                              if (alert) {
                                alert.status = 'resolved';
                                alert.resolvedBy = 'Super Admin';
                                alert.resolvedAt = new Date().toLocaleString('fr-FR');
                                alert.actionTaken = 'Alerte résolue manuellement';
                              }
                              setConfirmAction(null);
                              setIsAlertDrawerOpen(false);
                              setSelectedAlert(null);
                              showToast('Alerte résolue avec succès', 'success');
                            } catch (error) {
                              showToast('Erreur lors de la résolution de l\'alerte', 'error');
                            } finally {
                              setIsLoading(prev => ({ ...prev, resolveAlert: false }));
                            }
                          },
                        });
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Résoudre l'alerte
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        // Ici, vous feriez un appel API pour marquer comme faux positif
                        setConfirmAction({
                          type: 'false_positive_alert',
                          id: selectedAlert.id,
                          title: 'Marquer comme faux positif',
                          message: `Êtes-vous sûr de vouloir marquer cette alerte comme faux positif ?`,
                          onConfirm: async () => {
                            try {
                              // Ici, vous feriez un appel API pour marquer comme faux positif
                              await new Promise(resolve => setTimeout(resolve, 500)); // Simulation
                              const alert = mockFraudAlerts.find(a => a.id === selectedAlert.id);
                              if (alert) {
                                alert.status = 'false_positive';
                                alert.resolvedBy = 'Super Admin';
                                alert.resolvedAt = new Date().toLocaleString('fr-FR');
                                alert.actionTaken = 'Marquée comme faux positif';
                              }
                              setConfirmAction(null);
                              setIsAlertDrawerOpen(false);
                              setSelectedAlert(null);
                              showToast('Alerte marquée comme faux positif', 'info');
                            } catch (error) {
                              showToast('Erreur lors du marquage de l\'alerte', 'error');
                            }
                          },
                        });
                      }}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Faux positif
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* User360 Drawer pour voir les détails d'un utilisateur */}
      {selectedUserId && (
        <User360
          isOpen={isUser360Open}
          onClose={() => {
            setIsUser360Open(false);
            setSelectedUserId(null);
          }}
          compteId={selectedUserId}
          data={getUser360Data(selectedUserId) || {
            identite: {
              nom: getRoleUsers(selectedRole?.id || '').find(u => u.id === selectedUserId)?.name || 'Utilisateur',
              email: getRoleUsers(selectedRole?.id || '').find(u => u.id === selectedUserId)?.email || '',
            },
            localisation: {},
            secteur: {},
            affiliations: [],
            historiqueAbonnements: [],
            modulesDroits: [],
            badges: [],
            contenus: [],
            transactions: [],
            historique: [],
            sanctions: [],
          }}
        />
      )}

      {/* Toast Container */}
      {toasts.length > 0 && <ToastContainer toasts={toasts} onRemove={removeToast} />}
    </div>
  );
}
            
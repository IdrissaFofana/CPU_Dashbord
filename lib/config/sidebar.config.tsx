import {
  LayoutDashboard,
  Users,
  Shield,
  FileCheck,
  Database,
  FileText,
  Settings,
  Box,
  Store,
  Award,
  Briefcase,
  Wallet,
  GraduationCap,
  Calendar,
  BarChart3,
  Headphones,
  History,
  Activity,
} from 'lucide-react';
import { SidebarItem, SidebarSection } from '@/components/layout/Sidebar';

// Sections de la sidebar selon le design Lovable
export const sidebarSections: SidebarSection[] = [
  {
    title: 'PRINCIPAL',
    items: [
      { label: 'Cockpit', href: '/', icon: LayoutDashboard },
      { label: 'Contrôle Comptes', href: '/controle-comptes', icon: Users },
      { label: 'IAM & Sécurité', href: '/iam-securite', icon: Shield },
      { label: 'KYC & Conformité', href: '/kyc-conformite', icon: FileCheck },
    ],
  },
  {
    title: 'CONFIGURATION',
    items: [
      { label: 'Référentiels', href: '/referentiels', icon: Database },
      { label: 'CMS Site', href: '/cms-site', icon: FileText },
      { label: 'Gating & Paramètres', href: '/gating-parametres', icon: Settings },
    ],
  },
  {
    title: 'MODULES MÉTIER',
    items: [
      { label: 'Incubateur', href: '/incubateur', icon: Box },
      { label: 'Marketplace', href: '/marketplace', icon: Store },
      { label: 'Made in CI', href: '/made-in-ci', icon: Award },
      { label: 'Appels d\'Offres', href: '/appels-offres', icon: Briefcase },
      { label: 'Financement', href: '/financement', icon: Wallet },
      { label: 'Formation', href: '/formation', icon: GraduationCap },
      { label: 'Événements', href: '/evenements', icon: Calendar },
      { label: 'Data Hub', href: '/data-hub', icon: BarChart3 },
    ],
  },
  {
    title: 'SUPPORT',
    items: [
      { label: 'Support & Litiges', href: '/support-litiges', icon: Headphones },
      { label: 'Audit & Historique', href: '/audit-historique', icon: History },
      { label: 'Ops & Santé', href: '/ops-sante', icon: Activity },
    ],
  },
];

// Pour la rétrocompatibilité, on garde aussi sidebarItems
export const sidebarItems: SidebarItem[] = sidebarSections.flatMap((section) => section.items);

export const sidebarBrand = {
  initials: 'PU',
  title: 'CPU-PME',
  subtitle: 'Super Admin',
  logoSubtitle: 'FÉDÉRATION PATRONALE DES PME DE CÔTE D\'IVOIRE',
};


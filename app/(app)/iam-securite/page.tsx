'use client';

import { Shield } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function IAMSecuritePage() {
  return (
    <UnderDevelopment
      title="IAM & Sécurité"
      description="Gestion des identités, des accès et de la sécurité de la plateforme. Rôles, permissions et politiques de sécurité."
      icon={Shield}
    />
  );
}


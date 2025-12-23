'use client';

import { Settings } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function GatingParametresPage() {
  return (
    <UnderDevelopment
      title="Gating & Paramètres"
      description="Configuration des fonctionnalités, feature flags et paramètres globaux de la plateforme."
      icon={Settings}
    />
  );
}


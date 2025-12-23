'use client';

import { Award } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function MadeInCIPage() {
  return (
    <UnderDevelopment
      title="Made in CI"
      description="Programme de valorisation des produits fabriqués en Côte d'Ivoire : labels, certifications et promotions."
      icon={Award}
    />
  );
}


'use client';

import { Store } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function MarketplacePage() {
  return (
    <UnderDevelopment
      title="Marketplace"
      description="Gestion de la place de marché : produits, vendeurs, commandes et transactions."
      icon={Store}
    />
  );
}


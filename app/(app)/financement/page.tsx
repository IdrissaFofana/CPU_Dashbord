'use client';

import { Wallet } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function FinancementPage() {
  return (
    <UnderDevelopment
      title="Financement"
      description="Gestion des solutions de financement : demandes de crédit, partenaires financiers et suivi des dossiers."
      icon={Wallet}
    />
  );
}


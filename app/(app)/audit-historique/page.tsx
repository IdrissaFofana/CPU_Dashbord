'use client';

import { History } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function AuditHistoriquePage() {
  return (
    <UnderDevelopment
      title="Audit & Historique"
      description="Journal d'audit : traçabilité des actions, historique des modifications et rapports de conformité."
      icon={History}
    />
  );
}


'use client';

import { FileCheck } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function KYCConformitePage() {
  return (
    <UnderDevelopment
      title="KYC & Conformité"
      description="Vérification des identités, validation des documents et conformité réglementaire des entreprises."
      icon={FileCheck}
    />
  );
}


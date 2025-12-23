'use client';

import { Activity } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function OpsSantePage() {
  return (
    <UnderDevelopment
      title="Ops & Santé"
      description="Monitoring opérationnel : état des services, performances système et alertes techniques."
      icon={Activity}
    />
  );
}


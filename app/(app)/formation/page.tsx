'use client';

import { GraduationCap } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function FormationPage() {
  return (
    <UnderDevelopment
      title="Formation"
      description="Gestion du catalogue de formations : cours, certifications, formateurs et inscriptions."
      icon={GraduationCap}
    />
  );
}


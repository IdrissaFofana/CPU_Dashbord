'use client';

import { Briefcase } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function AppelsOffresPage() {
  return (
    <UnderDevelopment
      title="Appels d'Offres"
      description="Gestion des appels d'offres : publication, soumissions, évaluation et attribution des marchés."
      icon={Briefcase}
    />
  );
}


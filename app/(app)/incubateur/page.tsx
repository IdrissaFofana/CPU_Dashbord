'use client';

import { Box } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function IncubateurPage() {
  return (
    <UnderDevelopment
      title="Incubateur"
      description="Gestion du programme d'incubation : projets, startups accompagnées et ressources dédiées."
      icon={Box}
    />
  );
}


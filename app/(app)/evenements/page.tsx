'use client';

import { Calendar } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function EvenementsPage() {
  return (
    <UnderDevelopment
      title="Événements"
      description="Gestion des événements : conférences, salons, webinaires et networking."
      icon={Calendar}
    />
  );
}


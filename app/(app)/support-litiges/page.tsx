'use client';

import { Headphones } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function SupportLitigesPage() {
  return (
    <UnderDevelopment
      title="Support & Litiges"
      description="Gestion du support client : tickets, réclamations, médiation et résolution des litiges."
      icon={Headphones}
    />
  );
}


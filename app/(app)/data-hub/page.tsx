'use client';

import { BarChart3 } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function DataHubPage() {
  return (
    <UnderDevelopment
      title="Data Hub"
      description="Centre de données et analytics : tableaux de bord, rapports et indicateurs de performance."
      icon={BarChart3}
    />
  );
}


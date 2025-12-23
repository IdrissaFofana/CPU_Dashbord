'use client';

import { FileText } from 'lucide-react';
import { UnderDevelopment } from '@/components/ui/UnderDevelopment';

export default function CMSSitePage() {
  return (
    <UnderDevelopment
      title="CMS Site"
      description="Gestion du contenu du site public : pages, articles, actualités et médias."
      icon={FileText}
    />
  );
}


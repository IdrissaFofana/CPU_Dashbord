'use client';

import { ChevronsDown, ChevronsUp, Layers, Expand, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface HierarchyActionsProps {
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onExpandToLevel: (level: number) => void;
  expandedLevel?: number;
}

export function HierarchyActions({
  onExpandAll,
  onCollapseAll,
  onExpandToLevel,
  expandedLevel,
}: HierarchyActionsProps) {
  return (
    <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-1">
        <Layers className="h-4 w-4 text-slate-500" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Actions hiérarchie:</span>
      </div>
      <Button variant="outline" size="sm" onClick={onExpandAll}>
        <ChevronsDown className="h-3 w-3 mr-1" />
        Tout développer
      </Button>
      <Button variant="outline" size="sm" onClick={onCollapseAll}>
        <ChevronsUp className="h-3 w-3 mr-1" />
        Tout réduire
      </Button>
      <div className="flex items-center gap-1">
        <span className="text-xs text-slate-500 dark:text-slate-400">Niveau:</span>
        {[1, 2, 3].map((level) => (
          <Button
            key={level}
            variant={expandedLevel === level ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onExpandToLevel(level)}
            className="h-6 px-2 text-xs"
          >
            {level}
          </Button>
        ))}
      </div>
    </div>
  );
}


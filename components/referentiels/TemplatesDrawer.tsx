'use client';

import { FileType, Check } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { getTemplatesForType, type Template } from '@/app/(app)/referentiels/utils/templates';

interface TemplatesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (template: Template) => void;
  type: 'region' | 'secteur' | 'typeMembre' | 'siteWeb';
}

export function TemplatesDrawer({ isOpen, onClose, onApply, type }: TemplatesDrawerProps) {
  const templates = getTemplatesForType(type);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Templates de création" size="md">
      <div className="p-6 space-y-4">
        {templates.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            <FileType className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucun template disponible pour ce type</p>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((template) => (
              <div
                key={template.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {template.name}
                      </h3>
                      {template.isDefault && (
                        <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-700">
                          Par défaut
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                      {template.description}
                    </p>
                    {template.category && (
                      <Badge variant="gray" className="text-xs">
                        {template.category}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    onApply(template);
                    onClose();
                  }}
                >
                  <Check className="h-3 w-3 mr-2" />
                  Appliquer ce template
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}


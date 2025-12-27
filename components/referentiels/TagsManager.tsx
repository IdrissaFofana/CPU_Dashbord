'use client';

import { useState } from 'react';
import { Tag, X, Plus } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { getAllTags, getItemTags, addTagToItem, removeTagFromItem, type Tag as TagType } from '@/app/(app)/referentiels/utils/tags';

interface TagsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  itemId: string;
  itemName: string;
  taggedItems: Map<string, { id: string; tags: string[] }>;
  onUpdate: (itemId: string, tags: string[]) => void;
}

export function TagsManager({ isOpen, onClose, itemId, itemName, taggedItems, onUpdate }: TagsManagerProps) {
  const allTags = getAllTags();
  const currentTags = getItemTags(itemId, taggedItems);
  const [selectedTags, setSelectedTags] = useState<string[]>(currentTags.map(t => t.id));

  const handleToggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const handleSave = () => {
    onUpdate(itemId, selectedTags);
    onClose();
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={`Tags - ${itemName}`} size="md">
      <div className="p-6 space-y-6">
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sélectionnez les tags à associer à cet élément
          </p>
          <div className="space-y-2">
            {allTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => handleToggleTag(tag.id)}
                className={`w-full p-3 rounded-lg border-2 transition-colors text-left ${
                  selectedTags.includes(tag.id)
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-4 w-4 rounded-full border-2"
                    style={{ backgroundColor: tag.color }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {tag.name}
                    </p>
                    {tag.category && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tag.category}</p>
                    )}
                  </div>
                  {selectedTags.includes(tag.id) && (
                    <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                      Sélectionné
                    </Badge>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedTags.length > 0 && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Tags sélectionnés ({selectedTags.length}):
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tagId) => {
                const tag = allTags.find(t => t.id === tagId);
                if (!tag) return null;
                return (
                  <Badge
                    key={tagId}
                    variant="outline"
                    className="text-xs"
                    style={{ borderColor: tag.color, color: tag.color }}
                  >
                    {tag.name}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="primary" className="flex-1" onClick={handleSave}>
            <Tag className="h-4 w-4 mr-2" />
            Enregistrer
          </Button>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
        </div>
      </div>
    </Drawer>
  );
}


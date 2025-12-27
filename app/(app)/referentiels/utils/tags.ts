/**
 * Utilitaires pour la gestion des tags
 */

export interface Tag {
  id: string;
  name: string;
  color: string;
  category?: string;
  count?: number;
}

export interface TaggedItem {
  id: string;
  tags: string[];
}

/**
 * Tags prédéfinis
 */
export const defaultTags: Tag[] = [
  { id: 'tag-1', name: 'Prioritaire', color: '#ef4444', category: 'Statut' },
  { id: 'tag-2', name: 'Vérifié', color: '#10b981', category: 'Statut' },
  { id: 'tag-3', name: 'En attente', color: '#f59e0b', category: 'Statut' },
  { id: 'tag-4', name: 'Archivé', color: '#6b7280', category: 'Statut' },
  { id: 'tag-5', name: 'Production', color: '#3b82f6', category: 'Environnement' },
  { id: 'tag-6', name: 'Test', color: '#8b5cf6', category: 'Environnement' },
  { id: 'tag-7', name: 'Important', color: '#ec4899', category: 'Priorité' },
  { id: 'tag-8', name: 'Urgent', color: '#f97316', category: 'Priorité' },
];

/**
 * Obtenir tous les tags
 */
export function getAllTags(): Tag[] {
  return defaultTags;
}

/**
 * Obtenir un tag par ID
 */
export function getTagById(id: string): Tag | undefined {
  return defaultTags.find(t => t.id === id);
}

/**
 * Obtenir les tags d'un élément
 */
export function getItemTags(itemId: string, taggedItems: Map<string, TaggedItem>): Tag[] {
  const item = taggedItems.get(itemId);
  if (!item) return [];
  return item.tags.map(tagId => getTagById(tagId)).filter((tag): tag is Tag => tag !== undefined);
}

/**
 * Ajouter un tag à un élément
 */
export function addTagToItem(itemId: string, tagId: string, taggedItems: Map<string, TaggedItem>): void {
  const item = taggedItems.get(itemId) || { id: itemId, tags: [] };
  if (!item.tags.includes(tagId)) {
    item.tags.push(tagId);
    taggedItems.set(itemId, item);
  }
}

/**
 * Retirer un tag d'un élément
 */
export function removeTagFromItem(itemId: string, tagId: string, taggedItems: Map<string, TaggedItem>): void {
  const item = taggedItems.get(itemId);
  if (item) {
    item.tags = item.tags.filter(id => id !== tagId);
    taggedItems.set(itemId, item);
  }
}

/**
 * Filtrer les éléments par tags
 */
export function filterByTags<T extends { id: string }>(
  items: T[],
  tagIds: string[],
  taggedItems: Map<string, TaggedItem>
): T[] {
  if (tagIds.length === 0) return items;
  return items.filter(item => {
    const itemTags = getItemTags(item.id, taggedItems);
    return tagIds.some(tagId => itemTags.some(tag => tag.id === tagId));
  });
}


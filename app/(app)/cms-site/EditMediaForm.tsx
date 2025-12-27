'use client';

import { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { type Media } from './data';

interface EditMediaFormProps {
  media: Media;
  onClose: () => void;
  onSave: (media: Media) => void;
}

export function EditMediaForm({ media, onClose, onSave }: EditMediaFormProps) {
  const [formData, setFormData] = useState({
    name: media.name,
    description: media.description || '',
    alt: media.alt || '',
    folder: media.folder || 'images',
    tags: media.tags.join(', '),
  });

  useEffect(() => {
    setFormData({
      name: media.name,
      description: media.description || '',
      alt: media.alt || '',
      folder: media.folder || 'images',
      tags: media.tags.join(', '),
    });
  }, [media]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedMedia: Media = {
      ...media,
      name: formData.name,
      description: formData.description,
      alt: formData.alt,
      folder: formData.folder,
      tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(t => t.length > 0) : [],
      updatedAt: new Date().toISOString(),
    };
    onSave(updatedMedia);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Nom du média *
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: logo-entreprise.png"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Type
        </label>
        <input
          type="text"
          value={media.type}
          disabled
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 cursor-not-allowed"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Le type ne peut pas être modifié
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Dossier
        </label>
        <select
          value={formData.folder}
          onChange={(e) => setFormData({ ...formData, folder: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="images">Images</option>
          <option value="videos">Vidéos</option>
          <option value="documents">Documents</option>
          <option value="logos">Logos</option>
          <option value="banners">Bannières</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          rows={3}
          placeholder="Description du média"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Texte alternatif (Alt)
        </label>
        <input
          type="text"
          value={formData.alt}
          onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Texte alternatif pour l'accessibilité"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Tags (séparés par des virgules)
        </label>
        <input
          type="text"
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: logo, entreprise, branding"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onClose}>
          <X className="h-4 w-4 mr-2" />
          Annuler
        </Button>
        <Button type="submit" variant="primary">
          <Save className="h-4 w-4 mr-2" />
          Enregistrer les modifications
        </Button>
      </div>
    </form>
  );
}


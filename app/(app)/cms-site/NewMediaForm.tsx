'use client';

import { useState } from 'react';
import { Save, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { type Media } from './data';

interface NewMediaFormProps {
  siteId: string;
  onClose: () => void;
  onSave: (media: Media) => void;
}

export function NewMediaForm({ siteId, onClose, onSave }: NewMediaFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'image' as Media['type'],
    url: '',
    folder: 'images',
    description: '',
    alt: '',
    tags: '',
    size: 0,
  });
  const [fileSelected, setFileSelected] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
      let detectedType: Media['type'] = 'document';
      
      // Détection automatique du type selon l'extension
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(fileExtension)) {
        detectedType = 'image';
      } else if (['mp4', 'webm', 'avi', 'mov', 'mkv', 'flv', 'wmv'].includes(fileExtension)) {
        detectedType = 'video';
      } else if (['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a'].includes(fileExtension)) {
        detectedType = 'audio';
      } else if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'].includes(fileExtension)) {
        detectedType = 'document';
      }

      // Détermination automatique du dossier selon le type
      let detectedFolder = 'documents';
      if (detectedType === 'image') {
        detectedFolder = 'images';
      } else if (detectedType === 'video') {
        detectedFolder = 'videos';
      } else if (detectedType === 'audio') {
        detectedFolder = 'audio';
      }

      setFormData({
        ...formData,
        name: file.name,
        type: detectedType,
        size: file.size,
        url: URL.createObjectURL(file),
        folder: detectedFolder,
        alt: formData.alt || file.name, // Pré-remplir le alt avec le nom du fichier si vide
      });
      setFileSelected(true);
    }
  };

  const getMimeType = (type: Media['type'], fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    if (type === 'image') {
      return `image/${ext === 'jpg' ? 'jpeg' : ext}`;
    } else if (type === 'video') {
      return `video/${ext}`;
    } else if (type === 'audio') {
      return `audio/${ext}`;
    } else {
      return `application/${ext === 'pdf' ? 'pdf' : 'octet-stream'}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newMedia: Media = {
      id: `MEDIA-${siteId}-${Date.now()}`,
      name: formData.name,
      type: formData.type,
      url: formData.url || `/media/${formData.folder}/${formData.name}`,
      thumbnail: formData.type === 'image' ? formData.url : undefined,
      size: formData.size || 100000,
      mimeType: getMimeType(formData.type, formData.name),
      alt: formData.alt || formData.name,
      description: formData.description || '',
      folder: formData.folder,
      tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
      uploadedBy: 'Admin System',
      uploadedAt: new Date().toISOString(),
      usageCount: 0,
      siteId: siteId,
    };
    onSave(newMedia);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Fichier *
        </label>
        <input
          type="file"
          required
          onChange={handleFileChange}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
        />
      </div>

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
          Type * {fileSelected && <span className="text-xs text-emerald-600 dark:text-emerald-400">(Détecté automatiquement)</span>}
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as Media['type'] })}
          disabled={fileSelected}
          className={`w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 ${
            fileSelected ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-900' : ''
          }`}
        >
          <option value="image">Image</option>
          <option value="video">Vidéo</option>
          <option value="audio">Audio</option>
          <option value="document">Document</option>
        </select>
        {fileSelected && (
          <p className="text-xs text-muted-foreground mt-1">
            Le type a été détecté automatiquement à partir du fichier sélectionné
          </p>
        )}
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
          Ajouter le média
        </Button>
      </div>
    </form>
  );
}


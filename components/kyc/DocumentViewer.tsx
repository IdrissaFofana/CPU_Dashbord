'use client';

/**
 * Composant de visionneuse de documents pour KYC
 * Supporte PDF, images et autres formats avec métadonnées et navigation
 */

import { useState, useCallback, useEffect } from 'react';
import {
  X,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize,
  Minimize,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Drawer } from '@/components/ui/Drawer';
import type { KYCDocument } from '@/app/(app)/kyc-conformite/data';

interface DocumentViewerProps {
  document: KYCDocument;
  documents: KYCDocument[];
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (direction: 'prev' | 'next') => void;
  currentIndex?: number;
}

export function DocumentViewer({
  document,
  documents,
  isOpen,
  onClose,
  onNavigate,
  currentIndex = 0,
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMetadata, setShowMetadata] = useState(true);

  // Réinitialiser les contrôles lors du changement de document
  useEffect(() => {
    if (isOpen) {
      setZoom(100);
      setRotation(0);
    }
  }, [document.id, isOpen]);

  // Gestion du plein écran
  useEffect(() => {
    if (isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      }
    }
  }, [isFullscreen]);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 25, 300));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 25, 50));
  }, []);

  const handleRotate = useCallback(() => {
    setRotation((prev) => (prev + 90) % 360);
  }, []);

  const handleDownload = useCallback(() => {
    const link = document.createElement('a');
    link.href = document.url;
    link.download = document.nom;
    link.click();
  }, [document]);

  const handleOpenInNewTab = useCallback(() => {
    window.open(document.url, '_blank');
  }, [document]);

  const handleReset = useCallback(() => {
    setZoom(100);
    setRotation(0);
  }, []);

  // Déterminer le type de fichier
  const fileExtension = document.nom.split('.').pop()?.toLowerCase() || '';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(fileExtension);
  const isPdf = fileExtension === 'pdf';

  // Calculer la taille du fichier (simulation - en production, récupérer depuis l'API)
  const fileSize = '2.4 MB'; // Mock data

  // Formater la date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const canNavigatePrev = currentIndex > 0;
  const canNavigateNext = currentIndex < documents.length - 1;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Visionneuse de document"
      size="xl"
      className={isFullscreen ? 'fixed inset-0 z-50' : ''}
    >
      <div className="flex flex-col h-full">
        {/* Barre d'outils */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <FileText className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {document.nom}
            </span>
            {documents.length > 1 && (
              <Badge variant="outline" className="text-xs ml-2">
                {currentIndex + 1} / {documents.length}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Navigation entre documents */}
            {documents.length > 1 && onNavigate && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('prev')}
                  disabled={!canNavigatePrev}
                  title="Document précédent"
                  className="gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('next')}
                  disabled={!canNavigateNext}
                  title="Document suivant"
                  className="gap-1"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1" />
              </>
            )}

            {/* Contrôles de zoom et rotation */}
            {(isImage || isPdf) && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleZoomOut}
                  disabled={zoom <= 50}
                  title="Zoom arrière"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-xs text-slate-600 dark:text-slate-400 min-w-[3rem] text-center">
                  {zoom}%
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleZoomIn}
                  disabled={zoom >= 300}
                  title="Zoom avant"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                {isImage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRotate}
                    title="Rotation"
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  title="Réinitialiser"
                >
                  Réinitialiser
                </Button>
                <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1" />
              </>
            )}

            {/* Métadonnées */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowMetadata(!showMetadata)}
              title="Afficher/Masquer les métadonnées"
            >
              <Info className="h-4 w-4" />
            </Button>

            {/* Actions */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              title="Télécharger"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleOpenInNewTab}
              title="Ouvrir dans un nouvel onglet"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              title="Plein écran"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-4">
          <div className="flex gap-4 h-full">
            {/* Zone de visualisation */}
            <div className="flex-1 flex items-center justify-center min-h-0">
              <div
                className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-4 max-w-full max-h-full overflow-auto"
                style={{
                  transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.2s ease',
                }}
              >
                {isPdf ? (
                  <iframe
                    src={document.url}
                    className="w-full h-[600px] border-0 rounded"
                    title={document.nom}
                  />
                ) : isImage ? (
                  <img
                    src={document.url}
                    alt={document.nom}
                    className="max-w-full max-h-full object-contain"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <FileText className="h-16 w-16 text-slate-400 mb-4" />
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      Prévisualisation non disponible pour ce type de fichier
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-500">
                      {document.nom}
                    </p>
                    <div className="mt-4 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownload}
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Télécharger
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleOpenInNewTab}
                        className="gap-2"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Ouvrir
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Panneau des métadonnées */}
            {showMetadata && (
              <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 overflow-y-auto">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Informations du document
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Nom
                      </label>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1 break-words">
                        {document.nom}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Type
                      </label>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                        {document.type}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Format
                      </label>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1 uppercase">
                        {fileExtension}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Taille
                      </label>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                        {fileSize}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Date d'upload
                      </label>
                      <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                        {formatDate(document.dateUpload)}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        Statut
                      </label>
                      <div className="mt-1">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            document.statut === 'valide'
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-200'
                              : document.statut === 'invalide'
                              ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                              : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                          }`}
                        >
                          {document.statut === 'valide'
                            ? 'Valide'
                            : document.statut === 'invalide'
                            ? 'Invalide'
                            : 'En attente'}
                        </Badge>
                      </div>
                    </div>

                    {document.verifiePar && (
                      <div>
                        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          Vérifié par
                        </label>
                        <p className="text-sm text-slate-900 dark:text-slate-100 mt-1">
                          {document.verifiePar}
                        </p>
                        {document.dateVerification && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Le {formatDate(document.dateVerification)}
                          </p>
                        )}
                      </div>
                    )}

                    {document.commentaires && (
                      <div>
                        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          Commentaires
                        </label>
                        <p className="text-sm text-slate-900 dark:text-slate-100 mt-1 break-words">
                          {document.commentaires}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  );
}


'use client';

import { useState, useMemo, useCallback } from 'react';
import { 
  FileText, 
  Menu as MenuIcon, 
  Image, 
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  BarChart3,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Settings,
  TrendingUp,
  Home,
  Box,
  ShoppingCart,
  Briefcase,
  Wallet,
  GraduationCap,
  Calendar,
  AlertTriangle,
  Globe,
  ImageIcon,
  Rocket,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';
import { useDebounce } from '@/hooks/common/useDebounce';
import { useToast } from '@/hooks/dashboard/useToast';
import { useRefresh } from '@/hooks/dashboard/useRefresh';
import { 
  mockSites, 
  mockPages, 
  mockMenus, 
  mockBanners, 
  mockMedia, 
  mockSEO,
  mockGlobalIncident,
  type Site,
  type Page,
  type Menu,
  type Banner,
  type Media,
  type SEO,
  getSiteIcon,
  getSiteIconColor,
  getStatusLabel,
  getStatusBadgeColor,
  formatTimeAgo,
} from './data';
import { NewMediaForm } from './NewMediaForm';
import { EditMediaForm } from './EditMediaForm';

type TabType = 'pages' | 'media' | 'navigation' | 'seo';

interface Tab {
  id: TabType;
  label: string;
  count?: number;
  icon?: React.ElementType;
}

export default function CMSSitePage() {
  const [sites, setSites] = useState<Site[]>(mockSites);
  const [pages, setPages] = useState<Page[]>(mockPages);
  const [media, setMedia] = useState<Media[]>(mockMedia);
  const [selectedSite, setSelectedSite] = useState<Site>(mockSites.find(s => s.isSelected) || mockSites[0]);
  const [activeTab, setActiveTab] = useState<TabType>('pages');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Page | Menu | Banner | Media | SEO | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Page | Menu | Banner | Media | SEO | null>(null);
  const [isCrisisModeOpen, setIsCrisisModeOpen] = useState(false);
  const [globalIncident, setGlobalIncident] = useState(mockGlobalIncident);
  const [isNewSiteDrawerOpen, setIsNewSiteDrawerOpen] = useState(false);
  const [isNewPageDrawerOpen, setIsNewPageDrawerOpen] = useState(false);
  const [isNewMediaDrawerOpen, setIsNewMediaDrawerOpen] = useState(false);
  const [isEditPageDrawerOpen, setIsEditPageDrawerOpen] = useState(false);
  const [isViewMediaDrawerOpen, setIsViewMediaDrawerOpen] = useState(false);
  const [isEditMediaDrawerOpen, setIsEditMediaDrawerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);

  const { showToast, toasts, removeToast } = useToast();
  const { lastUpdated, isRefreshing, refresh, formatLastUpdated } = useRefresh(async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    showToast('Données actualisées', 'success');
  });
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Filter pages for selected site
  const sitePages = useMemo(() => {
    return pages.filter(p => p.siteId === selectedSite.id);
  }, [pages, selectedSite]);

  // Filter and search pages
  const filteredPages = useMemo(() => {
    let filtered = sitePages;
    if (debouncedSearchQuery) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
      );
    }
    return filtered;
  }, [sitePages, debouncedSearchQuery]);

  const pagesStats = useMemo(() => {
    return {
      total: sitePages.length,
      published: sitePages.filter(p => p.status === 'published').length,
      draft: sitePages.filter(p => p.status === 'draft').length,
      archived: sitePages.filter(p => p.status === 'archived').length,
    };
  }, [sitePages]);

  // Filter media for selected site
  const siteMedia = useMemo(() => {
    return media.filter(m => m.siteId === selectedSite.id);
  }, [media, selectedSite]);

  // Filter and search media
  const filteredMedia = useMemo(() => {
    let filtered = siteMedia;
    if (debouncedSearchQuery) {
      filtered = filtered.filter(m => 
        m.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        m.tags.some(tag => tag.toLowerCase().includes(debouncedSearchQuery.toLowerCase()))
      );
    }
    return filtered;
  }, [siteMedia, debouncedSearchQuery]);

  // Filter menus for selected site
  const siteMenus = useMemo(() => {
    return mockMenus.filter(m => m.siteId === selectedSite.id);
  }, [selectedSite]);

  // Filter SEO for selected site
  const siteSEO = useMemo(() => {
    return mockSEO.filter(s => s.siteId === selectedSite.id);
  }, [selectedSite]);

  // Filter and search SEO
  const filteredSEO = useMemo(() => {
    let filtered = siteSEO;
    if (debouncedSearchQuery) {
      filtered = filtered.filter(s => 
        s.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        s.pageSlug?.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
      );
    }
    return filtered;
  }, [siteSEO, debouncedSearchQuery]);

  const tabs: Tab[] = [
    { id: 'pages', label: 'Pages', count: sitePages.length, icon: FileText },
    { id: 'media', label: 'Médias', count: selectedSite.mediaCount, icon: ImageIcon },
    { id: 'navigation', label: 'Navigation', count: siteMenus.length, icon: MenuIcon },
    { id: 'seo', label: 'SEO', count: siteSEO.length, icon: Globe },
  ];

  const handleSiteSelect = useCallback((site: Site) => {
    setSelectedSite(site);
    setActiveTab('pages');
  }, []);

  const handleAddNewSite = useCallback(() => {
    setIsNewSiteDrawerOpen(true);
  }, []);

  const handleAddNewPage = useCallback(() => {
    setIsNewPageDrawerOpen(true);
  }, []);

  const handleAddNewMedia = useCallback(() => {
    setIsNewMediaDrawerOpen(true);
  }, []);

  const handleAdd = useCallback(() => {
    setSelectedItem(null);
    setIsDrawerOpen(true);
  }, []);

  const handleView = useCallback((page: Page) => {
    // Ouvrir la page dans un nouvel onglet
    const url = `https://${selectedSite.url}${page.slug}`;
    window.open(url, '_blank');
  }, [selectedSite]);

  const handleEdit = useCallback((page: Page) => {
    setSelectedItem(page);
    setIsEditPageDrawerOpen(true);
  }, []);

  const handleViewMedia = useCallback((media: Media) => {
    setSelectedMedia(media);
    setIsViewMediaDrawerOpen(true);
  }, []);

  const handleDownloadMedia = useCallback((media: Media) => {
    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = media.url;
    link.download = media.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Téléchargement de ${media.name} démarré`, 'success');
  }, [showToast]);

  const handleEditMedia = useCallback((media: Media) => {
    setSelectedMedia(media);
    setIsEditMediaDrawerOpen(true);
  }, []);

  const handleDelete = useCallback((item: Page | Menu | Banner | Media | SEO) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = useCallback(() => {
    if (itemToDelete) {
      showToast('Élément supprimé avec succès', 'success');
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  }, [itemToDelete, showToast]);

  const handleActivateCrisisMode = useCallback(() => {
    setIsCrisisModeOpen(true);
  }, []);

  const getSiteIconComponent = (site: Site) => {
    const iconProps = { className: `h-6 w-6 ${getSiteIconColor(site.iconColor)}` };
    switch (site.icon) {
      case 'home':
        return <Home {...iconProps} />;
      case 'incubator':
        return <Box {...iconProps} />;
      case 'marketplace':
        return <ShoppingCart {...iconProps} />;
      case 'ao':
        return <Briefcase {...iconProps} />;
      case 'financement':
        return <Wallet {...iconProps} />;
      case 'academie':
        return <GraduationCap {...iconProps} />;
      case 'evenements':
        return <Calendar {...iconProps} />;
      default:
        return <Globe {...iconProps} />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md font-medium border bg-emerald-500 text-white border-emerald-600">Publié</span>;
      case 'draft':
        return <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md font-medium border bg-amber-100 text-amber-700 border-amber-200">Brouillon</span>;
      case 'archived':
        return <Badge variant="outline" className="text-xs">Archivé</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  const getSiteIconBgColor = (color: Site['iconColor']) => {
    const colors = {
      green: 'bg-emerald-600',
      orange: 'bg-orange-500',
      blue: 'bg-blue-600',
      purple: 'bg-purple-600',
      red: 'bg-red-600',
    };
    return colors[color] || 'bg-slate-600';
  };

  const getSiteIconSquare = (site: Site) => {
    const bgColor = getSiteIconBgColor(site.iconColor);
    const iconProps = { className: 'h-6 w-6 text-white' };
    
    let IconComponent;
    switch (site.icon) {
      case 'home':
        IconComponent = Home;
        break;
      case 'incubator':
        IconComponent = Rocket;
        break;
      case 'marketplace':
        IconComponent = ShoppingCart;
        break;
      case 'ao':
        IconComponent = Briefcase;
        break;
      case 'financement':
        IconComponent = Wallet;
        break;
      case 'academie':
        IconComponent = GraduationCap;
        break;
      case 'evenements':
        IconComponent = Calendar;
        break;
      default:
        IconComponent = Globe;
    }
    
    return (
      <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
        <IconComponent {...iconProps} />
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">CMS Multi-Sites</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gérez les 7 sites web de l'écosystème CPU-PME
          </p>
        </div>
        <Button variant="primary" size="md" onClick={handleAddNewSite}>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau site
        </Button>
      </div>

      {/* CMS Multi-Sites Overview */}
      <div className="space-y-4">
        <div className="flex gap-3 w-full">
          {sites.map((site) => (
            <button
              key={site.id}
              onClick={() => handleSiteSelect(site)}
              className={`
                flex-1 p-4 rounded-lg border-2 transition-all bg-white dark:bg-slate-900/50
                ${selectedSite.id === site.id
                  ? 'border-emerald-500 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }
              `}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                {getSiteIconSquare(site)}
                <div className="w-full">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
                    {site.name}
                  </p>
                  <span 
                    className={`
                      inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium border
                      ${getStatusBadgeColor(site.status)}
                    `}
                  >
                    {getStatusLabel(site.status)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Site Details */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getSiteIconSquare(selectedSite)}
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {selectedSite.name}
              </h2>
              <p className="text-sm text-muted-foreground">{selectedSite.url}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4 mr-2" />
              Voir le site
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Paramètres
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800 mt-6">
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                    ${isActive
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }
                  `}
                >
                  {TabIcon && <TabIcon className="h-4 w-4" />}
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className={`
                      px-2 py-0.5 rounded-full text-xs
                      ${isActive
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }
                    `}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary Cards - Fixed */}
        {activeTab === 'pages' && (
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {pagesStats.total}
                  </p>
                  <p className="text-sm text-muted-foreground">Pages total</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <Eye className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {pagesStats.published}
                  </p>
                  <p className="text-sm text-muted-foreground">Publiées</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <Pencil className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {pagesStats.draft}
                  </p>
                  <p className="text-sm text-muted-foreground">Brouillons</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <ImageIcon className="h-6 w-6 text-slate-400" />
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {selectedSite.mediaCount}
                  </p>
                  <p className="text-sm text-muted-foreground">Médias</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content - Scrollable */}
        <div className="flex flex-col h-[calc(100vh-500px)] min-h-[400px]">
          {activeTab === 'pages' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <p className="text-sm text-muted-foreground">
                  {pagesStats.total} Pages total
                </p>
                <Button variant="primary" size="sm" onClick={handleAddNewPage}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle page
                </Button>
              </div>

              {/* Pages List - Scrollable */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {filteredPages.map((page) => (
                  <div
                    key={page.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                          {page.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {page.slug} - {formatTimeAgo(page.updatedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {getStatusBadge(page.status)}
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleView(page)}
                        className="text-slate-600 hover:text-slate-900"
                        title="Voir la page"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEdit(page)} 
                        className="text-slate-600 hover:text-slate-900"
                        title="Modifier la page"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Media Tab */}
          {activeTab === 'media' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <p className="text-sm text-muted-foreground">
                  {siteMedia.length} Médias total
                </p>
                <Button variant="primary" size="sm" onClick={() => setIsNewMediaDrawerOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un média
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {filteredMedia.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center">
                    <p className="text-muted-foreground">
                      Aucun média trouvé
                    </p>
                  </div>
                ) : (
                  filteredMedia.map((media) => (
                    <div
                      key={media.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                          {media.type === 'image' ? (
                            <ImageIcon className="h-8 w-8 text-slate-400" />
                          ) : media.type === 'video' ? (
                            <FileText className="h-8 w-8 text-slate-400" />
                          ) : media.type === 'document' ? (
                            <FileText className="h-8 w-8 text-slate-400" />
                          ) : (
                            <FileText className="h-8 w-8 text-slate-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                              {media.name}
                            </p>
                            <Badge variant="outline" className="text-xs flex-shrink-0">
                              {media.type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{(media.size / 1024 / 1024).toFixed(2)} MB</span>
                            {media.folder && (
                              <>
                                <span>•</span>
                                <span className="truncate">{media.folder}</span>
                              </>
                            )}
                            {media.uploadedAt && (
                              <>
                                <span>•</span>
                                <span>{formatTimeAgo(media.uploadedAt)}</span>
                              </>
                            )}
                          </div>
                          {media.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                              {media.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-slate-600 hover:text-slate-900"
                          onClick={() => handleViewMedia(media)}
                          title="Voir le média"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-slate-600 hover:text-slate-900"
                          onClick={() => handleDownloadMedia(media)}
                          title="Télécharger le média"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-slate-600 hover:text-slate-900"
                          onClick={() => handleEditMedia(media)}
                          title="Modifier le média"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Navigation Tab */}
          {activeTab === 'navigation' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <p className="text-sm text-muted-foreground">
                  {siteMenus.length} Menus configurés
                </p>
                <Button variant="primary" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau menu
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {siteMenus.map((menu) => (
                  <div
                    key={menu.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <MenuIcon className="h-5 w-5 text-slate-400" />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {menu.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {menu.location === 'header' ? 'En-tête' : menu.location === 'footer' ? 'Pied de page' : 'Barre latérale'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={menu.isActive ? 'default' : 'outline'}>
                          {menu.isActive ? 'Actif' : 'Inactif'}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {menu.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                              {item.order}.
                            </span>
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {item.label}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {item.url}
                            </span>
                          </div>
                          {item.children && item.children.length > 0 && (
                            <Badge variant="outline" className="text-xs">
                              {item.children.length} sous-éléments
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === 'seo' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <p className="text-sm text-muted-foreground">
                  {siteSEO.length} Configurations SEO
                </p>
                <Button variant="primary" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle configuration SEO
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {filteredSEO.map((seo) => (
                  <div
                    key={seo.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="h-4 w-4 text-slate-400" />
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {seo.title}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                          {seo.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Page: {seo.pageSlug || 'N/A'}</span>
                          <span>•</span>
                          <span>Mots-clés: {seo.keywords.length}</span>
                          {seo.robots && (
                            <>
                              <span>•</span>
                              <span>Robots: {seo.robots}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {seo.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {seo.keywords.slice(0, 5).map((keyword, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                        {seo.keywords.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{seo.keywords.length - 5}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Global Incident Banner */}
      <div className="p-4 rounded-lg border border-orange-300 bg-amber-50/50">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 mb-1">
                Bandeau Incident Global
              </h3>
              <p className="text-sm text-slate-600 mb-2">
                Mode crise - Affichage sur tous les sites
              </p>
              <div className="flex flex-col gap-1">
                {globalIncident.isActive ? (
                  <>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 w-fit">
                      Actif
                    </span>
                    <span className="text-sm text-slate-600">
                      {globalIncident.message || 'Incident en cours'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-700 border border-emerald-200 w-fit">
                      Inactif
                    </span>
                    <span className="text-sm text-slate-600">
                      Aucun incident en cours
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleActivateCrisisMode}
            className="bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300"
          >
            {globalIncident.isActive ? 'Désactiver' : 'Activer le mode crise'}
          </Button>
        </div>
      </div>

      {/* Sites Overview */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-slate-100 dark:bg-slate-800">
            <div className="grid grid-cols-3 gap-0.5 w-4 h-4">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="bg-slate-600 dark:bg-slate-400 rounded-sm" />
              ))}
            </div>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Vue d'ensemble des sites
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sites.map((site) => (
            <div
              key={site.id}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="flex items-start gap-3 mb-3">
                {getSiteIconSquare(site)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                    {site.name}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {site.pagesCount} pages • {site.mediaCount} médias
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <span 
                  className={`
                    inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                    ${getStatusBadgeColor(site.status)}
                  `}
                >
                  {getStatusLabel(site.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Supprimer l'élément"
        message="Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible."
        variant="danger"
      />

      {/* New Site Drawer */}
      <Drawer
        isOpen={isNewSiteDrawerOpen}
        onClose={() => setIsNewSiteDrawerOpen(false)}
        title="Nouveau site"
        size="lg"
      >
        <NewSiteForm
          onClose={() => setIsNewSiteDrawerOpen(false)}
          onSave={(newSite) => {
            const updatedSites = [...sites, newSite];
            setSites(updatedSites);
            setSelectedSite(newSite);
            showToast('Site créé avec succès', 'success');
            setIsNewSiteDrawerOpen(false);
          }}
        />
      </Drawer>

      {/* New Page Drawer */}
      <Drawer
        isOpen={isNewPageDrawerOpen}
        onClose={() => setIsNewPageDrawerOpen(false)}
        title="Nouvelle page"
        size="lg"
      >
        <NewPageForm
          siteId={selectedSite.id}
          onClose={() => setIsNewPageDrawerOpen(false)}
          onSave={(newPage) => {
            const updatedPages = [...pages, newPage];
            setPages(updatedPages);
            // Mettre à jour le compteur de pages du site
            setSites(prevSites => 
              prevSites.map(site => 
                site.id === selectedSite.id 
                  ? { ...site, pagesCount: site.pagesCount + 1 }
                  : site
              )
            );
            setSelectedSite(prev => ({ ...prev, pagesCount: prev.pagesCount + 1 }));
            showToast('Page créée avec succès', 'success');
            setIsNewPageDrawerOpen(false);
          }}
        />
      </Drawer>

      {/* Edit Page Drawer */}
      <Drawer
        isOpen={isEditPageDrawerOpen}
        onClose={() => {
          setIsEditPageDrawerOpen(false);
          setSelectedItem(null);
        }}
        title="Modifier la page"
        size="lg"
      >
        {selectedItem && 'title' in selectedItem && (
          <EditPageForm
            page={selectedItem as Page}
            onClose={() => {
              setIsEditPageDrawerOpen(false);
              setSelectedItem(null);
            }}
            onSave={(updatedPage) => {
              const updatedPages = pages.map(p => 
                p.id === updatedPage.id ? updatedPage : p
              );
              setPages(updatedPages);
              showToast('Page modifiée avec succès', 'success');
              setIsEditPageDrawerOpen(false);
              setSelectedItem(null);
            }}
          />
        )}
      </Drawer>

      {/* New Media Drawer */}
      <Drawer
        isOpen={isNewMediaDrawerOpen}
        onClose={() => setIsNewMediaDrawerOpen(false)}
        title="Ajouter un média"
        size="lg"
      >
        <NewMediaForm
          siteId={selectedSite.id}
          onClose={() => setIsNewMediaDrawerOpen(false)}
          onSave={(newMedia: Media) => {
            const updatedMedia = [...media, newMedia];
            setMedia(updatedMedia);
            // Mettre à jour le compteur de médias du site
            setSites(prevSites =>
              prevSites.map(site =>
                site.id === selectedSite.id
                  ? { ...site, mediaCount: site.mediaCount + 1 }
                  : site
              )
            );
            setSelectedSite(prev => ({ ...prev, mediaCount: prev.mediaCount + 1 }));
            showToast('Média ajouté avec succès', 'success');
            setIsNewMediaDrawerOpen(false);
          }}
        />
      </Drawer>

      {/* View Media Drawer */}
      <Drawer
        isOpen={isViewMediaDrawerOpen}
        onClose={() => {
          setIsViewMediaDrawerOpen(false);
          setSelectedMedia(null);
        }}
        title="Aperçu du média"
        size="lg"
      >
        {selectedMedia && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {selectedMedia.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedMedia.type} • {(selectedMedia.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadMedia(selectedMedia)}
              >
                <Download className="h-4 w-4 mr-2" />
                Télécharger
              </Button>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-900">
              {selectedMedia.type === 'image' ? (
                <div className="flex items-center justify-center p-8">
                  <img
                    src={selectedMedia.url}
                    alt={selectedMedia.alt || selectedMedia.name}
                    className="max-w-full max-h-96 object-contain rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23e2e8f0"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%2394a3b8" font-size="14"%3EImage non disponible%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </div>
              ) : selectedMedia.type === 'video' ? (
                <div className="flex items-center justify-center p-8">
                  <video
                    src={selectedMedia.url}
                    controls
                    className="max-w-full max-h-96 rounded-lg"
                  >
                    Votre navigateur ne supporte pas la lecture de vidéos.
                  </video>
                </div>
              ) : selectedMedia.type === 'audio' ? (
                <div className="flex items-center justify-center p-8">
                  <audio src={selectedMedia.url} controls className="w-full">
                    Votre navigateur ne supporte pas la lecture audio.
                  </audio>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12">
                  <FileText className="h-16 w-16 text-slate-400 mb-4" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Aperçu non disponible pour ce type de fichier
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(selectedMedia.url, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ouvrir dans un nouvel onglet
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Dossier</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {selectedMedia.folder || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Taille</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {(selectedMedia.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Type MIME</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {selectedMedia.mimeType}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Utilisations</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {selectedMedia.usageCount}
                </p>
              </div>
            </div>

            {selectedMedia.description && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-muted-foreground mb-1">Description</p>
                <p className="text-sm text-slate-900 dark:text-slate-100">
                  {selectedMedia.description}
                </p>
              </div>
            )}

            {selectedMedia.tags && selectedMedia.tags.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {selectedMedia.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Edit Media Drawer */}
      <Drawer
        isOpen={isEditMediaDrawerOpen}
        onClose={() => {
          setIsEditMediaDrawerOpen(false);
          setSelectedMedia(null);
        }}
        title="Modifier le média"
        size="lg"
      >
        {selectedMedia && (
          <EditMediaForm
            media={selectedMedia}
            onClose={() => {
              setIsEditMediaDrawerOpen(false);
              setSelectedMedia(null);
            }}
            onSave={(updatedMedia: Media) => {
              const updatedMediaList = media.map(m =>
                m.id === updatedMedia.id ? updatedMedia : m
              );
              setMedia(updatedMediaList);
              showToast('Média modifié avec succès', 'success');
              setIsEditMediaDrawerOpen(false);
              setSelectedMedia(null);
            }}
          />
        )}
      </Drawer>

      {/* Toast Container */}
      {toasts.length > 0 && (
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      )}
    </div>
  );
}

// New Site Form Component
function NewSiteForm({ onClose, onSave }: { onClose: () => void; onSave: (site: Site) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    icon: 'home' as Site['icon'],
    iconColor: 'green' as Site['iconColor'],
    status: 'online' as Site['status'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSite: Site = {
      id: `SITE-${Date.now()}`,
      name: formData.name,
      url: formData.url,
      icon: formData.icon,
      iconColor: formData.iconColor,
      status: formData.status,
      pagesCount: 0,
      mediaCount: 0,
    };
    onSave(newSite);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Nom du site *
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: Hub CPU-PME"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          URL *
        </label>
        <input
          type="text"
          required
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: cpu-pme.ci"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Icône
        </label>
        <select
          value={formData.icon}
          onChange={(e) => setFormData({ ...formData, icon: e.target.value as Site['icon'] })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="home">Maison</option>
          <option value="incubator">Incubateur</option>
          <option value="marketplace">Marketplace</option>
          <option value="ao">Appels d'offres</option>
          <option value="financement">Financement</option>
          <option value="academie">Académie</option>
          <option value="evenements">Événements</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Couleur de l'icône
        </label>
        <select
          value={formData.iconColor}
          onChange={(e) => setFormData({ ...formData, iconColor: e.target.value as Site['iconColor'] })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="green">Vert</option>
          <option value="orange">Orange</option>
          <option value="blue">Bleu</option>
          <option value="purple">Violet</option>
          <option value="red">Rouge</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Statut
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Site['status'] })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="online">En cours de développement</option>
          <option value="maintenance">Maintenance</option>
          <option value="offline">Hors ligne</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onClose}>
          <X className="h-4 w-4 mr-2" />
          Annuler
        </Button>
        <Button type="submit" variant="primary">
          <Save className="h-4 w-4 mr-2" />
          Créer le site
        </Button>
      </div>
    </form>
  );
}

// New Page Form Component
function NewPageForm({ siteId, onClose, onSave }: { siteId: string; onClose: () => void; onSave: (page: Page) => void }) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    status: 'draft' as Page['status'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPage: Page = {
      id: `PAGE-${Date.now()}`,
      title: formData.title,
      slug: formData.slug,
      content: '', // Contenu vide par défaut
      status: formData.status,
      author: 'Admin System',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      siteId: siteId,
    };
    onSave(newPage);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Titre de la page *
        </label>
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: Accueil"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Slug (URL) *
        </label>
        <input
          type="text"
          required
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: / ou /about"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Statut
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Page['status'] })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publié</option>
          <option value="archived">Archivé</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onClose}>
          <X className="h-4 w-4 mr-2" />
          Annuler
        </Button>
        <Button type="submit" variant="primary">
          <Save className="h-4 w-4 mr-2" />
          Créer la page
        </Button>
      </div>
    </form>
  );
}

// Edit Page Form Component
function EditPageForm({ page, onClose, onSave }: { page: Page; onClose: () => void; onSave: (page: Page) => void }) {
  const [formData, setFormData] = useState({
    title: page.title,
    slug: page.slug,
    status: page.status,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedPage: Page = {
      ...page,
      title: formData.title,
      slug: formData.slug,
      status: formData.status,
      updatedAt: new Date().toISOString(),
    };
    onSave(updatedPage);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Titre de la page *
        </label>
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: Accueil"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Slug (URL) *
        </label>
        <input
          type="text"
          required
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          placeholder="Ex: / ou /about"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Statut
        </label>
        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Page['status'] })}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publié</option>
          <option value="archived">Archivé</option>
        </select>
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


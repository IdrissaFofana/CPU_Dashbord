/**
 * Données mock pour le CMS Site
 */

export interface Site {
  id: string;
  name: string;
  url: string;
  icon: 'home' | 'incubator' | 'marketplace' | 'ao' | 'financement' | 'academie' | 'evenements';
  iconColor: 'green' | 'orange' | 'blue' | 'purple' | 'red';
  status: 'online' | 'maintenance' | 'offline';
  pagesCount: number;
  mediaCount: number;
  isSelected?: boolean;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: 'published' | 'draft' | 'archived';
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  views: number;
  featuredImage?: string;
  siteId: string;
}

export interface Menu {
  id: string;
  name: string;
  location: 'header' | 'footer' | 'sidebar';
  items: MenuItem[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  siteId: string;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  order: number;
  parentId?: string;
  children?: MenuItem[];
  isActive: boolean;
  icon?: string;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  position: 'homepage-top' | 'homepage-middle' | 'homepage-bottom' | 'sidebar' | 'footer';
  startDate: string;
  endDate?: string;
  isActive: boolean;
  clicks: number;
  views: number;
  createdAt: string;
  updatedAt: string;
  siteId: string;
}

export interface Media {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document' | 'audio';
  url: string;
  thumbnail?: string;
  size: number;
  mimeType: string;
  alt?: string;
  description?: string;
  folder?: string;
  tags: string[];
  uploadedBy: string;
  uploadedAt: string;
  updatedAt?: string;
  usageCount: number;
  siteId: string;
}

export interface SEO {
  id: string;
  pageId?: string;
  pageSlug?: string;
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  canonicalUrl?: string;
  robots?: string;
  createdAt: string;
  updatedAt: string;
  siteId: string;
}

export interface GlobalIncident {
  isActive: boolean;
  message?: string;
  activatedAt?: string;
  activatedBy?: string;
}

// Helper function to generate pages for a site
const generatePagesForSite = (siteId: string, siteName: string, count: number): Page[] => {
  const pageTemplates = [
    { title: 'Accueil', slug: '/' },
    { title: 'À propos', slug: '/about' },
    { title: 'Services', slug: '/services' },
    { title: 'Contact', slug: '/contact' },
    { title: 'Actualités', slug: '/actualites' },
    { title: 'Événements', slug: '/evenements' },
    { title: 'Ressources', slug: '/ressources' },
    { title: 'FAQ', slug: '/faq' },
    { title: 'Partenaires', slug: '/partenaires' },
    { title: 'Témoignages', slug: '/temoignages' },
    { title: 'Blog', slug: '/blog' },
    { title: 'Mentions légales', slug: '/mentions-legales' },
  ];

  return pageTemplates.slice(0, count).map((template, index) => ({
    id: `PAGE-${siteId}-${index + 1}`,
    title: template.title,
    slug: template.slug,
    content: `<h1>${template.title} - ${siteName}</h1><p>Contenu de la page ${template.title}...</p>`,
    status: 'draft' as const,
    author: 'Admin System',
    createdAt: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString(),
    views: 0,
    siteId: siteId,
  }));
};

// Helper function to generate media for a site
const generateMediaForSite = (siteId: string, count: number): Media[] => {
  const mediaTypes: Media['type'][] = ['image', 'video', 'document', 'audio'];
  const folders = ['images', 'videos', 'documents', 'logos', 'banners'];
  
  return Array.from({ length: count }, (_, index) => {
    const type = mediaTypes[index % mediaTypes.length];
    const folder = folders[index % folders.length];
    const extensions = {
      image: ['jpg', 'png', 'webp'],
      video: ['mp4', 'webm'],
      document: ['pdf', 'docx'],
      audio: ['mp3', 'wav'],
    };
    const ext = extensions[type][index % extensions[type].length];
    const name = `media-${index + 1}.${ext}`;
    
    return {
      id: `MEDIA-${siteId}-${index + 1}`,
      name,
      type,
      url: `/media/${folder}/${name}`,
      thumbnail: type === 'image' ? `/media/thumbnails/${name}` : undefined,
      size: Math.floor(Math.random() * 5000000) + 100000,
      mimeType: type === 'image' ? `image/${ext}` : type === 'video' ? `video/${ext}` : type === 'document' ? `application/${ext === 'pdf' ? 'pdf' : 'vnd.openxmlformats-officedocument.wordprocessingml.document'}` : `audio/${ext}`,
      alt: `Media ${index + 1} pour ${siteId}`,
      description: `Description du média ${index + 1}`,
      folder,
      tags: [folder, type],
      uploadedBy: 'Admin System',
      uploadedAt: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000).toISOString(),
      usageCount: Math.floor(Math.random() * 10),
      siteId,
    };
  });
};

// Helper function to generate menus for a site
const generateMenusForSite = (siteId: string): Menu[] => {
  const headerItems: MenuItem[] = [
    { id: 'item-1', label: 'Accueil', url: '/', order: 1, isActive: true },
    { id: 'item-2', label: 'À propos', url: '/about', order: 2, isActive: true },
    { id: 'item-3', label: 'Services', url: '/services', order: 3, isActive: true, children: [
      { id: 'item-3-1', label: 'Formation', url: '/services/formation', order: 1, parentId: 'item-3', isActive: true },
      { id: 'item-3-2', label: 'Financement', url: '/services/financement', order: 2, parentId: 'item-3', isActive: true },
    ]},
    { id: 'item-4', label: 'Contact', url: '/contact', order: 4, isActive: true },
  ];

  const footerItems: MenuItem[] = [
    { id: 'footer-1', label: 'Mentions légales', url: '/mentions-legales', order: 1, isActive: true },
    { id: 'footer-2', label: 'CGU', url: '/cgu', order: 2, isActive: true },
    { id: 'footer-3', label: 'Politique de confidentialité', url: '/confidentialite', order: 3, isActive: true },
  ];

  return [
    {
      id: `MENU-${siteId}-header`,
      name: 'Menu Principal',
      location: 'header',
      items: headerItems,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      siteId,
    },
    {
      id: `MENU-${siteId}-footer`,
      name: 'Menu Footer',
      location: 'footer',
      items: footerItems,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      siteId,
    },
  ];
};

// Helper function to generate SEO for a site
const generateSEOForSite = (siteId: string, siteName: string, pages: Page[]): SEO[] => {
  return pages.map((page) => ({
    id: `SEO-${siteId}-${page.id}`,
    pageId: page.id,
    pageSlug: page.slug,
    title: `${page.title} - ${siteName}`,
    description: `Découvrez ${page.title.toLowerCase()} sur ${siteName}. ${page.content.substring(0, 150)}...`,
    keywords: [siteName, page.title, 'PME', 'Côte d\'Ivoire'],
    ogImage: `/images/og-${page.slug.replace('/', '') || 'home'}.jpg`,
    ogTitle: `${page.title} - ${siteName}`,
    ogDescription: `Découvrez ${page.title.toLowerCase()} sur ${siteName}`,
    canonicalUrl: `https://${siteId}.cpu-pme.ci${page.slug}`,
    robots: 'index, follow',
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
    siteId,
  }));
};

// Mock data
export const mockSites: Site[] = [
  {
    id: 'SITE-001',
    name: 'Hub CPU-PME',
    url: 'cpu-pme.ci',
    icon: 'home',
    iconColor: 'green',
    status: 'online',
    pagesCount: 12,
    mediaCount: 345,
    isSelected: true,
  },
  {
    id: 'SITE-002',
    name: 'Incubateur',
    url: 'incubateur.cpu-pme.ci',
    icon: 'incubator',
    iconColor: 'orange',
    status: 'online',
    pagesCount: 8,
    mediaCount: 156,
  },
  {
    id: 'SITE-003',
    name: 'Marketplace',
    url: 'marketplace.cpu-pme.ci',
    icon: 'marketplace',
    iconColor: 'green',
    status: 'online',
    pagesCount: 15,
    mediaCount: 862,
  },
  {
    id: 'SITE-004',
    name: 'Appels d\'offres',
    url: 'ao.cpu-pme.ci',
    icon: 'ao',
    iconColor: 'blue',
    status: 'online',
    pagesCount: 7,
    mediaCount: 78,
  },
  {
    id: 'SITE-005',
    name: 'Financement',
    url: 'financement.cpu-pme.ci',
    icon: 'financement',
    iconColor: 'purple',
    status: 'maintenance',
    pagesCount: 9,
    mediaCount: 124,
  },
  {
    id: 'SITE-006',
    name: 'CPU Académie',
    url: 'academie.cpu-pme.ci',
    icon: 'academie',
    iconColor: 'orange',
    status: 'online',
    pagesCount: 18,
    mediaCount: 456,
  },
  {
    id: 'SITE-007',
    name: 'Événements',
    url: 'evenements.cpu-pme.ci',
    icon: 'evenements',
    iconColor: 'red',
    status: 'online',
    pagesCount: 7,
    mediaCount: 234,
  },
];

// Generate pages for each site (at least 7 pages each)
export const mockPages: Page[] = [
  ...generatePagesForSite('SITE-001', 'Hub CPU-PME', 12),
  ...generatePagesForSite('SITE-002', 'Incubateur', 8),
  ...generatePagesForSite('SITE-003', 'Marketplace', 15),
  ...generatePagesForSite('SITE-004', 'Appels d\'offres', 7),
  ...generatePagesForSite('SITE-005', 'Financement', 9),
  ...generatePagesForSite('SITE-006', 'CPU Académie', 18),
  ...generatePagesForSite('SITE-007', 'Événements', 7),
];

// Generate media for each site
export const mockMedia: Media[] = [
  ...generateMediaForSite('SITE-001', 345),
  ...generateMediaForSite('SITE-002', 156),
  ...generateMediaForSite('SITE-003', 862),
  ...generateMediaForSite('SITE-004', 78),
  ...generateMediaForSite('SITE-005', 124),
  ...generateMediaForSite('SITE-006', 456),
  ...generateMediaForSite('SITE-007', 234),
];

// Generate menus for each site
export const mockMenus: Menu[] = mockSites.flatMap(site => generateMenusForSite(site.id));

// Generate SEO for each site
export const mockSEO: SEO[] = mockSites.flatMap(site => {
  const sitePages = mockPages.filter(p => p.siteId === site.id);
  return generateSEOForSite(site.id, site.name, sitePages);
});

export const mockBanners: Banner[] = [];

export const mockGlobalIncident: GlobalIncident = {
  isActive: false,
};

// Helper functions
export const getSiteIcon = (icon: Site['icon']) => {
  const icons = {
    home: '🏠',
    incubator: '📦',
    marketplace: '🛒',
    ao: '📄',
    financement: '💰',
    academie: '🎓',
    evenements: '📅',
  };
  return icons[icon] || '🌐';
};

export const getSiteIconColor = (color: Site['iconColor']) => {
  const colors = {
    green: 'text-emerald-600',
    orange: 'text-orange-600',
    blue: 'text-blue-600',
    purple: 'text-purple-600',
    red: 'text-red-600',
  };
  return colors[color] || 'text-slate-600';
};

export const getStatusLabel = (status: Site['status']) => {
  const labels = {
    online: 'En cours de développement',
    maintenance: 'Maintenance',
    offline: 'Hors ligne',
  };
  return labels[status] || status;
};

export const getStatusBadgeColor = (status: Site['status']) => {
  const colors = {
    online: '!bg-slate-500 !text-white !border-slate-600', // En cours de développement - Gris
    maintenance: '!bg-amber-100 !text-amber-700 !border-amber-200',
    offline: '!bg-red-100 !text-red-700 !border-red-200',
  };
  return colors[status] || '!bg-slate-100 !text-slate-700 !border-slate-200';
};

export const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return `Modifié Il y a ${diffSeconds}s`;
  } else if (diffMinutes < 60) {
    return `Modifié Il y a ${diffMinutes}min`;
  } else if (diffHours < 24) {
    return `Modifié Il y a ${diffHours}h`;
  } else if (diffDays === 1) {
    return 'Modifié Il y a 1j';
  } else {
    return `Modifié Il y a ${diffDays}j`;
  }
};

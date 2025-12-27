'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, User, Building2, FileText, ShoppingCart, Briefcase, Box, Wallet, Award, Calendar, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export interface SearchResult {
  id: string;
  type: 'user' | 'org' | 'order' | 'ao' | 'project' | 'finance' | 'certificate' | 'ticket' | 'listing';
  title: string;
  subtitle?: string;
  module?: string;
  href?: string;
}

interface UniversalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (result: SearchResult) => void;
}

// Données mock pour la recherche
const mockSearchResults: SearchResult[] = [
  { id: '1', type: 'user', title: 'Jean Kouassi', subtitle: 'admin@cpu-pme.ci', module: 'Contrôle Comptes' },
  { id: '2', type: 'org', title: 'Ivoire Tech Solutions', subtitle: 'ENT-001', module: 'Contrôle Comptes' },
  { id: '3', type: 'order', title: 'Commande #4521', subtitle: 'MKT-2024-042', module: 'Marketplace' },
  { id: '4', type: 'ao', title: 'AO-2024-089', subtitle: 'Appel d\'offres construction', module: 'Appels d\'Offres' },
  { id: '5', type: 'project', title: 'Projet Incubateur #156', subtitle: 'Startup Tech', module: 'Incubateur' },
  { id: '6', type: 'finance', title: 'Dossier Financement #7892', subtitle: 'DME-2024-001', module: 'Financement' },
  { id: '7', type: 'certificate', title: 'Certificat MICI-2024-008', subtitle: 'Made in CI', module: 'Made in CI' },
  { id: '8', type: 'ticket', title: 'Ticket #1234', subtitle: 'Support technique', module: 'Support' },
  { id: '9', type: 'listing', title: 'Annonce Marketplace #567', subtitle: 'Service développement', module: 'Marketplace' },
];

const getTypeIcon = (type: SearchResult['type']) => {
  switch (type) {
    case 'user':
      return User;
    case 'org':
      return Building2;
    case 'order':
      return ShoppingCart;
    case 'ao':
      return Briefcase;
    case 'project':
      return Box;
    case 'finance':
      return Wallet;
    case 'certificate':
      return Award;
    case 'ticket':
      return FileText;
    case 'listing':
      return FileText;
    default:
      return FileText;
  }
};

const getTypeLabel = (type: SearchResult['type']) => {
  const labels: Record<SearchResult['type'], string> = {
    user: 'Utilisateur',
    org: 'Organisation',
    order: 'Commande',
    ao: 'Appel d\'offres',
    project: 'Projet',
    finance: 'Financement',
    certificate: 'Certificat',
    ticket: 'Ticket',
    listing: 'Annonce',
  };
  return labels[type] || type;
};

export const UniversalSearch = ({ isOpen, onClose, onSelect }: UniversalSearchProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    // Simuler une recherche avec délai
    const timer = setTimeout(() => {
      const filtered = mockSearchResults.filter(
        (result) =>
          result.title.toLowerCase().includes(query.toLowerCase()) ||
          result.subtitle?.toLowerCase().includes(query.toLowerCase()) ||
          result.id.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered.slice(0, 8));
      setIsLoading(false);
      setSelectedIndex(0);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleSelect = (result: SearchResult) => {
    onSelect?.(result);
    onClose();
    setQuery('');
    setResults([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50" onClick={onClose}>
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input de recherche */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher par ID, nom, téléphone, email, SIRET/RCCM, référence commande, AO, projet..."
            className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
            <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 font-mono">⌘</kbd>
            <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 font-mono">K</kbd>
          </div>
        </div>

        {/* Résultats */}
        <div ref={resultsRef} className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : query && results.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400">
              <p className="text-sm">Aucun résultat trouvé</p>
              <p className="text-xs mt-1">Essayez avec d'autres mots-clés</p>
            </div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((result, index) => {
                const Icon = getTypeIcon(result.type);
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={result.id}
                    onClick={() => handleSelect(result)}
                    className={`w-full flex items-start gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                      isSelected ? 'bg-slate-50 dark:bg-slate-800' : ''
                    }`}
                  >
                    <div className="flex-shrink-0 p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                      <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{result.title}</p>
                        <Badge variant="outline" className="text-xs">
                          {getTypeLabel(result.type)}
                        </Badge>
                      </div>
                      {result.subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{result.subtitle}</p>
                      )}
                      {result.module && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{result.module}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400">
              <p className="text-sm">Tapez pour rechercher...</p>
              <p className="text-xs mt-1">ID, nom, téléphone, email, RCCM, référence, etc.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


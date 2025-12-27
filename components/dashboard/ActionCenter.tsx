'use client';

/**
 * Composant ActionCenter - Centre d'actions pour gérer toutes les tâches prioritaires
 * Inclut filtres, recherche, pagination et tri
 */

import { useState, useMemo, useCallback } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { AlertTriangle, Clock, User, ChevronRight, FileText, Calendar, CheckCircle2, XCircle, Search, Filter, ChevronUp, ChevronDown, Settings, Download } from 'lucide-react';
import { mockTasks } from './data';
import { useDebounce } from '@/hooks/common/useDebounce';

export interface Task {
  id: string;
  module: string;
  moduleColor?: 'orange' | 'green';
  objet: string;
  gravite: 'Critique' | 'Haute' | 'Moyenne' | 'Basse';
  sla: string;
  slaColor?: 'red' | 'orange' | 'green';
  assigne: string;
  assigneA?: string; // Nouveau : à qui assigner
  decision?: 'approuve' | 'rejete' | 'en_attente' | null; // Nouveau : décision
  motif?: string; // Nouveau : motif de la décision
  action: string;
}

interface ActionCenterProps {
  tasks?: Task[];
  pendingCount?: number;
  loading?: boolean;
}


const getGraviteColor = (gravite: string): string => {
  switch (gravite) {
    case 'Critique':
      return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    case 'Haute':
      return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
    case 'Moyenne':
      return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
    case 'Basse':
      return 'bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    default:
      return 'bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  }
};

const getModuleColor = (color?: string): string => {
  switch (color) {
    case 'orange':
      return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
    case 'green':
      return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  }
};

const getSLAColor = (color?: string): string => {
  switch (color) {
    case 'red':
      return 'text-red-600 dark:text-red-400';
    case 'orange':
      return 'text-orange-600 dark:text-orange-400';
    case 'green':
      return 'text-emerald-600 dark:text-emerald-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
};

// Composant pour afficher une tâche en mode carte (mobile)
const TaskCard = ({ task, onActionClick }: { task: Task; onActionClick: (task: Task) => void }) => {
  return (
    <div className="border-b border-slate-100 dark:border-slate-800 last:border-b-0 p-4 space-y-3">
      {/* En-tête avec Module et Gravité */}
      <div className="flex items-start justify-between gap-2">
        <Badge 
          variant="outline" 
          className={`text-xs ${getModuleColor(task.moduleColor)}`}
        >
          {task.module}
        </Badge>
        <Badge 
          variant="outline" 
          className={`text-xs ${getGraviteColor(task.gravite)}`}
        >
          {task.gravite}
        </Badge>
      </div>

      {/* Objet */}
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
          {task.objet}
        </p>
      </div>

      {/* SLA et Assigné */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-1.5">
          {task.slaColor === 'red' ? (
            <AlertTriangle className={`h-3.5 w-3.5 ${getSLAColor(task.slaColor)}`} />
          ) : (
            <Clock className={`h-3.5 w-3.5 ${getSLAColor(task.slaColor)}`} />
          )}
          <span className={`text-xs font-medium ${getSLAColor(task.slaColor)}`}>
            {task.sla}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {task.assigne}
          </span>
        </div>
      </div>

      {/* Action */}
      <div className="pt-1">
        <Button 
          variant="outline" 
          size="sm" 
          className="text-xs w-full"
          onClick={() => onActionClick(task)}
        >
          {task.action} →
        </Button>
      </div>
    </div>
  );
};

// Composant pour afficher les tâches en mode mobile (cartes)
const TasksCards = ({ tasks, onActionClick }: { tasks: Task[]; onActionClick: (task: Task) => void }) => {
  return (
    <div className="divide-y divide-slate-100">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onActionClick={onActionClick} />
      ))}
    </div>
  );
};

// Composant pour afficher le tableau des tâches (desktop)
const TasksTable = ({ tasks, onActionClick }: { tasks: Task[]; onActionClick: (task: Task) => void }) => {
  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeadCell className="w-[120px]">Module</TableHeadCell>
              <TableHeadCell>Objet</TableHeadCell>
              <TableHeadCell className="w-[100px]">Gravité</TableHeadCell>
              <TableHeadCell className="w-[120px]">SLA</TableHeadCell>
              <TableHeadCell className="w-[140px]">Assigné</TableHeadCell>
              <TableHeadCell className="w-[140px]">Assigner</TableHeadCell>
              <TableHeadCell className="w-[120px]">Décision</TableHeadCell>
              <TableHeadCell className="w-[150px]">Action</TableHeadCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id} hover>
                <TableCell className="whitespace-nowrap">
                  <Badge 
                    variant="outline" 
                    className={`text-xs whitespace-nowrap ${getModuleColor(task.moduleColor)}`}
                  >
                    {task.module}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-slate-900 line-clamp-1">
                    {task.objet}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <Badge 
                    variant="outline" 
                    className={`text-xs whitespace-nowrap ${getGraviteColor(task.gravite)}`}
                  >
                    {task.gravite}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {task.slaColor === 'red' ? (
                      <AlertTriangle className={`h-3.5 w-3.5 flex-shrink-0 ${getSLAColor(task.slaColor)}`} />
                    ) : (
                      <Clock className={`h-3.5 w-3.5 flex-shrink-0 ${getSLAColor(task.slaColor)}`} />
                    )}
                    <span className={`text-xs font-medium whitespace-nowrap ${getSLAColor(task.slaColor)}`}>
                      {task.sla}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                      {task.assigne}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <select
                    value={task.assigneA || ''}
                    onChange={(e) => {
                      // Ici on mettrait à jour l'assignation
                      console.log('Assigner à:', e.target.value);
                    }}
                    className="text-xs px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="">Assigner...</option>
                    <option value="marie-k">Marie K.</option>
                    <option value="jean-p">Jean P.</option>
                    <option value="sophie-l">Sophie L.</option>
                  </select>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {task.decision ? (
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        task.decision === 'approuve'
                          ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                          : task.decision === 'rejete'
                          ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                          : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {task.decision === 'approuve' ? 'Approuvé' : task.decision === 'rejete' ? 'Rejeté' : 'En attente'}
                    </Badge>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs whitespace-nowrap"
                    onClick={() => onActionClick(task)}
                  >
                    {task.action} →
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// Composant pour afficher les détails d'une tâche dans un drawer
const TaskDetailDrawer = ({ 
  task, 
  isOpen, 
  onClose, 
  onValidate, 
  onReject 
}: { 
  task: Task | null; 
  isOpen: boolean; 
  onClose: () => void;
  onValidate: (task: Task) => void;
  onReject: (task: Task) => void;
}) => {
  if (!task) return null;

  const handleValidate = () => {
    onValidate(task);
    onClose();
  };

  const handleReject = () => {
    onReject(task);
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Détails - ${task.module}`}
      size="md"
      resizable={true}
    >
      <div className="p-4 sm:p-6 space-y-6">
        {/* Informations principales */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
              Objet
            </label>
            <p className="text-sm text-slate-900 dark:text-slate-100">{task.objet}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                Module
              </label>
              <Badge 
                variant="outline" 
                className={`text-xs ${getModuleColor(task.moduleColor)}`}
              >
                {task.module}
              </Badge>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                Gravité
              </label>
              <Badge 
                variant="outline" 
                className={`text-xs ${getGraviteColor(task.gravite)}`}
              >
                {task.gravite}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                SLA
              </label>
              <div className="flex items-center gap-1.5">
                {task.slaColor === 'red' ? (
                  <AlertTriangle className={`h-4 w-4 ${getSLAColor(task.slaColor)}`} />
                ) : (
                  <Clock className={`h-4 w-4 ${getSLAColor(task.slaColor)}`} />
                )}
                <span className={`text-sm font-medium ${getSLAColor(task.slaColor)}`}>
                  {task.sla}
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                Assigné à
              </label>
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {task.assigne}
                </span>
              </div>
            </div>
          </div>

          {/* Décision et Motif */}
          {(task.decision || task.motif) && (
            <div className="space-y-3">
              {task.decision && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                    Décision
                  </label>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      task.decision === 'approuve'
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                        : task.decision === 'rejete'
                        ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                        : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {task.decision === 'approuve' ? 'Approuvé' : task.decision === 'rejete' ? 'Rejeté' : 'En attente'}
                  </Badge>
                </div>
              )}
              {task.motif && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">
                    Motif
                  </label>
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    {task.motif}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section détails supplémentaires (mock) */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <FileText className="h-4 w-4 text-slate-400 dark:text-slate-500" />
            <span>Documents joints: 3 fichiers</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Calendar className="h-4 w-4 text-slate-400 dark:text-slate-500" />
            <span>Créé le: {new Date().toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={handleValidate}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Valider
            </Button>
            <Button
              variant="danger"
              size="md"
              className="flex-1"
              onClick={handleReject}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Rejeter
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};

export const ActionCenter = ({ 
  tasks = mockTasks, 
  pendingCount = tasks.length,
  loading = false 
}: ActionCenterProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  
  // États pour filtres, recherche, pagination et tri
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [graviteFilter, setGraviteFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Task | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const itemsPerPage = 9;

  // Debounce de la recherche
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Extraction des valeurs uniques pour les filtres
  const uniqueModules = useMemo(() => {
    return Array.from(new Set(tasks.map(t => t.module)));
  }, [tasks]);

  const uniqueGravites = useMemo(() => {
    return Array.from(new Set(tasks.map(t => t.gravite)));
  }, [tasks]);

  const uniqueAssignees = useMemo(() => {
    return Array.from(new Set(tasks.map(t => t.assigne)));
  }, [tasks]);

  // Filtrage et tri des tâches
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks;

    // Filtre par recherche
    if (debouncedSearchQuery) {
      const query = debouncedSearchQuery.toLowerCase();
      filtered = filtered.filter(task => 
        task.objet.toLowerCase().includes(query) ||
        task.module.toLowerCase().includes(query) ||
        task.assigne.toLowerCase().includes(query)
      );
    }

    // Filtre par module
    if (moduleFilter !== 'all') {
      filtered = filtered.filter(task => task.module === moduleFilter);
    }

    // Filtre par gravité
    if (graviteFilter !== 'all') {
      filtered = filtered.filter(task => task.gravite === graviteFilter);
    }

    // Filtre par assigné
    if (assigneeFilter !== 'all') {
      filtered = filtered.filter(task => task.assigne === assigneeFilter);
    }

    // Tri
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          const comparison = aValue.localeCompare(bValue);
          return sortDirection === 'asc' ? comparison : -comparison;
        }
        
        return 0;
      });
    }

    return filtered;
  }, [tasks, debouncedSearchQuery, moduleFilter, graviteFilter, assigneeFilter, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedTasks.length / itemsPerPage);
  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedTasks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedTasks, currentPage, itemsPerPage]);

  const displayedTasks = paginatedTasks;
  const hasMoreTasks = filteredAndSortedTasks.length > itemsPerPage;
  const remainingCount = filteredAndSortedTasks.length - paginatedTasks.length;

  // Handler pour le tri
  const handleSort = useCallback((field: keyof Task) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  }, [sortField]);

  // Handler pour l'export
  const handleExport = useCallback(() => {
    const csv = [
      ['Module', 'Objet', 'Gravité', 'SLA', 'Assigné', 'Action'].join(','),
      ...filteredAndSortedTasks.map(task => [
        task.module,
        `"${task.objet.replace(/"/g, '""')}"`,
        task.gravite,
        task.sla,
        task.assigne,
        task.action
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `action-center-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredAndSortedTasks]);

  const handleActionClick = (task: Task) => {
    setSelectedTask(task);
    setIsDetailDrawerOpen(true);
  };

  const handleValidate = (task: Task) => {
    // Logique de validation - à remplacer par un appel API réel
    // showToast(`Tâche ${task.id} validée`, 'success');
  };

  const handleReject = (task: Task) => {
    // Logique de rejet - à remplacer par un appel API réel
    // showToast(`Tâche ${task.id} rejetée`, 'info');
  };

  // Réinitialiser la page lors du changement de filtres
  const handleFilterChange = useCallback((filterType: 'module' | 'gravite' | 'assignee', value: string) => {
    if (filterType === 'module') setModuleFilter(value);
    if (filterType === 'gravite') setGraviteFilter(value);
    if (filterType === 'assignee') setAssigneeFilter(value);
    setCurrentPage(1);
  }, []);

  if (loading) {
    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6">
        <div className="text-center text-sm text-slate-500 dark:text-slate-400">Chargement...</div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">Action Center</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {filteredAndSortedTasks.length} tâche{filteredAndSortedTasks.length > 1 ? 's' : ''} trouvée{filteredAndSortedTasks.length > 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="gray" className="text-xs">
              {pendingCount} en attente
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-2"
              aria-label="Exporter les tâches"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Exporter</span>
            </Button>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 space-y-3">
          {/* Recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par objet, module ou assigné..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Rechercher dans les tâches"
            />
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={moduleFilter}
              onChange={(e) => handleFilterChange('module', e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Filtrer par module"
            >
              <option value="all">Tous les modules</option>
              {uniqueModules.map(module => (
                <option key={module} value={module}>{module}</option>
              ))}
            </select>

            <select
              value={graviteFilter}
              onChange={(e) => handleFilterChange('gravite', e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Filtrer par gravité"
            >
              <option value="all">Toutes les gravités</option>
              {uniqueGravites.map(gravite => (
                <option key={gravite} value={gravite}>{gravite}</option>
              ))}
            </select>

            <select
              value={assigneeFilter}
              onChange={(e) => handleFilterChange('assignee', e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Filtrer par assigné"
            >
              <option value="all">Tous les assignés</option>
              {uniqueAssignees.map(assignee => (
                <option key={assignee} value={assignee}>{assignee}</option>
              ))}
            </select>

            {(moduleFilter !== 'all' || graviteFilter !== 'all' || assigneeFilter !== 'all' || searchQuery) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setModuleFilter('all');
                  setGraviteFilter('all');
                  setAssigneeFilter('all');
                  setCurrentPage(1);
                }}
                className="gap-2 text-xs"
                aria-label="Réinitialiser les filtres"
              >
                <XCircle className="h-3.5 w-3.5" />
                Réinitialiser
              </Button>
            )}
          </div>
        </div>

        {/* Mode Desktop - Tableau */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell className="w-[120px]">
                    <button
                      onClick={() => handleSort('module')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                      aria-label="Trier par module"
                    >
                      Module
                      {sortField === 'module' && (
                        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </TableHeadCell>
                  <TableHeadCell>
                    <button
                      onClick={() => handleSort('objet')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                      aria-label="Trier par objet"
                    >
                      Objet
                      {sortField === 'objet' && (
                        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </TableHeadCell>
                  <TableHeadCell className="w-[100px]">
                    <button
                      onClick={() => handleSort('gravite')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                      aria-label="Trier par gravité"
                    >
                      Gravité
                      {sortField === 'gravite' && (
                        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </TableHeadCell>
                  <TableHeadCell className="w-[120px]">
                    <button
                      onClick={() => handleSort('sla')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                      aria-label="Trier par SLA"
                    >
                      SLA
                      {sortField === 'sla' && (
                        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </TableHeadCell>
                  <TableHeadCell className="w-[140px]">
                    <button
                      onClick={() => handleSort('assigne')}
                      className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400"
                      aria-label="Trier par assigné"
                    >
                      Assigné
                      {sortField === 'assigne' && (
                        sortDirection === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  </TableHeadCell>
                  <TableHeadCell className="w-[150px]">Action</TableHeadCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedTasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell className="whitespace-nowrap">
                      <Badge 
                        variant="outline" 
                        className={`text-xs whitespace-nowrap ${getModuleColor(task.moduleColor)}`}
                      >
                        {task.module}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-900 dark:text-slate-100 line-clamp-1">
                        {task.objet}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge 
                        variant="outline" 
                        className={`text-xs whitespace-nowrap ${getGraviteColor(task.gravite)}`}
                      >
                        {task.gravite}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {task.slaColor === 'red' ? (
                          <AlertTriangle className={`h-3.5 w-3.5 flex-shrink-0 ${getSLAColor(task.slaColor)}`} />
                        ) : (
                          <Clock className={`h-3.5 w-3.5 flex-shrink-0 ${getSLAColor(task.slaColor)}`} />
                        )}
                        <span className={`text-xs font-medium whitespace-nowrap ${getSLAColor(task.slaColor)}`}>
                          {task.sla}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                        <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {task.assigne}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-xs whitespace-nowrap"
                        onClick={() => handleActionClick(task)}
                      >
                        {task.action} →
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Mode Mobile - Cartes */}
        <div className="md:hidden">
          <TasksCards tasks={displayedTasks} onActionClick={handleActionClick} />
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Page {currentPage} sur {totalPages} ({filteredAndSortedTasks.length} tâche{filteredAndSortedTasks.length > 1 ? 's' : ''})
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="text-xs"
                  aria-label="Page précédente"
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDrawerOpen(true)}
                  className="text-xs"
                  aria-label="Voir toutes les tâches"
                >
                  Voir tout ({filteredAndSortedTasks.length})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="text-xs"
                  aria-label="Page suivante"
                >
                  Suivant
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Drawer avec toutes les tâches */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={`Action Center - Toutes les tâches (${filteredAndSortedTasks.length} au total)`}
        size="lg"
        resizable={true}
      >
        {/* Mode Desktop dans le drawer */}
        <div className="hidden md:block">
          <TasksTable tasks={filteredAndSortedTasks} onActionClick={handleActionClick} />
        </div>
        {/* Mode Mobile dans le drawer */}
        <div className="md:hidden p-4">
          <TasksCards tasks={filteredAndSortedTasks} onActionClick={handleActionClick} />
        </div>
      </Drawer>

      {/* Drawer de détails de la tâche */}
      <TaskDetailDrawer
        task={selectedTask}
        isOpen={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedTask(null);
        }}
        onValidate={handleValidate}
        onReject={handleReject}
      />
    </>
  );
};


'use client';

import { useState } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { AlertTriangle, Clock, User, ChevronRight, FileText, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { mockTasks } from './data';

export interface Task {
  id: string;
  module: string;
  moduleColor?: 'orange' | 'green';
  objet: string;
  gravite: 'Critique' | 'Haute' | 'Moyenne' | 'Basse';
  sla: string;
  slaColor?: 'red' | 'orange' | 'green';
  assigne: string;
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
  const displayedTasks = tasks.slice(0, 9);
  const hasMoreTasks = tasks.length > 9;
  const remainingCount = tasks.length - 9;

  const handleActionClick = (task: Task) => {
    setSelectedTask(task);
    setIsDetailDrawerOpen(true);
  };

  const handleValidate = (task: Task) => {
    console.log('Validation de la tâche:', task);
    // Ici vous pouvez ajouter la logique de validation
    // Par exemple, appeler une API
  };

  const handleReject = (task: Task) => {
    console.log('Rejet de la tâche:', task);
    // Ici vous pouvez ajouter la logique de rejet
    // Par exemple, appeler une API
  };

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
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tâches prioritaires à traiter</p>
          </div>
          <Badge variant="gray" className="text-xs">
            {pendingCount} en attente
          </Badge>
        </div>

        {/* Mode Desktop - Tableau */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell className="w-[120px]">Module</TableHeadCell>
                  <TableHeadCell>Objet</TableHeadCell>
                  <TableHeadCell className="w-[100px]">Gravité</TableHeadCell>
                  <TableHeadCell className="w-[120px]">SLA</TableHeadCell>
                  <TableHeadCell className="w-[140px]">Assigné</TableHeadCell>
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

        {/* Bouton pour voir toutes les tâches */}
        {hasMoreTasks && (
          <div className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-2 text-sm font-medium text-[color:var(--color-primary-700)] dark:text-emerald-400 hover:text-[color:var(--color-primary-800)] dark:hover:text-emerald-300 transition-colors w-full justify-center"
            >
              Voir toutes les tâches ({remainingCount} restantes)
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Drawer avec toutes les tâches */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={`Action Center - Toutes les tâches (${tasks.length} au total)`}
        size="lg"
        resizable={true}
      >
        {/* Mode Desktop dans le drawer */}
        <div className="hidden md:block">
          <TasksTable tasks={tasks} onActionClick={handleActionClick} />
        </div>
        {/* Mode Mobile dans le drawer */}
        <div className="md:hidden p-4">
          <TasksCards tasks={tasks} onActionClick={handleActionClick} />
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


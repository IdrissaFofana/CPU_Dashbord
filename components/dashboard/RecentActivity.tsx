'use client';

import { useState } from 'react';
import { CheckCircle2, AlertTriangle, ShoppingCart, User, ChevronRight } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { mockActivities } from './data';

export interface Activity {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
}

interface RecentActivityProps {
  activities?: Activity[];
  realTime?: boolean;
  loading?: boolean;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
    case 'warning':
      return <ShoppingCart className="h-4 w-4 text-orange-600" />;
    case 'error':
      return <AlertTriangle className="h-4 w-4 text-red-600" />;
    default:
      return <CheckCircle2 className="h-4 w-4 text-slate-600" />;
  }
};

const getActivityBgColor = (type: string): string => {
  switch (type) {
    case 'success':
      return 'bg-emerald-50';
    case 'warning':
      return 'bg-orange-50';
    case 'error':
      return 'bg-red-50';
    default:
      return 'bg-slate-50';
  }
};

// Composant pour afficher une activité
const ActivityItem = ({ activity }: { activity: Activity }) => {
  return (
    <li className="flex items-start gap-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${getActivityBgColor(activity.type)} dark:${activity.type === 'success' ? 'bg-emerald-900/30' : activity.type === 'warning' ? 'bg-orange-900/30' : activity.type === 'error' ? 'bg-red-900/30' : 'bg-slate-800/50'} flex-shrink-0 mt-0.5`}>
        {getActivityIcon(activity.type)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{activity.title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
              {activity.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-slate-400 dark:text-slate-500">{activity.timestamp}</span>
          {activity.user && (
            <>
              <span className="text-xs text-slate-300 dark:text-slate-600">•</span>
              <div className="flex items-center gap-1">
                <User className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                <span className="text-xs text-slate-400 dark:text-slate-500">{activity.user}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </li>
  );
};

export const RecentActivity = ({
  activities = mockActivities,
  realTime = true,
  loading = false,
}: RecentActivityProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const displayedActivities = activities.slice(0, 3);
  const hasMoreActivities = activities.length > 3;
  const remainingCount = activities.length - 3;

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
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">Activité Récente</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Dernières actions du Hub</p>
          </div>
          {realTime && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              <span>Temps réel</span>
            </div>
          )}
        </div>

        {/* Liste des activités - 3 premières */}
        <div className="p-4 sm:p-6">
          <ul className="space-y-4">
            {displayedActivities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </ul>
        </div>

        {/* Bouton pour voir toutes les activités */}
        {hasMoreActivities && (
          <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-2 text-sm font-medium text-[color:var(--color-primary-700)] dark:text-emerald-400 hover:text-[color:var(--color-primary-800)] dark:hover:text-emerald-300 transition-colors w-full justify-center cursor-pointer"
            >
              Voir toutes les activités ({remainingCount} restantes)
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Drawer avec toutes les activités */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={`Activité Récente - Toutes les activités (${activities.length} au total)`}
        size="md"
        resizable={true}
      >
        <div className="p-4 sm:p-6">
          <ul className="space-y-4">
            {activities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </ul>
        </div>
      </Drawer>
    </>
  );
};


interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export const Skeleton = ({
  className = '',
  variant = 'rectangular',
  width,
  height,
}: SkeletonProps) => {
  const baseClasses = 'animate-pulse bg-slate-200 dark:bg-slate-800';
  
  const variantClasses = {
    text: 'rounded-[5px]',
    circular: 'rounded-full',
    rectangular: 'rounded-[5px]',
  };

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
    />
  );
};

// Composants de skeleton pré-configurés
export const SkeletonCard = () => (
  <div className="rounded-[5px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 lg:p-6">
    <Skeleton variant="text" width="40%" height={20} className="mb-4" />
    <Skeleton variant="text" width="100%" height={16} className="mb-2" />
    <Skeleton variant="text" width="80%" height={16} />
  </div>
);

export const SkeletonListItem = () => (
  <div className="p-3 sm:p-4">
    <div className="flex items-start gap-3">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="60%" height={16} />
        <Skeleton variant="text" width="40%" height={14} />
      </div>
    </div>
  </div>
);

export const SkeletonTableRow = () => (
  <div className="p-3 sm:p-4 border-b border-slate-100 dark:border-slate-800">
    <div className="flex items-center gap-3">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="50%" height={16} />
        <Skeleton variant="text" width="70%" height={14} />
      </div>
      <Skeleton variant="text" width={80} height={32} />
    </div>
  </div>
);

export const SkeletonStats = () => (
  <>
    {Array.from({ length: 8 }).map((_, i) => (
      <article key={i} className="group relative rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-900/50 p-4 sm:p-5 transition-all duration-200">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-2">
            <Skeleton variant="text" width="60%" height={12} className="mb-2" />
            <Skeleton variant="text" width="40%" height={28} />
          </div>
          <Skeleton variant="circular" width={40} height={40} />
        </div>
        <Skeleton variant="text" width="70%" height={12} className="mb-3" />
        <div className="flex items-center gap-1.5 pt-1">
          <Skeleton variant="text" width={16} height={16} />
          <Skeleton variant="text" width={60} height={12} />
          <Skeleton variant="text" width={100} height={12} />
        </div>
      </article>
    ))}
  </>
);

// Skeleton complet pour la page dashboard
export const SkeletonDashboard = () => (
  <div className="space-y-6">
    {/* En-tête du dashboard */}
    <div className="flex items-center justify-between">
      <div>
        <Skeleton variant="text" width={120} height={32} className="mb-2" />
        <Skeleton variant="text" width={250} height={16} />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton variant="circular" width={8} height={8} />
        <Skeleton variant="text" width={180} height={14} />
      </div>
    </div>

    {/* Bannière d'alertes critiques */}
    <div className="flex items-center gap-4 rounded-lg border border-red-200 dark:border-red-800/50 bg-pink-50 dark:bg-red-950/30 p-4">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width={150} height={18} />
        <Skeleton variant="text" width="80%" height={14} />
      </div>
      <Skeleton variant="text" width={120} height={20} />
    </div>

    {/* Grille des KPI */}
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SkeletonStats />
    </section>

    {/* Panneaux d'information */}
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Action Center - Prend 2 colonnes */}
      <div className="lg:col-span-2 space-y-2">
        {/* Action Center Skeleton */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
            <div>
              <Skeleton variant="text" width={140} height={20} className="mb-1" />
              <Skeleton variant="text" width={200} height={12} />
            </div>
            <Skeleton variant="text" width={100} height={24} />
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-3 last:border-b-0">
                  <Skeleton variant="text" width={80} height={24} />
                  <Skeleton variant="text" width="30%" height={16} />
                  <Skeleton variant="text" width={70} height={24} />
                  <Skeleton variant="text" width={100} height={16} />
                  <Skeleton variant="text" width={100} height={16} />
                  <Skeleton variant="text" width={120} height={32} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* StatsCards Skeleton */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 sm:p-5 lg:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Skeleton variant="text" width={16} height={16} />
                  <Skeleton variant="text" width={60} height={28} />
                </div>
                <Skeleton variant="text" width={120} height={14} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Colonne droite - SystemHealth et RecentActivity */}
      <div className="space-y-4">
        {/* SystemHealth Skeleton */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <div>
              <Skeleton variant="text" width={120} height={20} className="mb-1" />
              <Skeleton variant="text" width={150} height={12} />
            </div>
          </div>
          <div className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <Skeleton variant="text" width={100} height={14} />
                  <Skeleton variant="text" width={50} height={14} />
                </div>
                <Skeleton variant="text" width="100%" height={6} />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <Skeleton variant="text" width={60} height={20} className="mb-1" />
                <Skeleton variant="text" width={80} height={12} />
              </div>
              <div>
                <Skeleton variant="text" width={40} height={20} className="mb-1" />
                <Skeleton variant="text" width={100} height={12} />
              </div>
            </div>
          </div>
        </div>

        {/* RecentActivity Skeleton */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <div>
              <Skeleton variant="text" width={120} height={20} className="mb-1" />
              <Skeleton variant="text" width={150} height={12} />
            </div>
          </div>
          <div className="p-6">
            <ul className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Skeleton variant="circular" width={32} height={32} />
                  <div className="flex-1 min-w-0">
                    <Skeleton variant="text" width="70%" height={16} className="mb-1" />
                    <Skeleton variant="text" width="90%" height={14} className="mb-1.5" />
                    <div className="flex items-center gap-2">
                      <Skeleton variant="text" width={80} height={12} />
                      <Skeleton variant="text" width={4} height={4} />
                      <Skeleton variant="text" width={60} height={12} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
);


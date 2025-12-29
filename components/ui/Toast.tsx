'use client';

import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

const toastConfig = {
  success: {
    icon: CheckCircle,
    bgColor: 'bg-white',
    textColor: 'text-slate-900',
    borderColor: 'border-slate-200',
    iconBg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    iconColor: 'text-white',
  },
  error: {
    icon: AlertCircle,
    bgColor: 'bg-white',
    textColor: 'text-slate-900',
    borderColor: 'border-slate-200',
    iconBg: 'bg-gradient-to-br from-rose-400 to-rose-600',
    iconColor: 'text-white',
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-white',
    textColor: 'text-slate-900',
    borderColor: 'border-slate-200',
    iconBg: 'bg-gradient-to-br from-amber-400 to-amber-600',
    iconColor: 'text-white',
  },
  info: {
    icon: Info,
    bgColor: 'bg-white',
    textColor: 'text-slate-900',
    borderColor: 'border-slate-200',
    iconBg: 'bg-gradient-to-br from-blue-400 to-blue-600',
    iconColor: 'text-white',
  },
};

export const Toast = ({ message, type = 'info', duration = 5000, onClose }: ToastProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animation d'entrée
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });

    // Fermeture automatique
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Attendre la fin de l'animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const config = toastConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] transition-all duration-300 ease-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div
        className={`flex items-start gap-3 sm:gap-4 rounded-xl border ${config.borderColor} ${config.bgColor} px-3 sm:px-5 py-4 sm:py-5 shadow-2xl min-w-[280px] sm:min-w-[360px] max-w-[calc(100vw-2rem)] sm:max-w-md`}
      >
        {/* Icône avec fond gradient */}
        <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${config.iconBg} shadow-sm`}>
          <Icon className={`h-6 w-6 ${config.iconColor}`} />
        </div>
        
        {/* Contenu */}
        <div className="flex-1 min-w-0 pt-1">
          <p className={`text-sm font-semibold ${config.textColor} leading-snug`}>{message}</p>
        </div>
        
        {/* Bouton de fermeture */}
        <button
          type="button"
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Fermer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type: ToastType }>;
  onRemove: (id: string) => void;
}

export const ToastContainer = ({ toasts, onRemove }: ToastContainerProps) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
};


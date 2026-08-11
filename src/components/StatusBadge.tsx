import React from 'react';
import { ClaimStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  Send,
  Clock,
  Search,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Archive,
} from 'lucide-react';

interface Props {
  status: ClaimStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const { formatStatus } = useLanguage();

  const getStyleAndIcon = (st: ClaimStatus) => {
    switch (st) {
      case 'Déclaration envoyée':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
          icon: Send,
        };
      case 'En cours de traitement':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
          icon: Clock,
        };
      case 'En cours d’expertise':
        return {
          bg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
          icon: Search,
        };
      case 'Informations complémentaires demandées':
        return {
          bg: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
          icon: HelpCircle,
        };
      case 'Acceptée':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
          icon: CheckCircle2,
        };
      case 'Refusée':
        return {
          bg: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800',
          icon: XCircle,
        };
      case 'Dossier clôturé':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
          icon: Archive,
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: Clock,
        };
    }
  };

  const { bg, icon: Icon } = getStyleAndIcon(status);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm sm:text-base px-3 py-1.5 gap-2 font-semibold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span
      id={`status-badge-${status.replace(/\s+/g, '-').toLowerCase()}`}
      className={`inline-flex items-center rounded-full border ${bg} ${sizeClasses[size]} transition-all shadow-2xs whitespace-nowrap`}
    >
      <Icon className={iconSizes[size]} />
      <span>{formatStatus(status)}</span>
    </span>
  );
};

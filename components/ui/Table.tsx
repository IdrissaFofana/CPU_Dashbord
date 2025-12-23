'use client';

import { ReactNode, HTMLAttributes } from 'react';

// Composant Table (conteneur principal)
export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  children: ReactNode;
  className?: string;
}

export const Table = ({ children, className = '', ...props }: TableProps) => {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
      <div className="overflow-x-auto">
        <table className={`w-full ${className}`} {...props}>
          {children}
        </table>
      </div>
    </div>
  );
};

// Composant TableHeader
export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  children: ReactNode;
  className?: string;
}

export const TableHeader = ({ children, className = '', ...props }: TableHeaderProps) => {
  return (
    <thead className={`bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 ${className}`} {...props}>
      {children}
    </thead>
  );
};

// Composant TableBody
export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  children: ReactNode;
  className?: string;
}

export const TableBody = ({ children, className = '', ...props }: TableBodyProps) => {
  return (
    <tbody className={`divide-y divide-slate-100 dark:divide-slate-800 ${className}`} {...props}>
      {children}
    </tbody>
  );
};

// Composant TableRow
export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const TableRow = ({ 
  children, 
  className = '', 
  hover = false,
  onClick,
  ...props 
}: TableRowProps) => {
  return (
    <tr
      onClick={onClick}
      className={`
        transition-colors duration-150
        ${hover || onClick ? 'hover:bg-slate-50/50 dark:hover:bg-slate-800/50 cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </tr>
  );
};

// Composant TableHeadCell
export interface TableHeadCellProps extends HTMLAttributes<HTMLTableCellElement> {
  children: ReactNode;
  className?: string;
}

export const TableHeadCell = ({ children, className = '', ...props }: TableHeadCellProps) => {
  return (
    <th
      className={`px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider ${className}`}
      {...props}
    >
      {children}
    </th>
  );
};

// Composant TableCell
export interface TableCellProps extends HTMLAttributes<HTMLTableCellElement> {
  children: ReactNode;
  className?: string;
}

export const TableCell = ({ children, className = '', ...props }: TableCellProps) => {
  return (
    <td
      className={`px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 ${className}`}
      {...props}
    >
      {children}
    </td>
  );
};

// Composant TableContainer (wrapper optionnel)
export interface TableContainerProps {
  children: ReactNode;
  className?: string;
}

export const TableContainer = ({ children, className = '' }: TableContainerProps) => {
  return (
    <div className={`overflow-hidden rounded-lg border border-slate-200 bg-white ${className}`}>
      {children}
    </div>
  );
};

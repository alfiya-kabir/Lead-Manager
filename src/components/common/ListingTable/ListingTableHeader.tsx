import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ColumnDefinition, SortConfig } from './types';

interface ListingTableHeaderProps<T> {
  columns: ColumnDefinition<T>[];
  sortConfig: SortConfig<T> | null;
  onSort: (field: keyof T) => void;
}

export const ListingTableHeader = <T,>({ columns, sortConfig, onSort }: ListingTableHeaderProps<T>) => {
  const { t } = useTranslation('modules');

  const getSortIcon = (field: keyof T) => {
    if (!sortConfig || sortConfig.field !== field) {
      return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="h-4 w-4 text-primary" />
    ) : (
      <ArrowDown className="h-4 w-4 text-primary" />
    );
  };

  return (
    <thead>
      <tr className="border border-gray-200 dark:border-gray-800 
               bg-blue-50 dark:bg-gray-800/40">
        {columns.map((column) => (
          <th
            key={column.key}
            className={`p-3 text-sm font-medium text-foreground ${column.width || ''} ${column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : 'text-left'
              }`}
          >
            <div
              className={`
                flex items-center space-x-2
                ${column.align === 'center' ? 'justify-center' : column.align === 'right' ? 'justify-end' : 'justify-start'}
                ${column.sortable ? 'cursor-pointer hover:text-primary' : ''}
              `}
              onClick={() => column.sortable && column.sortField && onSort(column.sortField)}
            >
              <span>{column.label || (column.labelKey ? t(column.labelKey) : '')}</span>
              {column.sortable && column.sortField && getSortIcon(column.sortField)}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
};

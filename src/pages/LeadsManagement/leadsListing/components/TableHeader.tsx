import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { SortField, SortDirection, SortConfig } from '@/types/lead-types';
import { useTranslation } from 'react-i18next';

interface TableHeaderProps {
  sortConfig: SortConfig | null;
  onSort: (field: SortField) => void;
}

const columns: { key: string; labelKey: string; sortable: boolean; sortField?: SortField; width?: string }[] = [
  { key: 'name', labelKey: 'common.name', sortable: true, sortField: 'name', width: 'min-w-[150px]' },
  { key: 'email', labelKey: 'common.email', sortable: false, width: 'min-w-[150px]' },
  { key: 'phone', labelKey: 'common.phone', sortable: false, width: 'min-w-[150px]' },
  { key: 'createdAt', labelKey: 'common.createdDate', sortable: true, sortField: 'createdAt', width: 'min-w-[150px]' },
  { key: 'user', labelKey: 'common.assignee', sortable: false, width: 'min-w-[150px]' },
  { key: 'status', labelKey: 'common.status', sortable: false, width: 'min-w-[150px]' },
  // { key: 'FollowupLevel', labelKey: 'Follow up Level', sortable: false, width: 'min-w-[100px]' },
  { key: 'actions', labelKey: 'common.actions', sortable: false, width: 'w-[100px]' },
];

export const TableHeader: React.FC<TableHeaderProps> = ({ sortConfig, onSort }) => {
  const { t } = useTranslation('modules');
  const getSortIcon = (field: SortField) => {
    // If not the active sort column, show neutral icon
    if (!sortConfig || sortConfig.field !== field) {
      return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
    }

    // Active column → show up/down arrow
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
            className={`p-3 text-left text-sm font-medium text-muted-foreground ${column.width}`}
          >
            <div
              className={`
                flex items-center space-x-2
                ${column.sortable ? 'cursor-pointer hover:text-primary' : ''}
              `}
              onClick={() => column.sortable && column.sortField && onSort(column.sortField)}
            >
              <span>{t(column.labelKey)}</span>
              {column.sortable && column.sortField && getSortIcon(column.sortField)}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
};
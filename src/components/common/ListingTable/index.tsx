import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { ListingTableHeader } from './ListingTableHeader';
import type { SortConfig, ColumnDefinition } from './types';
import { TableRowSkeleton } from '@/components/common/TableRowSkeleton';

export * from './types';

export interface ListingTableProps<T> {
  data: T[];
  columns: ColumnDefinition<T>[];
  loading: boolean;
  sortConfig: SortConfig<T> | null;
  onSort: (field: keyof T) => void;
  renderRow: (item: T, index: number) => React.ReactNode;
  emptyStateMessage: string;
  emptyStateDescription: string;
}

export const ListingTable = <T extends { id: number | string }>({
  data,
  columns,
  loading,
  sortConfig,
  onSort,
  renderRow,
  emptyStateMessage,
  emptyStateDescription,
}: ListingTableProps<T>) => {

  const renderEmptyState = () => (
    <tr>
      <td colSpan={columns.length} className="p-8 text-center">
        <div className="text-muted-foreground text-lg mb-2">{emptyStateMessage}</div>
        <div className="text-sm text-muted-foreground">{emptyStateDescription}</div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <ListingTableHeader
                columns={columns}
                sortConfig={sortConfig}
                onSort={onSort}
              />
              <tbody>
                {loading ? (
                  <TableRowSkeleton columns={columns.length} isActionColumn={columns.some(c => c.key === 'actions')} />
                ) : data.length === 0 ? (
                  renderEmptyState()
                ) : (
                  data.map((item, index) => renderRow(item, index))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

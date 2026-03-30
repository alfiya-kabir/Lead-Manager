import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';

export interface ViewTableColumn<T> {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (item: T) => React.ReactNode;
}

interface ViewTableProps<T> {
  data: T[];
  columns: ViewTableColumn<T>[];
  renderRow?: (item: T, index: number) => React.ReactNode;
  // emptyStateMessage?: string;
  emptyStateDescription?: string;
}

export const ViewTable = <T,>({
  data,
  columns,
  renderRow,
  // emptyStateMessage = 'No data available',
  emptyStateDescription,
}: ViewTableProps<T>) => {
  const defaultRenderRow = (item: T, index: number) => (
    <tr
      key={index}
      className="border-b border-blue-100 dark:border-blue-900/50"
    >
      {columns.map((column) => (
        <td
          key={column.key}
          className={`px-4 py-3 text-sm ${
            column.align === 'center'
              ? 'text-center'
              : column.align === 'right'
              ? 'text-right'
              : 'text-left'
          }`}
        >
          {
            (() => {
              const rendered = column.render ? column.render(item) : (item as any)[column.key];

              // Treat null/undefined as empty
              if (rendered === null || rendered === undefined) return '-';

              // If renderer returned a string, show hyphen for empty/whitespace
              if (typeof rendered === 'string') {
                return rendered.trim() === '' ? '-' : rendered;
              }

              // If renderer returned an array, show hyphen for empty array
              if (Array.isArray(rendered)) {
                return rendered.length === 0 ? '-' : rendered.join(', ');
              }

              // For other values (numbers, React nodes, elements), render as-is
              return rendered as any;
            })()
          }
        </td>
      ))}
    </tr>
  );

  const renderEmptyState = () => (
    <tr>
      <td colSpan={columns.length} className="p-8 text-center">
        {/* <div className="text-muted-foreground text-lg mb-2">
          {emptyStateMessage}
        </div> */}
        {emptyStateDescription && (
          <div className="text-sm text-muted-foreground">
            {emptyStateDescription}
          </div>
        )}
      </td>
    </tr>
  );

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border border-gray-200 bg-blue-50 dark:border-gray-800 dark:bg-gray-800/40">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`p-3 text-sm font-medium text-foreground ${
                      column.width || ''
                    } ${
                      column.align === 'center'
                        ? 'text-center'
                        : column.align === 'right'
                        ? 'text-right'
                        : 'text-left'
                    }`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0
                ? renderEmptyState()
                : data.map((item, index) =>
                    renderRow ? renderRow(item, index) : defaultRenderRow(item, index)
                  )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

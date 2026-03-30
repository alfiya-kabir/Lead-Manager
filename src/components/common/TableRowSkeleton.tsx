import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { TableCell, TableRow } from '@/components/ui/table';

interface TableRowSkeletonProps {
  columns: number;
  rows?: number;
  isActionColumn?: boolean;
}

export const TableRowSkeleton: React.FC<TableRowSkeletonProps> = ({
  columns,
  rows = 5,
  isActionColumn = false,
}) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index} className="border-gray-100 dark:border-gray-800">
          {Array.from({ length: columns }).map((_, cellIndex) => {
            if (isActionColumn && cellIndex === columns - 1) {
              return (
                <TableCell key={cellIndex} className="p-3 text-center">
                  <Skeleton className="h-6 w-6 mx-auto" />
                </TableCell>
              );
            }
            return (
              <TableCell key={cellIndex} className="p-3">
                <Skeleton className="h-4 w-full" />
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
};

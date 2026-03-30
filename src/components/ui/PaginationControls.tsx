import React from 'react';
import { Button } from '@/components/ui/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
  totalElements: number;
  pageSize: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  hasNext,
  hasPrevious,
  onPageChange,
  totalElements,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 15, 20, 30, 50],
}) => {
  return (
    <>
      <div className="flex items-center justify-between gap-1 mt-2">
        {/* Pagination Info & Page Size Selector */}
        <div className="flex items-center gap-6">
          {totalElements > 0 && (
            <div className="flex text-sm text-muted-foreground whitespace-nowrap">
              {currentPage * pageSize + 1}-{Math.min((currentPage + 1) * pageSize, totalElements)} of {totalElements} items
            </div>
          )}

          {onPageSizeChange && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">Rows per page:</span>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => onPageSizeChange(Number(value))}
              >
                <SelectTrigger className="h-8 w-16 border-gray-200 bg-white dark:bg-gray-800 focus:ring-primary-500/20 data-[state=open]:border-primary-500">
                  <SelectValue placeholder={String(pageSize)} />
                </SelectTrigger>
                <SelectContent align="start" className="min-w-[4rem]">
                  {!pageSizeOptions.includes(pageSize) && (
                    <SelectItem key={pageSize} value={String(pageSize)}>{pageSize}</SelectItem>
                  )}
                  {pageSizeOptions.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-1">
            {/* Previous Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              disabled={!hasPrevious}
              className="w-8 h-8 p-0 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            {/* Page Numbers */}

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i;
              } else if (currentPage < 2) {
                pageNum = i;
              } else if (currentPage > totalPages - 3) {
                pageNum = totalPages - 5 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <Button
                  key={pageNum}
                  variant="ghost"
                  size="sm"
                  onClick={() => onPageChange(pageNum)}
                  className={`w-8 h-8 p-0 rounded-full ${currentPage === pageNum
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700"
                    : "hover:bg-gray-100 text-gray-700"
                    }`}
                >
                  {pageNum + 1}
                </Button>
              );
            })}


            {/* Next Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
              disabled={!hasNext}
              className="w-8 h-8 p-0 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

      </div>
    </>
  );
};
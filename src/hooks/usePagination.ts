
import { useState, useCallback } from 'react';
import { number } from 'zod';

interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalHierarchicalCategories?: number;
  activeCategory?:number;
  totalInActiveCategory?:number;
}

interface PaginationActions {
  goToPage: (page: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  setPaginationData: (data: Partial<PaginationState>) => void;
  setCurrentPage: (page: number) => void;
}

const usePagination = (initialPageSize = 9): [PaginationState, PaginationActions] => {
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: 0,
    pageSize: initialPageSize,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
    totalHierarchicalCategories: 0,
  });

  const goToPage = useCallback((page: number) => {
    if (page >= 0 && page < pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: page }));
    }
  }, [pagination.totalPages]);

  const nextPage = useCallback(() => {
    if (pagination.hasNext) {
      setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }));
    }
  }, [pagination.hasNext]);

  const previousPage = useCallback(() => {
    if (pagination.hasPrevious) {
      setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }));
    }
  }, [pagination.hasPrevious]);

  const setPaginationData = useCallback((data: Partial<PaginationState>) => {
    setPagination(prev => ({ ...prev, ...data }));
  }, []);

  const setCurrentPage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  }, []);

  return [
    pagination,
    {
      goToPage,
      nextPage,
      previousPage,
      setPaginationData,
      setCurrentPage,
    },
  ];
};

export default usePagination;

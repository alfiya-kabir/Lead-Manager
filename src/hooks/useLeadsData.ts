import { useState, useEffect, useCallback, useRef } from 'react';
import LeadsService from '@/services/leads-service';
import type {
  Lead,
  LeadFilters,
  LeadStats,
  LeadHeader,
  UseLeadsDataReturn,
  SortField,
  SortDirection
} from '@/types/lead-types';
import type { ApiError } from '@/lib/api-client';
import { handleApiError } from '@/lib/api-client';

export const useLeadsData = (initialFilters: Partial<LeadFilters> = {}): UseLeadsDataReturn => {

  // State management
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [headers, setHeaders] = useState<LeadHeader[]>([]);
  const [tabCount, setTabCount] = useState<{
    activeLeads: number | 'N/A';
    closedLeads: number | 'N/A';
    actionRequiredLeads: number | 'N/A';
    allLeads: number | 'N/A';
  } | null>(null);

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

  const [filters, setFiltersState] = useState<Partial<LeadFilters>>({
    page: 0,
    sort: 'createdAt',
    order: 'desc',
    ...initialFilters
  });

  const hasLoadedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchLeads = useCallback(async (currentFilters: Partial<LeadFilters>) => {
    // //Added abort controller** - cancels previous requests if a new one starts (prevents race conditions)
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      const response = await LeadsService.getLeads(currentFilters);

      if (response.success && response.data) {
        setLeads(response.data.content);
        setStats(response.data.cardData);
        setHeaders(response.data.headers || []);
        setTabCount(response.data.tabCount || null);

        setPagination({
          currentPage: response.data.page,
          pageSize: response.data.size,
          totalElements: response.data.totalElements,
          totalPages: response.data.totalPages,
          hasNext: response.data.hasNext,
          hasPrevious: response.data.hasPrevious,
        });

        if (!hasLoadedRef.current) {
          hasLoadedRef.current = true;
          setIsInitialLoad(false);
        }
      } else {
        throw new Error(response.message || 'Failed to fetch leads');
      }
    } catch (err: any) {
      // Ignore abort errors
      if (err.name === 'AbortError') {
        return;
      }

      if (err && typeof err === 'object' && 'errorCode' in err) {
        setError(err as ApiError); // Store the full ApiError object
      } else {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load leads';
        setError({ message: errorMessage } as ApiError); // Store as ApiError with just a message
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch leads immediately when filters change (no debounce here)
  useEffect(() => {
    fetchLeads(filters);

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [filters, fetchLeads]);

  const setFilters = useCallback((newFilters: Partial<LeadFilters>) => {
    setFiltersState(prev => {
      // Create the updated filters object
      const updated = {
        ...prev,
        ...newFilters,
      };

      // Check if anything actually changed (deep comparison)
      const hasChanges = Object.keys(newFilters).some(key => {
        const newValue = newFilters[key as keyof LeadFilters];
        const oldValue = prev[key as keyof LeadFilters];

        // Handle undefined values explicitly
        if (newValue === undefined && oldValue === undefined) return false;
        if (newValue === undefined || oldValue === undefined) return true;

        return newValue !== oldValue;
      });

      if (!hasChanges) {
        return prev; // No change, don't update state
      }

      // Reset to page 0 when non-pagination filters change
      const shouldResetPage = Object.keys(newFilters).some(
        key => key !== 'page' && key !== 'sort' && key !== 'order'
      );

      if (shouldResetPage && newFilters.page === undefined) {
        updated.page = 0;
      }

      return updated;
    });
  }, []);

  const setSorting = useCallback((field: SortField, direction: SortDirection) => {
    setFiltersState(prev => ({
      ...prev,
      sort: field,
      order: direction,
      page: 0
    }));
  }, []);

  const refetch = useCallback(() => {
    fetchLeads(filters);
  }, [filters, fetchLeads]);

  return {
    leads,
    loading,
    isInitialLoad,
    error,
    stats,
    headers,
    tabCount,
    pagination,
    refetch,
    setFilters,
    setSorting,
  };
};
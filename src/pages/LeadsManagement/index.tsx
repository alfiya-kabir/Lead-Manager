import {
  handleDownloadTemplate as downloadTemplateUtil,
  useTemplateDownloadState,
  useDataDownloadState,
  handleDownload,
} from '@/utils/file-utils';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Plus, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { UserSearchableSelect } from '@/components/common/UserSearchableSelect';
import { NoDataComponent } from '@/components/ui/NoDataComponent';
import { WidgetCard } from '@/components/common/WidgetCard';
import { useToast } from '@/contexts/ToastContext';
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader';
import { ErrorCard } from '@/components/common/ErrorCard';
import { LeadFormContainer } from './leadCreation/LeadFormContainer';
import type {
  SortField,
  SortDirection,
  Lead,
  LeadHeader,
  SortConfig,
  LeadHistoryEntry,
  bulkUploadStep,
} from '@/types/lead-types';
import { useLeadsData } from '@/hooks/useLeadsData';
import { ListingTable } from '@/components/common/ListingTable';
import type { ColumnDefinition } from '@/components/common/ListingTable';
import { LeadTableRow } from './leadsListing/components/LeadTableRow';
import LeadsService from '@/services/leads-service';
import { NoDataAvailable } from '@/components/common/NoDataAvailable';
import { TableSkeleton } from '@/components/common/TableSkeleton';
import { useAuthStore, useLeadStore } from '@/store';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { LeadHistoryDrawer } from './leadsListing/components/LeadHistoryDrawer';
import { LeadUpdateDrawer } from './leadsListing/components/LeadUpdateDrawer';
import { AdditionalFilters } from './leadsListing/components/AdditionalFilters';
import { FileUploadField } from '@/components/ui/FileUploadField';
import { DownloadDropdown } from '@/components/common/DownloadDropdown';
import { handleApiError } from '@/lib/api-client';
import type { ApiError } from '@/lib/api-client';
import { NoPreferenceSetError } from './leadCreation/NoPreferenceSetError';
import type { ValidationResponse } from '@/types/contact-types';
import { PaginationControls } from '@/components/ui/PaginationControls';
import { PageHeader } from '@/components/common/PageHeader';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { type DateRange } from 'react-day-picker';
import { DateRangeCalendarPicker } from '@/components/ui/DateRangeCalendarPicker';
import { format } from 'date-fns';
import { Tooltip } from '@/components';
// Static columns removed for dynamic headers

export const LeadsManagement = () => {
  const { t } = useTranslation('modules');
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreatingLead, setIsCreatingLead] = useState(false);
  const [isViewingLead, setIsViewingLead] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [viewLeadId, setViewLeadId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'createdAt',
    direction: 'desc',
  });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [leadToUpdate, setLeadToUpdate] = useState<{
    leadId: number;
    field: string;
    value: any;
  } | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Lead History Drawer state
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [selectedLeadForHistory, setSelectedLeadForHistory] =
    useState<Lead | null>(null);
  const [leadHistory, setLeadHistory] = useState<LeadHistoryEntry[]>([]);
  const { user } = useAuthStore();
  const { statuses, leadUsers } = useLeadStore();

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [assignedToFilter, setAssignedToFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [advancedFilters, setAdvancedFilters] = useState<{ field: string; value: string | boolean }[]>([]);

  // state for dropdown filter
  const [statusOptions, setStatusOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [sourceOptions, setSourceOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const [userOptions, setUserOptions] = useState<
    Array<{ value: number; label: string }>
  >([]); // ✅ number for user ID

  const { success, error: toastError } = useToast();

  const isDownloadingTemplate = useTemplateDownloadState(); // Using centralized loading state for template downloads
  const isDownloadingData = useDataDownloadState(); // Using centralized loading state for data downloads

  // Use our new hook for data management
  const {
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
  } = useLeadsData();

  // Handle toast errors for leads data
  useEffect(() => {
    if (error) {
      const isPreferenceError =
        error.errorCode === 'PREFERENCES_NOT_SET' ||
        (error.message === 'Failed to retrieve pipeline leads' && error.errorCode === null);

      if (!isPreferenceError) {
        toastError(handleApiError(error));
      }
    }
  }, [error, toastError]);

  const columns = useMemo(() => {
    // Sort headers by sortOrder as requested
    const sortedHeaders = [...headers].sort((a, b) => a.sortOrder - b.sortOrder);

    const baseColumns = sortedHeaders.map((header) => {
      return {
        key: header.fieldName as keyof Lead,
        labelKey: header.fieldName,
        label: header.fieldName,
        sortable: false,
        width: 'min-w-[150px]',
      };
    });

    return [
      ...baseColumns,
      {
        key: 'actions' as keyof Lead,
        labelKey: 'common.actions',
        sortable: false,
        width: 'w-[100px]',
      },
    ] as ColumnDefinition<Lead>[];
  }, [headers]);
  // Local state to manage lead updates cancelling (userassigned/status)
  const [localLeads, setLocalLeads] = useState<Lead[]>([]); // Local copy of leads for cancelling editing
  // New states for bulk upload handling
  const [bulkUploadBatchNumber, setBulkUploadBatchNumber] = useState<
    string | null
  >(null);
  const [isPollingUpload, setIsPollingUpload] = useState(false);
  const [bulkUploadFileType, setBulkUploadFileType] = useState<
    'EXCEL' | 'CSV' | null
  >(null);
  const [uploadValidationResponse, setUploadValidationResponse] =
    useState<ValidationResponse | null>(null);
  const [bulkUploadStep, setBulkUploadStep] =
    useState<bulkUploadStep>('initial');
  const [pollingError, setPollingError] = useState<string | null>(null);

  const isFormOpen = isCreatingLead || isViewingLead;

  const removeLeadCreationFormParam = () => {
    // Remove the createLead parameter from the URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createLead');
    setSearchParams(newSearchParams, { replace: true });
  };

  useEffect(() => {
    // Check URL parameters on mount and when location changes
    if (searchParams.get('createLead') === 'true') {
      setIsCreatingLead(true);
    }
    setLocalLeads(leads);
  }, [location, searchParams, leads]);

  const handleLeadCreated = () => {
    removeLeadCreationFormParam(); // Remove the createLead parameter from URL
    setIsCreatingLead(false);
    refetch(); // Refresh the list
    success(t('leads.createSuccess'));
  };

  const handleCancelCreate = () => {
    setIsCreatingLead(false);
    removeLeadCreationFormParam();
  };

  const handleCancelView = () => {
    setIsViewingLead(false);
    setViewLeadId(null);
    refetch(); // Refresh list to ensure any highlight changes are reflected
  };

  const handleAdvancedFiltersChange = (filters: { field: string; value: string | boolean }[]) => {
    setAdvancedFilters(filters);
  };

  const initialFilterLoadRef = useRef(false);
  const searchInitializedRef = useRef(false);
  const dropdownInitializedRef = useRef(false);

  // Helper function to determine segregation status based on active tab for payload
  const getSegregationStatus = (): string | undefined => {
    if (activeTab === 'active') {
      return 'ACTIVE';
    } else if (activeTab === 'closed') {
      return 'CLOSED';
    } else if (activeTab === 'action_required') {
      return 'ACTION_REQUIRED';
    }
    return undefined;
  };

  // 1. Load filter options FIRST without triggering refetch
  useEffect(() => {
    const loadFilterOptions = async () => {
      if (initialFilterLoadRef.current) return;
      initialFilterLoadRef.current = true;

      try {
        // Access store functions directly to avoid dependency issues
        const {
          fetchStatuses: fetchStatusesFn,
          fetchSourceTypes: fetchSourceTypesFn,
          fetchLeadUsers: fetchLeadUsersFn,
        } = useLeadStore.getState();

        // Wait for all APIs to complete
        await Promise.all([
          fetchStatusesFn(),
          fetchLeadUsersFn(true),
        ]);
      } catch (err) { }
    };

    loadFilterOptions();
  }, []);

  // 2. SEPARATE EFFECT: Set options when store data changes
  useEffect(() => {
    if (statuses && statuses.length > 0) {
      setStatusOptions(
        statuses.map((status) => ({
          value: status.key,
          label: status.displayName,
        }))
      );
    }
  }, [statuses]);

  useEffect(() => {
    const fetchNewSourceTypes = async () => {
      if (user?.tenantId) {
        try {
          const sources = await LeadsService.getSubscriberSourceTypes(user.tenantId);
          if (sources && Array.isArray(sources)) {
            setSourceOptions(
              sources.map((s) => ({ value: s.code, label: s.displayName }))
            );
          }
        } catch (err) {
          console.error('Failed to fetch source types:', err);
        }
      }
    };
    fetchNewSourceTypes();
  }, [user?.tenantId]);

  useEffect(() => {
    if (leadUsers && leadUsers.length > 0) {
      setUserOptions(
        leadUsers.map((u) => ({ value: u.id, label: u.username }))
      );
    }
  }, [leadUsers]);

  // 3. SEARCH ONLY - with 500ms debounce
  useEffect(() => {
    if (!searchInitializedRef.current) {
      searchInitializedRef.current = true;
      return;
    }

    const timer = setTimeout(() => {
      setFilters({
        search: search.trim() === '' ? undefined : search.trim(),
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [search, setFilters]);

  // 4. DROPDOWN FILTERS (status, source, assignedTo) - NO debounce, immediate
  useEffect(() => {
    if (!dropdownInitializedRef.current) {
      dropdownInitializedRef.current = true;
      return;
    }

    const status = statusFilter === 'all' ? undefined : statusFilter;
    // let segregationStatus = undefined;

    // if (activeTab === 'active') {
    //   segregationStatus = 'ACTIVE';
    // } else if (activeTab === 'closed') {
    //   segregationStatus = 'CLOSED';
    // } else if (activeTab === 'action_required') {
    //   segregationStatus = 'ACTION_REQUIRED';
    // }

    setFilters({
      leadStatus: status,
      leadSegregationStatus: getSegregationStatus(),
      source: sourceFilter === 'all' ? undefined : sourceFilter,
      assignedTo:
        assignedToFilter === 'all' ? undefined : assignedToFilter.toString(),
      fromDate: dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
      toDate: dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
      advanceFilter: advancedFilters.length > 0 ? advancedFilters : undefined,
    });
  }, [statusFilter, sourceFilter, assignedToFilter, dateRange, activeTab, setFilters, advancedFilters]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);

    // Trigger status fetching based on category
    let category = undefined;
    if (value === 'active') {
      category = 'ACTIVE';
    } else if (value === 'closed') {
      category = 'CLOSED';
    } else if (value === 'action_required') {
      category = 'ACTION_REQUIRED';
    }

    const { fetchStatuses } = useLeadStore.getState();

    // After fetching new statuses, check if current statusFilter exists in new options
    fetchStatuses(category).then(() => {
      // Get updated statuses from store
      const updatedStatuses = useLeadStore.getState().statuses;
      const statusExists = updatedStatuses.some(
        (status) => status.key === statusFilter
      );

      // Only reset to 'all' if current status doesn't exist in new options
      if (!statusExists && statusFilter !== 'all') {
        setStatusFilter('all');
      }
    });
  };

  // Table event handlers
  const handleSort = (field: keyof Lead) => {
    const isCurrentField = sortConfig.field === field;
    let newDirection: SortDirection;

    if (isCurrentField) {
      newDirection = sortConfig.direction === 'desc' ? 'asc' : 'desc';
    } else {
      newDirection = 'desc';
    }

    const newSortConfig = {
      field: field as SortField,
      direction: newDirection,
    };
    setSortConfig(newSortConfig);
    setSorting(field as SortField, newDirection);
  };

  const handleEdit = (leadId: number, field: string, value: any) => {
    setLocalLeads((prevLeads) =>
      prevLeads?.map((lead) =>
        lead.id === leadId ? { ...lead, [field]: value } : lead
      )
    );
    setLeadToUpdate({ leadId, field, value });
    setIsConfirmModalOpen(true);
  };

  const handleCancelUpdate = () => {
    setIsConfirmModalOpen(false);
    setLeadToUpdate(null);
    setLocalLeads(leads); // Revert local state
  };

  const handleConfirmUpdate = async () => {
    if (!leadToUpdate || isUpdating) return;

    const { leadId, field, value } = leadToUpdate;

    setIsUpdating(true);
    try {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) {
        return;
      }

      let payload: { status?: string; assignedTo?: number } = {};

      if (field === 'assignedTo') {
        payload = {
          assignedTo: value,
          status: lead.status, // Include current status
        };
      } else if (field === 'status') {
        payload = { status: value };
      }

      const response = await LeadsService.assignLead(leadId, payload);

      if (response.success) {
        refetch();
        success(t('leads.updateSuccess'));
      } else {
        setLocalLeads(leads); // Revert local state
        toastError(response.message || t('leads.updateError'));
      }
    } catch (error) {
      setLocalLeads(leads); // Revert on error
      toastError(error instanceof Error ? error.message : t('leads.updateError'));
    } finally {
      setIsUpdating(false);
      setIsConfirmModalOpen(false);
      setLeadToUpdate(null);
    }
  };
  const handleBulkUploadSuccess = () => {
    setIsBulkUploading(false);
    setBulkUploadBatchNumber(null);
    setIsPollingUpload(false);
    setBulkUploadFileType(null);
    setUploadValidationResponse(null);
    // Clear localStorage when upload is confirmed/saved
    localStorage.removeItem('leadsBulkUploadBatchNumber');
    localStorage.removeItem('leadsBulkUploadFileType');
    localStorage.removeItem('leadsBulkUploadStep');
    refetch();
  };
  const handleCancelUpload = () => {
    setIsBulkUploading(false);
    setBulkUploadBatchNumber(null);
    setIsPollingUpload(false);
    setBulkUploadFileType(null);
    setUploadValidationResponse(null);
    setPollingError(null);
    setBulkUploadStep('initial');

    // Clear ALL localStorage items
    localStorage.removeItem('leadsBulkUploadBatchNumber');
    localStorage.removeItem('leadsBulkUploadFileType');
    localStorage.removeItem('leadsBulkUploadStep');
  };
  const handleView = async (lead: Lead) => {
    try {
      // Check if lead is highlighted (the list API returns highlighted: true/false)
      // const isHighlighted = lead.highlighted === true || lead.highlighted === 'true';

      // if (isHighlighted) {
      //   // Call highlight API only if the lead is currently highlighted
      //   LeadsService.highlightLead(lead.id).catch(err => {
      //     console.error('Failed to unhighlight lead:', err);
      //   });
      // }

      // Open view mode with lead ID
      setViewLeadId(lead.id);
      setIsViewingLead(true);
    } catch (error) {
      toastError('Failed to view lead details');
    }
  };

  const handleDelete = (leadId: number) => {
    setLeadToDelete(leadId);
    setIsDeleteModalOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setLeadToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete || isDeleting) return;

    setIsDeleting(true);
    try {
      await LeadsService.deleteLead(leadToDelete);
      setIsDeleteModalOpen(false);
      setLeadToDelete(null);
      refetch();
      success(t('common.success'), t('leads.deleteSuccessMessage'));
    } catch (error) {
      toastError(
        error instanceof Error ? error.message : t('leads.deleteErrorMessage')
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleHistory = async (lead: Lead) => {
    setSelectedLeadForHistory(lead);
    setIsHistoryDrawerOpen(true);
    try {
      const response = await LeadsService.getLeadHistory(lead.id);
      setLeadHistory(response.data);
    } catch (error) {
      toastError('Failed to fetch lead history');
    }
  };
  const handleDownloadTemplate = (fileType: 'EXCEL' | 'CSV') => {
    if (!user?.tenantId) {
      toastError('Tenant ID not found. Cannot download template.');
      return;
    }
    downloadTemplateUtil(
      LeadsService.downloadTemplate,
      [user.tenantId, fileType],
      success,
      toastError
    );
  };

  const handleDownloadLeads = async (fileType: 'EXCEL' | 'CSV') => {
    // Map fileType to lowercase for API
    const apiFileType = fileType.toLowerCase() as 'csv' | 'excel';

    // Get current filters to pass to download API
    await handleDownload(
      LeadsService.downloadLeads,
      [
        {
          sort: sortConfig.field,
          order: sortConfig.direction,
          search: search.trim() === '' ? undefined : search.trim(),
          leadStatus: statusFilter === 'all' ? undefined : statusFilter,
          source: sourceFilter === 'all' ? undefined : sourceFilter,
          assignedTo: assignedToFilter === 'all' ? undefined : assignedToFilter.toString(),
          fileType: apiFileType,
          fromDate: dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
          toDate: dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
          leadSegregationStatus: getSegregationStatus(),
          advanceFilter: advancedFilters.length > 0 ? advancedFilters : undefined,
        }
      ],
      success,
      toastError,
      'Leads downloaded successfully.',
      'Failed to download leads.',
      true // useDataDownloadState flag
    );
  };

  const handleBatchNumberReceived = useCallback(
    (batchNumber: string, fileType: 'EXCEL' | 'CSV') => {
      setBulkUploadBatchNumber(batchNumber);
      setBulkUploadFileType(fileType);
      setIsPollingUpload(true);
      setPollingError(null); // Clear any previous errors
      setBulkUploadStep('polling'); // Set step to polling

      // Store all relevant data in localStorage
      localStorage.setItem('leadsBulkUploadBatchNumber', batchNumber);
      localStorage.setItem('leadsBulkUploadFileType', fileType);
      localStorage.setItem('leadsBulkUploadStep', 'polling');
    },
    []
  );

  const handleValidationComplete = useCallback((report: ValidationResponse) => {
    setUploadValidationResponse(report);
    setIsPollingUpload(false);
    setBulkUploadStep('validationResult');
  }, []);

  // Check for existing upload in localStorage on component mount to resume polling
  useEffect(() => {
    const storedBatchNumber = localStorage.getItem(
      'leadsBulkUploadBatchNumber'
    );
    const storedFileType = localStorage.getItem('leadsBulkUploadFileType');
    const storedStep = localStorage.getItem('leadsBulkUploadStep');

    if (storedBatchNumber && storedFileType && storedStep && !isInitialLoad) {
      // Resume the upload process
      setBulkUploadBatchNumber(storedBatchNumber);
      setBulkUploadFileType(storedFileType as 'EXCEL' | 'CSV');
      setBulkUploadStep(storedStep as bulkUploadStep);
      setIsBulkUploading(true); // Ensure bulk upload view is shown

      if (storedStep === 'polling') {
        setIsPollingUpload(true);
      } else if (storedStep === 'validationResult') {
        const fetchReport = async () => {
          try {
            const reportResponse = await LeadsService.getBulkUploadReport(
              storedBatchNumber,
              0,
              10
            );
            setUploadValidationResponse(reportResponse);
          } catch (error) {
            handleCancelUpload();
          }
        };
        fetchReport();
      }
    }
  }, [isInitialLoad]);

  // Polling for upload status
  useEffect(() => {
    let pollingInterval: NodeJS.Timeout | null = null;
    let isMounted = true;
    let isCheckingStatus = false;

    const checkStatus = async () => {
      if (isCheckingStatus || !isMounted) return;

      isCheckingStatus = true;

      try {
        if (!bulkUploadBatchNumber) return;
        const statusResponse = await LeadsService.getBulkUploadStatus(
          bulkUploadBatchNumber
        );

        if (!isMounted) return;

        if (statusResponse.isValidationCompleted || statusResponse?.isCancel) {
          if (pollingInterval) {
            clearInterval(pollingInterval);
            pollingInterval = null;
          }

          const reportResponse = await LeadsService.getBulkUploadReport(
            bulkUploadBatchNumber,
            0,
            10
          );

          if (isMounted) {
            handleValidationComplete(reportResponse);
            localStorage.setItem('leadsBulkUploadStep', 'validationResult');
          }
        }
      } catch (error: any) {
        if (isMounted) {
          const errorMessage =
            handleApiError(error) || 'Failed to check upload status';
          setPollingError(errorMessage);
          toastError(errorMessage);

          if (pollingInterval) {
            clearInterval(pollingInterval);
            pollingInterval = null;
          }
          setIsPollingUpload(false);

          localStorage.removeItem('leadsBulkUploadBatchNumber');
          localStorage.removeItem('leadsBulkUploadFileType');
          localStorage.removeItem('leadsBulkUploadStep');
        }
      } finally {
        isCheckingStatus = false;
      }
    };

    if (isPollingUpload && bulkUploadBatchNumber) {
      pollingInterval = setInterval(checkStatus, 5000);
      checkStatus();
    }

    return () => {
      isMounted = false;
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [
    isPollingUpload,
    bulkUploadBatchNumber,
    handleValidationComplete,
    toastError,
  ]);
  // Stats data for cards - now handled dynamically

  const renderContent = () => {
    if (loading && isInitialLoad) {
      return <MenuContentSkeletonLoader />;
    }

    if (error) {
      const apiError = error as ApiError;
      if (
        apiError.errorCode === 'PREFERENCES_NOT_SET' ||
        (apiError.message === 'Failed to retrieve pipeline leads' && apiError.errorCode === null)
      ) {
        return <NoPreferenceSetError />;
      }
      return (
        <ErrorCard
          title={t('leads.error')}
          message={apiError.message || t('leads.unexpectedError')}
          buttonText={t('common.tryAgain')}
          onAction={refetch}
          Icon={Users}
        />
      );
    }

    if (isBulkUploading) {
      return (
        <FileUploadField
          title={t('common.bulkUpload')}
          description={t('common.bulkUploadDescription')}
          onUploadSuccess={handleBulkUploadSuccess}
          onCancel={handleCancelUpload}
          startUploadService={(file) =>
            LeadsService.startBulkUpload(file, user!.tenantId!)
          }
          getUploadStatusService={LeadsService.getBulkUploadStatus}
          getUploadReportService={LeadsService.getBulkUploadReport}
          confirmUploadService={(batchNumber) =>
            LeadsService.confirmBulkUpload(batchNumber)
          }
          cancelUploadService={LeadsService.cancelBulkUpload}
          downloadTemplateService={handleDownloadTemplate}
          isPolling={isPollingUpload}
          batchNumber={bulkUploadBatchNumber}
          onBatchNumberReceived={handleBatchNumberReceived}
          onValidationComplete={handleValidationComplete}
          fileType={bulkUploadFileType}
          validationResponse={uploadValidationResponse}
          currentStep={bulkUploadStep}
          setParentStep={setBulkUploadStep}
          externalError={pollingError}
          getRecordViewService={LeadsService.getBulkUploadView}
          tenantId={user!.tenantId!}
        />
      );
    }

    if (isCreatingLead) {
      return (
        <LeadFormContainer
          onLeadCreated={handleLeadCreated}
          onCancel={handleCancelCreate}
        />
      );
    }

    if (isViewingLead && viewLeadId) {
      return (
        <LeadFormContainer
          leadId={viewLeadId}
          mode="view"
          onCancel={handleCancelView}
        />
      );
    }

    if (stats && Array.isArray(stats) && stats.length === 0 && !loading) {
      return (
        <NoDataComponent
          icon={<Users size={52} />}
          title={t('leads.noLeads')}
          description={t('leads.noLeadsDescription')}
          buttonText={t('leads.createFirstLead')}
          buttonIcon={<Plus className="mr-2 h-4 w-4" />}
          onAction={() => setIsCreatingLead(true)}
        />
      );
    }

    return (
      <>
        <div className="space-y-6">
          {/* Stats Section */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-4 w-full">
            {stats && Array.isArray(stats) && [...stats]
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((widget, idx) => (
                <WidgetCard key={widget.id || idx} widget={widget} variant="large" t={t} />
              ))}
          </div>
          <Card className='p-4'>
            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              className="space-y-6"
              variant='underline'
            >
              <div className="space-y-4">
                {/* Filters row */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3 items-end">

                  {/* Search */}
                  <div className="col-span-1 md:col-span-1 xl:col-span-2 relative">
                    <Search className="absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={t('leads.searchPlaceholder')}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-8"
                    />
                  </div>

                  {/* Date Range */}
                  <div className="col-span-1 md:col-span-1 xl:col-span-3">
                    <DateRangeCalendarPicker
                      value={dateRange}
                      onChange={setDateRange}
                      placeholder={t('common.selectDateRange', 'Select Date Range')}
                      className="w-full"
                    />
                  </div>

                  {/* Remaining items in a flexible container */}
                  <div className="col-span-1 md:col-span-2 xl:col-span-7 flex flex-wrap sm:flex-nowrap gap-3 items-center">
                    {/* Status */}
                    <div className="flex-1">
                      <SearchableSelect
                        options={[
                          { value: 'all', label: t('common.allStatuses') },
                          ...statusOptions,
                        ]}
                        value={statusFilter}
                        onChange={setStatusFilter}
                        placeholder={t('common.allStatuses')}
                        className="w-full"
                        showClear
                      />
                    </div>

                    {/* Source */}
                    <div className="flex-1">
                      <SearchableSelect
                        options={[
                          { value: 'all', label: t('common.allSources') },
                          ...sourceOptions,
                        ]}
                        value={sourceFilter}
                        onChange={setSourceFilter}
                        placeholder={t('common.allSources')}
                        className="w-full"
                        showClear
                      />
                    </div>

                    {/* Assigned */}
                    <div className="flex-1">
                      <UserSearchableSelect
                        value={assignedToFilter}
                        onChange={setAssignedToFilter}
                        placeholder={t('common.allUsers')}
                        className="w-full"
                        userOptions={userOptions.map((user) => ({
                          id: user.value,
                          username: user.label,
                        }))}
                        showClear
                      />
                    </div>
                    <Tooltip content='Additional filters'><AdditionalFilters onFilterChange={handleAdvancedFiltersChange} /></Tooltip>

                    <DownloadDropdown
                      handleDownloadTemplate={handleDownloadLeads}
                      isLoading={isDownloadingData}
                      toolTipText="Download leads"
                      disabled={!dateRange?.from}
                      disabledTooltip="Please choose a date range"
                      tooltipMinWidth="8rem"
                    />

                  </div>

                </div>
                {/* Tab Navigation row */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <TabsList className="grid w-full grid-cols-5 md:w-auto">
                    <TabsTrigger value="all" disabled={tabCount?.allLeads === 'N/A'}>
                      <span className="flex items-center gap-2">
                        {t('leads.allLeads')}
                        {tabCount && (
                          <Badge variant="secondary" size="sm">
                            {tabCount.allLeads}
                          </Badge>
                        )}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="active" disabled={tabCount?.activeLeads === 'N/A'}>
                      <span className="flex items-center gap-2">
                        {t('leads.active')}
                        {tabCount && (
                          <Badge variant="secondary" size="sm">
                            {tabCount.activeLeads}
                          </Badge>
                        )}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="closed" disabled={tabCount?.closedLeads === 'N/A'}>
                      <span className="flex items-center gap-2">
                        {t('leads.closed')}
                        {tabCount && (
                          <Badge variant="secondary" size="sm">
                            {tabCount.closedLeads}
                          </Badge>
                        )}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="action_required" disabled={tabCount?.actionRequiredLeads === 'N/A'}>
                      <span className="flex items-center gap-2">
                        {t('leads.followupRequired')}
                        {tabCount && (
                          <Badge variant="secondary" size="sm">
                            {tabCount.actionRequiredLeads}
                          </Badge>
                        )}
                      </span>
                    </TabsTrigger>
                  </TabsList>
                  {/* Last Block (Additional + Download) */}

                </div>

              </div>

              <TabsContent
                key={activeTab}
                value={activeTab}
                className="space-y-4 outline-none"
              >
                {loading && !isInitialLoad ? (
                  <TableSkeleton />
                ) : (stats && Array.isArray(stats) && stats.length > 0) && leads.length === 0 ? (
                  <NoDataAvailable />
                ) : (
                  <ListingTable
                    data={localLeads}
                    columns={columns}
                    loading={loading && !isInitialLoad}
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    renderRow={(lead: Lead) => (
                      <LeadTableRow
                        key={lead.id}
                        lead={lead}
                        headers={headers}
                        onView={handleView}
                        onDelete={handleDelete}
                        onHistory={handleHistory}
                      />
                    )}
                    emptyStateMessage={t('leads.noLeadsFound')}
                    emptyStateDescription="Try adjusting your search or filter to find what you're looking for."
                  />
                )}
              </TabsContent>

              <PaginationControls
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                hasNext={pagination.hasNext}
                hasPrevious={pagination.hasPrevious}
                onPageChange={(page) => setFilters({ page })}
                totalElements={pagination.totalElements}
                pageSize={pagination.pageSize}
                onPageSizeChange={(size) => setFilters({ size, page: 0 })}
              />
            </Tabs>
          </Card>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen to-muted/20">
      <div className="mx-auto max-w-100 space-y-6">
        <PageHeader title={t('leads.title')} subtitle={t('leads.subtitle')}>
          {isFormOpen ? (
            <Button
              variant="ghost"
              onClick={() => {
                setIsCreatingLead(false);
                setIsViewingLead(false);
                setIsBulkUploading(false);
                setViewLeadId(null);
                removeLeadCreationFormParam();
              }}
              className="group h-auto p-0 hover:bg-transparent"
            >
              <div className="flex items-center gap-1">
                <GradientArrowLeft className="h-6 w-6" />
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                  {t('label.back', 'Back')}
                </span>
              </div>
            </Button>
          ) : (
            !isBulkUploading &&
            !error &&
            !isInitialLoad && (
              <div className="flex items-center gap-2">
                <DownloadDropdown
                  handleDownloadTemplate={handleDownloadTemplate}
                  isLoading={isDownloadingTemplate}
                  toolTipText='Download sample template'
                  tooltipMinWidth={"10rem"}
                />
                <Button
                  variant="outline"
                  className="group"
                  onClick={() => setIsBulkUploading(true)}
                >
                  <div className="flex items-center gap-1">
                    <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                      {t('common.bulkUpload')}
                    </span>
                  </div>
                </Button>
                <Button
                  onClick={() => {
                    setIsCreatingLead(true);
                    navigate('?createLead=true', { replace: true });
                  }}
                  variant="default"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t('leads.createLead')}
                </Button>
              </div>
            )
          )}
        </PageHeader>

        {/* Content Area */}
        {renderContent()}

        {/* Confirmation Modal for Update */}
        <ConfirmModal
          isOpen={isConfirmModalOpen}
          onClose={handleCancelUpdate}
          onConfirm={handleConfirmUpdate}
          title={t('common.areYouSure')}
          message={t('common.leadUpdateMessageConfirm')}
          confirmText={t('common.confirm')}
          cancelText={t('common.cancel')}
          variant="warning"
          isLoading={isUpdating}
        />

        {/* Confirmation Modal for Delete */}
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title={t('common.areYouSure')}
          message={t('common.deleteConfirmationMessage')}
          confirmText={t('common.delete')}
          cancelText={t('common.cancel')}
          variant="danger"
          isLoading={isDeleting}
        />

        {/* Lead History Drawer */}
        <LeadHistoryDrawer
          isOpen={isHistoryDrawerOpen}
          onClose={() => setIsHistoryDrawerOpen(false)}
          lead={selectedLeadForHistory || undefined}
          historyData={leadHistory}
        />

        {/* Lead Update Drawer */}
        <LeadUpdateDrawer onSuccess={refetch} />
      </div>
    </div>
  );
};

export default LeadsManagement;

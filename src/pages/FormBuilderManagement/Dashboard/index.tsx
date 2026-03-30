/**
 * Form Builder Management Page - Dummy UI Version
 */

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Search,
  Plus,
  FileText,
  BarChart3,
  CheckCircle,
  Filter,
  Copy,
  SortDesc,
  SortAsc,
  LayoutGrid,
  Table as TableIcon,
  Loader2,
  Users
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { NoDataAvailable } from '@/components/ui/NoDataAvailable'
import { PageHeader } from '@/components/common/PageHeader'
import { PaginationControls } from '@/components/ui/PaginationControls'
import usePagination from '@/hooks/usePagination'
import { useUrlState } from '@/hooks/useUrlState'
import { FormBuilderCard } from './components/FormCard'
import { FormActionsMenu } from './components/FormActionsMenu'
import { SearchableSelect } from '@/components/ui/SearchableSelect'
import GradientArrowLeft from '@/components/ui/GradientArrowLeft'
import FormBuilder from '../FormBuilder'
import { BackArrowButton } from '@/components/common/BackArrowButton'
import DeploymentPage from '../Deployment'
import { ListingTable } from '@/components/common/ListingTable'
import type { ColumnDefinition, SortConfig } from '@/components/common/ListingTable/types'
import { TableRow, TableCell } from '@/components/ui/table'
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader'
import { ErrorCard } from '@/components/common/ErrorCard'
import { NoDataComponent } from '@/components/ui/NoDataComponent'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/contexts/ToastContext'
import { handleApiError } from '@/lib/api-client'
import type { FormListResponse, FormListItem, FormCardData } from '@/types/form-builder'
import FormBuilderService from '@/services/form-builder-service'
import { CardListSkeleton } from '@/components/common/CardListSkeleton'
import { getStatusColor } from '@/utils/badge-colors'


export const FormBuilderManagement = () => {
  const { t } = useTranslation('modules')

  const [forms, setForms] = useState<FormListItem[]>([])
  const [cardData, setCardData] = useState<FormCardData | null>(null)
  const [search, setSearch] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')

  // Loading and Error state
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [errors, setErrors] = useState<string | null>(null)

  // Delete State
  const [isDeletingForm, setIsDeletingForm] = useState(false)
  const [formToDelete, setFormToDelete] = useState<FormListItem | null>(null)
  
  const { success, error: showError } = useToast()

  const [tableSortConfig, setTableSortConfig] = useState<SortConfig<FormListItem> | null>({
    field: 'title',
    direction: 'desc'
  })

  const [totalFormsInSystem, setTotalFormsInSystem] = useState<number | null>(null)

  // Use pagination hook
  const [{ currentPage, pageSize, totalElements, totalPages, hasNext, hasPrevious }, { goToPage, setPaginationData }] = usePagination()

  // Status change api loading state
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  // Use URL state hook for actions
  const {
    isCreating: isCreatingForm,
    isEditing: isEditingForm,
    isViewing: isViewingForm,
    item: selectedForm, // Get the selected form from URL state
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(forms)

  const loadForms = async (isInitialLoad = false) => {
    try {
      setIsLoading(true)
      setErrors(null)

      const params = {
        page: isInitialLoad ? 0 : currentPage,
        size: pageSize,
        search: isInitialLoad ? undefined : (searchQuery || undefined),
        status: isInitialLoad ? undefined : (filterStatus !== 'all' ? filterStatus : undefined),
        sortDir: isInitialLoad ? 'desc' : (tableSortConfig?.direction || undefined)
      }

      const response: FormListResponse = await FormBuilderService.getFormList(params)
      setForms(response.content || [])
      setCardData(response.cardData || null)

      // Update global count on initial load or if cardData provides it
      if (isInitialLoad || response.cardData) {
        setTotalFormsInSystem(response.cardData?.totalCount ?? response.totalElements ?? 0)
      }

      setPaginationData({
        totalElements: response.totalElements ?? 0,
        totalPages: response.totalPages ?? 1,
        hasNext: response.hasNext ?? false,
        hasPrevious: response.hasPrevious ?? false,
      })
    } catch (err) {
      setErrors(t('formBuilder.failedToLoad', "Failed to load forms. Please try again."))
    } finally {
      setIsLoading(false)
      if (isInitialLoad) {
        setIsInitialLoad(false)
      }
    }
  }
  
  const handleBackAndRefresh = (shouldRefresh = true) => {
    clearParams()
    if (shouldRefresh) {
      loadForms(true)
    }
  }

  // Initial load
  useEffect(() => {
    loadForms(true)
  }, [])

  const handleDeleteClick = (form: FormListItem) => {
    setFormToDelete(form)
  }

  const handleDeleteConfirm = async () => {
    if (!formToDelete) return

    try {
      setIsDeletingForm(true)
      await FormBuilderService.deleteForm(formToDelete.id)
      success(
        t('common:success', 'Success'),
        t('formBuilder.deleteSuccess', 'Form deleted successfully')
      )
      await loadForms(true) // Refresh the list
    } catch (err: any) {
      const errorMessage = handleApiError(err) || t('formBuilder.failedToDelete', 'Failed to delete form')
      showError(errorMessage)
    } finally {
      setIsDeletingForm(false)
      setFormToDelete(null)
    }
  }

  const handleDeleteCancel = () => {
    setFormToDelete(null)
  }

  

  const handleTogglePublish = async () => {
    if (!selectedForm?.formUuid) return;
    try {
      setIsUpdatingStatus(true);
      const isPublished = selectedForm.status?.toLowerCase() === 'published';
      const newStatus = isPublished ? 'draft' : 'publish';
      
      await FormBuilderService.updateFormStatus({
        formUuid: selectedForm.formUuid,
        type: newStatus
      });
      
      success(
        t('common:success', 'Success'),
        t('formBuilder.statusUpdateSuccess', `Form ${newStatus} successfully`)
      );
      handleBackAndRefresh(true);
    } catch (err: any) {
      const errorMessage = handleApiError(err) || t('formBuilder.failedToUpdateStatus', 'Failed to update form status');
      showError(errorMessage);
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  // Update load for filters and pagination
  useEffect(() => {
    if (!isInitialLoad) {
      loadForms(false)
    }
  }, [currentPage, searchQuery, filterStatus, tableSortConfig])

  // Effect to handle search debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== searchQuery) {
        setSearchQuery(search)
        goToPage(0)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [search, searchQuery, goToPage])

  // Reset to first page when filters change
  useEffect(() => {
    if (!isInitialLoad && currentPage !== 0) {
      goToPage(0)
    }
  }, [filterStatus, searchQuery])

  // Stats data from API cardData or fallback to calculated values
  const statsData = {
    totalForms: cardData?.totalCount ,
    activeForms: cardData?.activeCounts,
    draftForms: cardData?.draftCounts ?? 0,
    totalSubmissions: cardData?.totalSubmissions ?? 0,
    // completionRate: cardData?.completionRate ?? 0,
  }

  // Status filter options
  const statusFilterOptions = [
    { value: 'all', label: t('formBuilder.allStatuses') },
    { value: 'ACTIVE', label: t('formBuilder.published') },
    { value: 'DRAFT', label: t('formBuilder.draft') },
    // { value: 'INACTIVE', label: t('formBuilder.inactive') },
    // { value: 'ARCHIVED', label: t('formBuilder.archived') },
  ]

  // Stats cards configuration

  // Stats cards configuration
  const stats = [
    {
      title: t('formBuilder.totalForms'),
      value: statsData.totalForms,
      icon: FileText,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
    {
      title: t('formBuilder.activeForms'),
      value: statsData.activeForms,
      icon: CheckCircle,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('formBuilder.draftForms'),
      value: statsData.draftForms,
      icon: FileText,
      iconBg: 'bg-purple-50 dark:bg-purple-900/20',
      iconColor: 'text-purple-600',
    },
    {
      title: t('formBuilder.totalSubmissions'),
      value: statsData.totalSubmissions.toLocaleString(),
      icon: BarChart3,
      iconBg: 'bg-orange-50 dark:bg-orange-900/20',
      iconColor: 'text-orange-600',
    },
    // {
    //   title: t('formBuilder.completionRate'),
    //   value: `${statsData.completionRate}`,
    //   icon: BarChart3,
    //   iconBg: 'bg-pink-50 dark:bg-pink-900/20',
    //   iconColor: 'text-pink-600',
    // },
  ]

  // Get paginated forms
  const paginatedForms = forms

  // Table view column definitions
  const tableColumns: ColumnDefinition<FormListItem>[] = [
    { key: 'title', label: t('formBuilder.formName'), sortable: false },
    { key: 'status', label: t('formBuilder.status'), sortable: false },
    { key: 'totalSubmissions', label: t('formBuilder.submissions'), sortable: false, align: 'center' },
    { key: 'fieldsCount', label: t('formBuilder.fields'), sortable: false, align: 'center' },
    { key: 'createdByName', label: t('formBuilder.createdBy'), sortable: false },
    { key: 'managedByName', label: t('formBuilder.managedBy'), sortable: false },
    { key: 'actions', label: t('formBuilder.actions'), labelKey: '', sortable: false, align: 'center', width: 'w-[100px]' },
  ]

  // Status color helper
  // const getStatusColor = (status: string) => {
  //   switch (status?.toLowerCase()) {
  //     case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
  //     case 'draft': return 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
  //     case 'archived': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
  //     default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
  //   }
  // }

  // Table row renderer
  const renderTableRow = (form: FormListItem) => (
    <TableRow
      key={form.id}
      onClick={() => handleSetParams('view', form.id)}
      className="border shadow-md border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50 cursor-pointer transition-colors"
    >
      <TableCell>
        <div className="text-sm font-semibold text-foreground">
          {form.title}
        </div>
        <div className="text-xs text-muted-foreground truncate max-w-xs">
          {form.description}
        </div>
      </TableCell>
      <TableCell>
        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(form.status)}`}>
          {form.status}
        </span>
      </TableCell>
      <TableCell className="text-center">
        <div className="text-sm font-semibold text-muted-foreground">
          {form.totalSubmissions?.toLocaleString() ?? 0}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <div className="text-sm font-semibold text-muted-foreground">
          {form.fieldsCount ?? 0}
        </div>
      </TableCell>
      <TableCell>
        <div className="text-sm font-semibold text-muted-foreground">
          {form.createdByName}
        </div>
      </TableCell>
      <TableCell>
        <div className="text-sm font-semibold text-muted-foreground">
          {form.managedByName}
        </div>
      </TableCell>
      <TableCell className="text-center w-[100px]">
        <div className="flex justify-center">
          <FormActionsMenu
            onView={(e) => { e?.stopPropagation(); handleSetParams('view', form.id) }}
            onEdit={(e) => { e?.stopPropagation(); handleSetParams('edit', form.id) }}
            onCopy={(e) => { e?.stopPropagation(); handleSetParams('copy', form.id) }}
            onDelete={(e) => { e?.stopPropagation(); handleDeleteClick(form) }}
            deleteDisabled={form.status?.toLowerCase() === 'published'}
          />
        </div>
      </TableCell>
    </TableRow>
  )

  // Handle table sort
  const handleTableSort = (field: keyof FormListItem) => {
    if (tableSortConfig && tableSortConfig.field === field) {
      setTableSortConfig({
        field,
        direction: tableSortConfig.direction === 'asc' ? 'desc' : 'asc',
      })
    } else {
      setTableSortConfig({ field, direction: 'asc' })
    }
  }

  const getHeaderInfo = () => {
    if (isViewingForm && selectedForm) {
      return {
        title: t('formBuilder.viewTitle', { name: selectedForm.title }),
        subtitle: t('formBuilder.viewSubtitle')
      }
    }

    if (isCreatingForm) {
      return {
        title: t('formBuilder.createTitle'),
        subtitle: t('formBuilder.createSubtitle')
      }
    }

    return {
      title: t('formBuilder.title'),
      subtitle: t('formBuilder.subtitle')
    }
  }

  return (
    <div className="">
      <div className="max-w-100 mx-auto space-y-6">
        {/* Page Header */}
        {/* Page Header */}
        <PageHeader
          title={getHeaderInfo().title}
          subtitle={getHeaderInfo().subtitle}
        >
          {isFormOpen ? (
            <div className="flex items-center gap-3">
              <BackArrowButton onClick={clearParams} />
              {selectedForm && isViewingForm && (
                <Button 
                  onClick={handleTogglePublish}
                  variant={selectedForm.status?.toLowerCase() === 'published' ? 'gradient-text' : 'default'}
                  disabled={isUpdatingStatus}
                  className={selectedForm.status?.toLowerCase() !== 'published' ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md' : ''}
                >
                  {isUpdatingStatus && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {selectedForm.status?.toLowerCase() === 'published' ? t('formBuilder.unpublish', 'Unpublish') : t('formBuilder.publish', 'Publish')}
                </Button>
              )}
            </div>
          ) : (
            <Button
              onClick={() => handleSetParams('create')}
              variant="default"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t('common:create', 'Create Form')}
            </Button>
          )}
        </PageHeader>

        {/* Content Area */}
        {isLoading && isInitialLoad ? (
          <MenuContentSkeletonLoader />
        ) : errors ? (
          <ErrorCard
            title={t('common:error', 'Error')}
            message={errors}
            buttonText={t('common.tryAgain', 'Try Again')}
            onAction={() => loadForms(true)}
            Icon={FileText}
          />
        ) : totalFormsInSystem === 0 && !isFormOpen ? (
          <NoDataComponent
            icon={<FileText size={52} />}
            title={t('formBuilder.noData')}
            description={t('formBuilder.noDataDescription')}
            buttonText={t('formBuilder.createFirst')}
            buttonIcon={<Plus className="mr-2 h-4 w-4" />}
            onAction={() => handleSetParams('create')}
          />
        ) : (
          <>
            {/* Main Content */}
            {isFormOpen ? (
              <div className="">
                <p className="text-lg font-medium mb-2">
                  {isCreatingForm && <FormBuilder onNavigateBack={handleBackAndRefresh} />}
                  {isEditingForm && <FormBuilder formId={selectedForm?.id} formUuid={selectedForm?.formUuid} onNavigateBack={handleBackAndRefresh} />}
                  {isViewingForm && <DeploymentPage formId={selectedForm?.id} formUuid={selectedForm?.formUuid} active={selectedForm?.active}/>}
                </p>
              </div>
            ) : (
              <>
                {/* Stats Section */}
                <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-4 w-full">
                  {stats.map((stat, idx) => (
                    <Card key={idx} className="p-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}
                        >
                          <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-muted-foreground">{stat.title}</div>
                          <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Filters and Search */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder={t('formBuilder.searchPlaceholder')}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full sm:w-64"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Filter */}
                    <SearchableSelect
                      options={statusFilterOptions}
                      value={filterStatus}
                      onChange={setFilterStatus}
                      placeholder={t('placeholder.filterByStatus')}
                      className="w-[160px]"
                    />

                    {/* View Toggle */}
                    <div className="flex items-center gap-1 border-l pl-2 ml-2">
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                        className="h-9 w-9 p-0"
                        title={t('common:gridView', 'Grid View')}
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'table' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('table')}
                        className="h-9 w-9 p-0"
                        title={t('common:tableView', 'Table View')}
                      >
                        <TableIcon className="h-4 w-4" />
                      </Button>
                      

                    </div>
                  </div>
                </div>

                {/* Forms View - Grid or Table */}
                {isLoading ? (
                  <CardListSkeleton />
                ) : viewMode === 'grid' ? (
                  /* Grid View */
                  <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                    {paginatedForms.length > 0 ? (
                      paginatedForms.map((form, index) => (
                        <FormBuilderCard
                          key={`form-${form.id}-${index}`}
                          form={form}
                          onView={() => handleSetParams('view', form.id)}
                          onEdit={() => handleSetParams('edit', form.id)}
                          onCopy={() => handleSetParams('copy', form.id)}
                          onDelete={(formToDelete: any) => handleDeleteClick(form)}
                          t={t}
                        />
                      ))
                    ) : (
                      <div className="col-span-full">
                        <NoDataAvailable />
                      </div>
                    )}
                  </div>
                ) : (
                  /* Table View */
                  <ListingTable
                    data={paginatedForms}
                    columns={tableColumns}
                    loading={isLoading}
                    sortConfig={tableSortConfig}
                    onSort={handleTableSort}
                    renderRow={renderTableRow}
                    emptyStateMessage={t('formBuilder.noData')}
                    emptyStateDescription={t('formBuilder.noDataDescription')}
                  />
                )}

                {/* Pagination Controls */}
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  hasNext={hasNext}
                  hasPrevious={hasPrevious}
                  onPageChange={goToPage}
                  totalElements={totalElements}
                  pageSize={pageSize}
                />
              </>
            )}
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={!!formToDelete}
        title={t('formBuilder.deleteConfirmationTitle', 'Delete Form')}
        message={t('formBuilder.deleteConfirmationMessage', `Are you sure you want to delete "${formToDelete?.title || 'this form'}"? This action cannot be undone.`)}
        confirmText={t('common:delete', 'Delete')}
        cancelText={t('common:cancel', 'Cancel')}
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
        isLoading={isDeletingForm}
        variant="danger"
      />
    </div>
  )
}

export default FormBuilderManagement
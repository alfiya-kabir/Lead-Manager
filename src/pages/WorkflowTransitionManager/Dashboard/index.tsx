/**
 * Workflow Manager Dashboard 
 */

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Search,
    Plus,
    GitBranch,
    CheckCircle,
    BarChart3,
    Activity,
    LayoutGrid,
    Table as TableIcon
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/common/PageHeader'
import { PaginationControls } from '@/components/ui/PaginationControls'
import usePagination from '@/hooks/usePagination'
import { SearchableSelect } from '@/components/ui/SearchableSelect'
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader'
import { NoDataComponent } from '@/components/ui/NoDataComponent'
import { CardListSkeleton } from '@/components/common/CardListSkeleton'
import { ErrorCard } from '@/components/common/ErrorCard'
import { WorkflowCard } from './components/WorkflowCard'
import type { WorkflowListItem, WorkflowListResponse, WorkflowCardData } from '@/types/workflow'
import { useNavigate } from 'react-router-dom'
import { useUrlState } from '@/hooks/useUrlState'
import WorkflowBuilder from '../Builder'
import { BackArrowButton } from '@/components/common/BackArrowButton'
import { WorkflowService } from '@/services/workflow-service'
import { NoDataAvailable } from '@/components/common/NoDataAvailable'
import { ListingTable } from '@/components/common/ListingTable'
import type { ColumnDefinition, SortConfig } from '@/components/common/ListingTable/types'
import { TableRow, TableCell } from '@/components/ui/table'
import { FormActionsMenu } from '@/pages/FormBuilderManagement/Dashboard/components/FormActionsMenu'
import { getStatusColor } from '@/utils/badge-colors'
import { ListingActionsMenu } from '@/components/common/ListingActionsMenu'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/contexts/ToastContext'
import { handleApiError } from '@/lib/api-client'

export const WorkflowListing = () => {
    const { t } = useTranslation(['workflow', 'common'])
    const { success, error: showError } = useToast()

    const [workflows, setWorkflows] = useState<WorkflowListItem[]>([])
    const [cardData, setCardData] = useState<WorkflowCardData | null>(null)
    const [search, setSearch] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [filterStatus, setFilterStatus] = useState('all')
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')

    const [isLoading, setIsLoading] = useState(true)
    const [isInitialLoad, setIsInitialLoad] = useState(true)
    const [errors, setErrors] = useState<string | null>(null)

    // Delete State
    const [isDeletingWorkflow, setIsDeletingWorkflow] = useState(false)
    const [workflowToDelete, setWorkflowToDelete] = useState<WorkflowListItem | null>(null)

    const [tableSortConfig, setTableSortConfig] = useState<SortConfig<WorkflowListItem> | null>({
        field: 'createdAt',
        direction: 'desc'
    })

    // Use pagination hook
    const [{ currentPage, pageSize, totalElements, totalPages, hasNext, hasPrevious }, { goToPage, setPaginationData }] = usePagination()

    // Use URL state hook for actions
    const {
        isCreating,
        isEditing,
        isViewing,
        item: selectedWorkflow,
        isFormOpen,
        setAction: handleSetParams,
        clearAction: clearParams
    } = useUrlState(workflows)

    const loadWorkflows = async (isInitialLoadParam = false) => {
        setIsLoading(true)
        setErrors(null)
        try {
            const statusArray = filterStatus !== 'all' ? [filterStatus] : undefined;
            const response = await WorkflowService.getWorkflowList({
                page: isInitialLoadParam ? 0 : currentPage,
                size: pageSize,
                sort: 'createdAt',
                order: 'desc',
                search: isInitialLoadParam ? undefined : (searchQuery || undefined),
                status: statusArray
            });

            if (response && response.success) {
                const { content, totalElements, totalPages, last, first, cardData } = response.data || {};

                setWorkflows(content || []);
                setCardData(cardData || null);
                setPaginationData({
                    totalElements: totalElements || (content ? content.length : 0),
                    totalPages: totalPages || 1,
                    hasNext: last !== undefined ? !last : false,
                    hasPrevious: first !== undefined ? !first : false,
                });
            } else {
                setWorkflows([]);
            }
        } catch (error) {
            setErrors(t('dashboard.failedToLoad', 'Failed to load workflows. Please try again.'));
            setWorkflows([]);
        } finally {
            setIsLoading(false);
            if (isInitialLoadParam) {
                setIsInitialLoad(false)
            }
        }
    }

    useEffect(() => {
        loadWorkflows(true)
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== searchQuery) {
                setSearchQuery(search)
                goToPage(0)
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [search, searchQuery, goToPage])

    useEffect(() => {
        if (!isInitialLoad) {
            loadWorkflows(false)
        }
    }, [searchQuery, filterStatus, currentPage])

    useEffect(() => {
        if (currentPage !== 0) {
            goToPage(0)
        }
    }, [filterStatus])

    const statsData = {
        totalWorkflows: cardData?.totalCount,
        activeWorkflows: cardData?.activeCounts,
        draftWorkflows: cardData?.draftCounts,
        completionRate: cardData?.completionRate,
    }

    const stats = [
        {
            title: t('dashboard.totalWorkflows', 'Total Workflows'),
            value: statsData.totalWorkflows,
            icon: GitBranch,
            iconBg: 'bg-blue-50 dark:bg-blue-900/20',
            iconColor: 'text-blue-600',
        },
        {
            title: t('dashboard.active', 'Active'),
            value: statsData.activeWorkflows,
            icon: CheckCircle,
            iconBg: 'bg-green-50 dark:bg-green-900/20',
            iconColor: 'text-green-600',
        },
        {
            title: t('dashboard.drafts', 'Drafts'),
            value: statsData.draftWorkflows,
            icon: Activity,
            iconBg: 'bg-purple-50 dark:bg-purple-900/20',
            iconColor: 'text-purple-600',
        },
        // {
        //     title: t('workflow.completionRate', 'Completion Rate'),
        //     value: `${statsData.completionRate}%`,
        //     icon: CheckCircle,
        //     iconBg: 'bg-pink-50 dark:bg-pink-900/20',
        //     iconColor: 'text-pink-600',
        // },
    ]

    const statusFilterOptions = [
        { value: 'all', label: t('common:status.all', 'All Statuses') },
        { value: 'PUBLISHED', label: t('common:status.published', 'Published') },
        { value: 'DRAFT', label: t('common:status.draft', 'Draft') },
    ]


    const tableColumns: ColumnDefinition<WorkflowListItem>[] = [
        { key: 'name', label: t('dashboard.table.name', 'Workflow Name'), sortable: false },
        { key: 'status', label: t('dashboard.table.status', 'Status'), sortable: false },
        // { key: 'createdByName', label: t('workflow.createdBy', 'Created By'), sortable: false },
        { key: 'managedByName', label: t('dashboard.table.createdBy', 'Created By'), sortable: false },
        { key: 'createdAt', label: t('dashboard.table.createdAt', 'Created At'), sortable: false },
        { key: 'actions', label: t('dashboard.table.actions', 'Actions'), sortable: false, align: 'center', width: 'w-[100px]' },
    ]

    const renderTableRow = (wf: WorkflowListItem) => (
        <TableRow
            key={wf.id}
            onClick={() => handleSetParams('view', wf.id)}
            className="border shadow-md border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50 cursor-pointer transition-colors"
        >
            <TableCell>
                <div className="text-sm font-semibold text-foreground">
                    {wf.name}
                </div>
                {/* <div className="text-xs text-muted-foreground truncate max-w-xs">
                    {wf.description}
                </div> */}
            </TableCell>
            <TableCell>
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(wf.status)}`}>
                    {wf.status.toLowerCase()}
                </span>
            </TableCell>
            {/* <TableCell>
                <div className="text-sm font-semibold text-muted-foreground">
                    {wf.createdByName || 'System'}
                </div>
            </TableCell> */}
            <TableCell>
                <div className="text-sm font-semibold text-muted-foreground">
                    {wf.createdBy || 'N/A'}
                </div>
            </TableCell>
            <TableCell>
                <div className="text-sm font-semibold text-muted-foreground">
                    {new Date(wf.createdAt).toLocaleDateString()}
                </div>
            </TableCell>
            <TableCell className="text-center w-[100px]">
                <div className="flex justify-center">
                    <ListingActionsMenu
                        onView={(e) => { e?.stopPropagation(); handleSetParams('view', wf.id) }}
                        onEdit={(e) => { e?.stopPropagation(); handleSetParams('edit', wf.id) }}
                        onCopy={(e) => { e?.stopPropagation(); console.log('Copy', wf.id) }}
                        onDelete={(e) => { e?.stopPropagation(); handleDeleteClick(wf) }}
                    />
                </div>
            </TableCell>
        </TableRow>
    )

    const handleTableSort = (field: keyof WorkflowListItem) => {
        if (tableSortConfig && tableSortConfig.field === field) {
            setTableSortConfig({
                field,
                direction: tableSortConfig.direction === 'asc' ? 'desc' : 'asc',
            })
        } else {
            setTableSortConfig({ field, direction: 'asc' })
        }
    }

    const handleDeleteClick = (workflow: WorkflowListItem) => {
        setWorkflowToDelete(workflow)
    }

    const handleDeleteConfirm = async () => {
        if (!workflowToDelete) return

        try {
            setIsDeletingWorkflow(true)
            await WorkflowService.deleteWorkflow(workflowToDelete.id)
            success(
                t('common:success', 'Success'),
                t('dashboard.deleteSuccess', 'Workflow deleted successfully')
            )
            await loadWorkflows(true) // Refresh the list
        } catch (err: any) {
            const errorMessage = handleApiError(err) || t('dashboard.failedToDelete', 'Failed to delete workflow')
            showError(errorMessage)
        } finally {
            setIsDeletingWorkflow(false);
            setWorkflowToDelete(null);
        }
    }

    const handleDeleteCancel = () => {
        setWorkflowToDelete(null)
    }

    const getHeaderInfo = () => {
        if (isViewing && selectedWorkflow) {
            return {
                title: t('dashboard.viewTitle', { name: selectedWorkflow.name, defaultValue: `${selectedWorkflow.name} - View` }),
                subtitle: t('dashboard.viewSubtitle', 'View workflow details and configuration.')
            }
        }

        if (isEditing) {
            return {
                title: t('dashboard.editTitle', 'Edit Workflow'),
                subtitle: t('dashboard.editSubtitle', 'Modify your workflow configuration and steps.')
            }
        }

        if (isCreating) {
            return {
                title: t('dashboard.createTitle', 'Create Workflow'),
                subtitle: t('dashboard.createSubtitle', 'Design and manage automated workflows to streamline your processes.')
            }
        }

        return {
            title: t('dashboard.title', 'Workflow Manager'),
            subtitle: t('dashboard.subtitle', 'Create and manage automated processes')
        }
    }

    return (
        <div className="min-h-screen">
            <div className="max-w-100 mx-auto space-y-6">
                <PageHeader
                    title={getHeaderInfo().title}
                    subtitle={getHeaderInfo().subtitle}
                >
                    {isFormOpen ? (
                        <BackArrowButton onClick={clearParams} />
                    ) : (
                        !errors && <Button
                            onClick={() => handleSetParams('create')}
                            variant="default"
                            className="bg-gradient-to-r from-blue-500 to-purple-600 
                                     hover:from-blue-600 hover:to-purple-700 
                                     text-white font-medium rounded-md 
                                     px-6 py-2 shadow-md hover:shadow-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            {t('dashboard.createTitle', 'Create Workflow')}
                        </Button>
                    )}
                </PageHeader>

                {isLoading && isInitialLoad ? (
                    <MenuContentSkeletonLoader />
                ) : errors ? (
                    <ErrorCard
                        title={t('common:error', 'Error')}
                        message={errors}
                        buttonText={t('common.tryAgain', 'Try Again')}
                        onAction={() => loadWorkflows(true)}
                        Icon={GitBranch}
                    />
                ) : workflows.length === 0 && !search && filterStatus === 'all' && !isFormOpen ? (
                    <NoDataComponent
                        icon={<GitBranch size={52} />}
                        title={t('dashboard.noData', 'No Workflows Found')}
                        description={t('dashboard.noDataDescription', 'Start by creating your first automated workflow.')}
                        buttonText={t('dashboard.createFirst', 'Create First Workflow')}
                        buttonIcon={<Plus className="mr-2 h-4 w-4" />}
                        onAction={() => handleSetParams('create')}
                    />
                ) : (
                    <>
                        {isFormOpen ? (
                            <>
                                {isCreating && <WorkflowBuilder onSaveSuccess={() => { clearParams(); loadWorkflows(true); }} />}
                                {isEditing && <WorkflowBuilder workflowId={selectedWorkflow?.id} isViewMode={false} onSaveSuccess={() => { clearParams(); loadWorkflows(true); }} />}
                                {isViewing && <WorkflowBuilder workflowId={selectedWorkflow?.id} isViewMode={true} onSaveSuccess={() => { clearParams(); loadWorkflows(true); }} />}
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-4 w-full">
                                    {stats.map((stat, idx) => (
                                        <Card key={idx} className="p-4">
                                            <div className="flex items-center gap-4">
                                                <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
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

                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <Search className="w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder={t('dashboard.searchPlaceholder', 'Search workflows...')}
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full sm:w-64"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <SearchableSelect
                                            options={statusFilterOptions}
                                            value={filterStatus}
                                            onChange={setFilterStatus}
                                            placeholder={t('common:filterByStatus', 'Filter by status')}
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

                                {isLoading ? (
                                    <CardListSkeleton />
                                ) : viewMode === 'grid' ? (
                                    /* Grid View */
                                    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                                        {workflows.map((wf) => (
                                            <WorkflowCard
                                                key={wf.id}
                                                workflow={wf}
                                                onView={() => handleSetParams('view', wf.id)}
                                                onEdit={() => handleSetParams('edit', wf.id)}
                                                onCopy={() => console.log('Copy', wf.id)}
                                                onDelete={() => handleDeleteClick(wf)}
                                                t={t}
                                            />
                                        ))}
                                        {workflows.length === 0 && (search || filterStatus !== 'all') && (
                                            <div className="col-span-full">
                                                <NoDataAvailable />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    /* Table View */
                                    <ListingTable
                                        data={workflows}
                                        columns={tableColumns}
                                        loading={isLoading}
                                        sortConfig={tableSortConfig}
                                        onSort={handleTableSort}
                                        renderRow={renderTableRow}
                                        emptyStateMessage={t('dashboard.noData', 'No Workflows Found')}
                                        emptyStateDescription={t('dashboard.noDataDescription', 'Start by creating your first automated workflow.')}
                                    />
                                )}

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
                isOpen={!!workflowToDelete}
                title={t('dashboard.deleteConfirmationTitle', 'Delete Workflow')}
                message={t('dashboard.deleteConfirmationMessage', { name: workflowToDelete?.name || 'this workflow', defaultValue: `Are you sure you want to delete "${workflowToDelete?.name || 'this workflow'}"? This action cannot be undone.` })}
                confirmText={t('common:delete', 'Delete')}
                cancelText={t('common:cancel', 'Cancel')}
                onConfirm={handleDeleteConfirm}
                onClose={handleDeleteCancel}
                isLoading={isDeletingWorkflow}
                variant="danger"
            />
        </div>
    )
}

export default WorkflowListing

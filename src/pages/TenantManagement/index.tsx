/**
 * Tenant Management Page
 */

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Search,
  Edit,
  Trash2,
  Building,
  Plus,
  ChevronLeft,
  ChevronRight,
  Globe,
  ShieldCheck,
  Rocket,
  ShieldAlert,
  ShieldPlus,
  Eye,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import TenantCreationForm from './TenantCreationForm'
import { TenantView } from './TenantView'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components'
import { Tooltip } from '@/components/ui/Tooltip'
import { NoDataComponent } from '@/components/ui/NoDataComponent'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/contexts/ToastContext'
import { handleApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'
import { TenantService } from '@/services'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { NoDataAvailable } from '@/components/ui/NoDataAvailable'
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader'
import ClippedText from '@/components/common/ClippedText'
import { ErrorCard } from '@/components/common/ErrorCard'
import { ContactCreationForm } from '../ContactsManagement/ContactCreationForm'
import { PageHeader } from '@/components/common/PageHeader';
import { PaginationControls } from '@/components/ui/PaginationControls';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft'
import { useUrlState } from '@/hooks/useUrlState'
import { SearchableSelect } from '@/components/ui/SearchableSelect'
import EmailBanner from '@/components/common/EmailBanner'
import { formatDate } from '@/utils/timeZoneUtils'


export const TenantManagement = () => {
  const { t } = useTranslation('modules')
  const [tenants, setTenants] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [errors, setError] = useState<string | null>(null)
  const [provisioningTenants, setProvisioningTenants] = useState<Set<number>>(new Set())
  const [pollingTenants, setPollingTenants] = useState<Set<number>>(new Set()) // Tracks Tenants being polled for status
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [statsCardData, setStatsCardData] = useState({
    inactive: 0,
    total: 0,
    newThisMonth: 0,
    active: 0
  })

  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [sort, setSort] = useState("asc")

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize] = useState(9)
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  // Delete tenant state
  const [tenantToDelete, setTenantToDelete] = useState<any>(null)
  const [isDeletingTenant, setIsDeletingTenant] = useState(false);

  const { success, error } = useToast()

  const {
    action,
    id: tenantId,
    item: selectedTenant,
    isCreating: isCreatingTenant,
    isEditing: isEditingTenant,
    isViewing: isViewingTenant,
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(tenants);  // Custom hook to manage URL state for tenant actions

  // Handle start provisioning
  const handleStartProvisioning = async (tenant: any) => {
    try {
      // Add tenant to provisioning set to show loading state
      setProvisioningTenants(prev => new Set(prev).add(tenant.id))

      const response = await TenantService.startProvisioning(tenant.id)

      if (response.status === 'STARTED') {
        // Update the tenant's provisioning status in the local state
        setTenants(prevTenants =>
          prevTenants.map(t =>
            t.id === tenant.id
              ? { ...t, provisioningStatus: 'STARTED' }
              : t
          )
        )
        setPollingTenants(prev => new Set(prev).add(tenant.id))
        success(t('tenant.success'), t('tenant.provisioningStarted'))
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to start provisioning'
      error('Error', errorMessage)
    } finally {
      // Remove tenant from provisioning set
      setProvisioningTenants(prev => {
        const newSet = new Set(prev)
        newSet.delete(tenant.id)
        return newSet
      })
    }
  }

  // Handle view tenant
  const handleViewTenant = (tenant: any) => {
    handleSetParams('view', tenant.id);
  }

  // NEW: Handle edit tenant
  const handleEditTenant = (tenant: any) => {
    handleSetParams('edit', tenant.id);
  }

  useEffect(() => {
    loadTenants();
  }, [searchQuery, filterType, sort, currentPage]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== searchQuery) {
        setSearchQuery(search);
        setCurrentPage(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search, searchQuery]);

  const loadTenants = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const sortValue: 'asc' | 'desc' = sort === 'desc' ? 'desc' : 'asc'

      const response = await TenantService.getAllTenants({
        search: searchQuery || undefined,
        status: filterType !== 'all' ? filterType : undefined,
        sort: sortValue,
        page: currentPage,
        size: pageSize
      })

      if (response.cardData) {
        setStatsCardData(response.cardData)
      }

      setTenants(response.content || [])
      setTotalElements(response.totalElements || 0)
      setTotalPages(response.totalPages || 0)
      setHasNext(response.hasNext || false)
      setHasPrevious(response.hasPrevious || false)
      // Automatically add tenants with 'STARTED' status to the polling set
      const tenantsToPoll = new Set<number>()
      response.content?.forEach((tenant: any) => {
        if (tenant.provisioningStatus === 'STARTED') tenantsToPoll.add(tenant.id)
      })
      if (tenantsToPoll.size > 0) {
        setPollingTenants(prev => new Set([...prev, ...tenantsToPoll]))
      }
    } catch (err) {
      setError(t('tenant.failedMessage'))
    } finally {
      setIsLoading(false)
    }
  }

  const stats = [
    {
      title: t('tenant.totalTenants'),
      value: statsCardData.total,
      icon: Building,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('tenant.activeTenants'),
      value: statsCardData.active,
      icon: ShieldCheck,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('tenant.inactiveTenants'),
      value: statsCardData.inactive,
      icon: ShieldAlert,
      iconBg: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600',
    },
    {
      title: t('tenant.newThisMonth'),
      value: statsCardData.newThisMonth,
      icon: ShieldPlus,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
  ]
  const statusFilterOptions = [
    { value: 'all', label: t('tenant.all') },
    { value: 'active', label: t('tenant.active') },
    // { value: 'inactive', label: t('tenant.inactive') },
    { value: 'deleted', label: t('tenant.deleted') },
    { value: 'pending', label: t('tenant.pending') },
  ]

  const handleDeleteTenant = async (tenantId: number) => {
    try {
      setIsDeletingTenant(true)
      await TenantService.deleteTenant(tenantId)
      setTenants(prev => prev.filter(tenant => tenant.id !== tenantId))
      success(t('tenant.success'), t('tenant.deletedSuccess'))
      loadTenants()
    } catch (err: any) {
      const message = handleApiError(err)
      error(message)
    } finally {
      setIsDeletingTenant(false)
      setTenantToDelete(null)
    }
  }

  const handleDeleteClick = (user: any) => {
    setTenantToDelete(user)
  }

  const handleDeleteConfirm = () => {
    if (tenantToDelete) {
      handleDeleteTenant(tenantToDelete.id)
    }
  }

  const handleDeleteCancel = () => {
    setTenantToDelete(null)
  }

  // useEffect for polling provisioning status
  useEffect(() => {
    const intervals: Record<number, NodeJS.Timeout> = {}

    pollingTenants.forEach(tenantId => {
      intervals[tenantId] = setInterval(async () => {
        try {
          const statusData = await TenantService.getProvisioningStatus(tenantId)
          const { provisioningStatus, status } = statusData

          if (["COMPLETED", "FAILED", "RETRY"].includes(provisioningStatus)) {
            setTenants(prevTenants =>
              prevTenants.map(t =>
                t.id === tenantId ? { ...t, provisioningStatus, status } : t
              )
            )
            // Stop polling for this tenant
            setPollingTenants(prev => {
              const newSet = new Set(prev)
              newSet.delete(tenantId)
              return newSet
            })
          }
        } catch (err) {
          // Optionally stop polling on error or implement retry logic
          setPollingTenants(prev => {
            const newSet = new Set(prev)
            newSet.delete(tenantId)
            return newSet
          })
        }
      }, 60000) // 1 minutes
    })

    // Cleanup intervals on component unmount or when polling tenants change
    return () => {
      Object.values(intervals).forEach(clearInterval)
    }
  }, [pollingTenants])

  return (
    <div className="min-h-screen to-muted/20">
      <div className="max-w-100 mx-auto space-y-6">
        <PageHeader
          title={t('tenant.title')}
          subtitle={t('tenant.subtitle')}
        >
          {isFormOpen ? (
            <Button
              variant="ghost"
              onClick={clearParams}
              className="group p-0 h-auto hover:bg-transparent"
            >
              <div className="flex items-center gap-1">
                <GradientArrowLeft className="h-6 w-6" />
                <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
                  {t('label.back', 'Back')}
                </span>
              </div>
            </Button>
          ) : (
            <Button onClick={() => handleSetParams('create')}
              variant="default"
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t('tenant.create')}
            </Button>
          )}
        </PageHeader>
        {/* Content Area */}
        {isLoading ? (
          // Show skeleton loader for entire content area during loading
          <MenuContentSkeletonLoader />
        ) : errors ? (
          <ErrorCard
            title={t('tenant.error')}
            message={errors}
            buttonText={t('common.tryAgain')}
            onAction={loadTenants}
            Icon={Building}
          />
        ) : statsCardData.total === 0 && !isFormOpen ? (
          <NoDataComponent
            icon={<Building size={52} />}
            title={t('tenant.noTenants')}
            description={t('tenant.noTenantsDescription')}
            buttonText={t('tenant.onboardFirstTenant')}
            buttonIcon={<Plus className="mr-2 h-4 w-4" />}
            onAction={() => handleSetParams('create')}
          />
        ) : statsCardData.total > 0 && !isFormOpen ? (
          <>
            <div className="space-y-6">
              {/* Stats Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                  <Card key={idx} className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Icon */}
                      <div
                        className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}
                      >
                        <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                      </div>
                      {/* Title + Value */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-muted-foreground">{stat.title}</div>
                        <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Controls  - Needs to work here*/}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder={t('tenant.searchPlaceholderByName')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:w-64"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <SearchableSelect
                    options={statusFilterOptions}
                    value={filterType}
                    onChange={(val) => {
                      setFilterType(val)
                      setCurrentPage(0)
                    }}
                    placeholder={t('tenant.filterByStatus')}
                    className="w-[160px]"
                  />


                  <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder={t('tenant.sort')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">{t('tenant.sortAsc')}</SelectItem>
                      <SelectItem value="desc">{t('tenant.sortDesc')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Tenant Cards */}
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {tenants.length > 0 ? (
                  tenants.map((tenant, index) => (
                    <Card key={`tenant-${tenant.id}-${index}`} className="relative p-6">
                      {/* Actions */}
                      <div className="absolute top-4 right-4 flex gap-2 align-center">
                        <Tooltip content="View" side="top">
                          <Eye
                            className="w-4 h-4 cursor-pointer text-green-400 hover:text-green-800 transition-colors"
                            onClick={() => handleViewTenant(tenant)}
                          />
                        </Tooltip>
                        <Tooltip content="Edit" side="top">
                          <Edit
                            className="w-4 h-4 cursor-pointer text-blue-400 hover:text-blue-800 transition-colors"
                            onClick={() => handleEditTenant(tenant)}
                          />
                        </Tooltip>
                        <Tooltip content="Delete" side="top">
                          <Trash2
                            className="w-4 h-4 cursor-pointer text-red-400 hover:text-red-800 transition-colors"
                            onClick={() => handleDeleteClick(tenant)}
                          />
                        </Tooltip>
                        {(tenant.provisioningStatus === "CREATED" || tenant.provisioningStatus === "RETRY") && (
                          <Tooltip content={t('tenant.startProvisioning')} side="top" className="px-2 py-1 text-xs text-center">
                            <Rocket
                              className={cn(
                                "w-4 h-4 cursor-pointer transition-colors",
                                provisioningTenants.has(tenant.id)
                                  ? "text-purple-600 animate-pulse cursor-not-allowed"
                                  : "text-purple-400 hover:text-purple-800"
                              )}
                              onClick={(e) => {
                                e.stopPropagation() // prevent parent clicks if any
                                if (!provisioningTenants.has(tenant.id)) {
                                  handleStartProvisioning(tenant)
                                }
                              }}
                            />
                          </Tooltip>
                        )}
                      </div>

                      <CardContent className="flex flex-col space-y-4 text-left p-0 pt-2">
                        {/* Avatar + Name */}
                        <div className="grid grid-cols-[auto,1fr] gap-3 items-center">
                          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                            <Building className="w-7 h-7 text-indigo-600" />
                          </div>
                          <div className="min-w-0">
                            {/* <h3 className="font-medium text-foreground tracking-tight">{tenant.organizationName}</h3> */}
                            <ClippedText text={tenant.organizationName} maxWidth="100%" className="font-medium text-foreground tracking-tight" />
                            <p className="text-sm text-muted-foreground font-light">{tenant.tenantKey}</p>
                          </div>
                        </div>

                        {/* Domain */}
                        {/* <div className="flex items-center gap-2 text-sm">
                          <Globe className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-muted-foreground font-normal">{tenant.fullDomainName}</span>
                        </div> */}
                        <EmailBanner value={tenant.fullDomainName} icon={Globe} />
                        {/* Badges */}
                        <div className="flex gap-2">
                          <StatusBadge status={tenant.status} type="status" />
                          <Tooltip content={t('tenant.provisioningStatus')} side="top" className="px-2 py-1 text-xs text-center">
                            <StatusBadge status={tenant.provisioningStatus} type="provisioning" />
                          </Tooltip>
                        </div>
                        {/* Divider */}
                        <div className="my-4 h-px bg-gray-200 dark:bg-gray-700" />
                        {/* Details grid */}
                        <div className="grid grid-cols-2 gap-3 text-xs mt-2">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('tenant.admin')}:</span>
                            <ClippedText text={tenant.adminName} maxWidth="80px" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('tenant.users')}:</span>
                            <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">{tenant.maxUsers}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('tenant.timezone')}:</span>
                            <ClippedText text={tenant.timezone} maxWidth="80px" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('tenant.created')}:</span>
                            <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                              {formatDate(tenant.createdAt)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  // Show this when search/filter returns no tenants
                  <div className="col-span-full">
                    <NoDataAvailable />
                  </div>
                )}
              </div>

              {/* Pagination Controls */}
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                hasNext={hasNext}
                hasPrevious={hasPrevious}
                onPageChange={setCurrentPage}
                totalElements={totalElements}
                pageSize={pageSize}
              />
            </div>
          </>
        ) : null}

        {/* Tenant Creation Form */}
        {isCreatingTenant && !errors && (
          <TenantCreationForm
            onTenantCreated={() => {
              clearParams();
              loadTenants();
            }}
            onRefreshList={loadTenants}
            onCancel={clearParams}
          />
        )}

        {/* Edit Tenant Form - NEW */}
        {isEditingTenant && !errors && (
          <TenantCreationForm
            onTenantCreated={() => {
              clearParams();
              loadTenants();
            }}
            onRefreshList={loadTenants}
            onCancel={clearParams}
            editTenant={selectedTenant}
            isEditMode={true}
            tenantId={tenantId}
          />
        )}

        {/* View Tenant Form */}
        {isViewingTenant && !errors && (
          <TenantView
            tenant={selectedTenant}
            tenantId={tenantId}
            onClose={clearParams}
            onEdit={() => {
              handleSetParams('edit', tenantId!);
            }}
          />
        )}

        {/* Delete Tenant Modal */}
        <ConfirmModal
          isOpen={!!tenantToDelete}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          title={t('tenant.deleteConfirmationTitle')}
          message={t('tenant.deleteConfirmationMessage')}
          confirmText={t('tenant.delete')}
          cancelText={t('tenant.cancel')}
          isLoading={isDeletingTenant}
          variant="danger"
        />
      </div>
    </div>
  )
}

export default TenantManagement
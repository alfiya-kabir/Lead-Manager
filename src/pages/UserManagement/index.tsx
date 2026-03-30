/**
 * User Management Page
 * Manage users with roles, statuses, and actions
 */

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Search,
  Eye,
  Edit,
  Trash2,
  Loader2,
  User,
  Plus,
  Users,
  ShieldCheck,
  Mail,
  MailIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { UserCardSkeleton } from '@/components/ui/Skeleton'
import UserService from '@/services/user-service'
import UserCreationForm from './UserCreationForm'
import { useAuthStore } from '@/store'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { Tooltip } from '@/components/ui';
import { NoDataComponent } from '@/components/ui/NoDataComponent'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/contexts/ToastContext'
import { handleApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader'
import ClippedText from '@/components/common/ClippedText'
import { ErrorCard } from '@/components/common/ErrorCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { NoDataAvailable } from '@/components/ui/NoDataAvailable'
import { CardListSkeleton } from '@/components/common/CardListSkeleton'
import { PageHeader } from '@/components/common/PageHeader';
import { PaginationControls } from '@/components/ui/PaginationControls';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft'
import { useUrlState } from '@/hooks/useUrlState'
import { useLocation } from 'react-router-dom'
import EmailBanner from '@/components/common/EmailBanner'
import { formatDate } from '@/utils/timeZoneUtils'


export const UserManagement = () => {
  const { t } = useTranslation('modules')
  const [users, setUsers] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [errors, setError] = useState<string | null>(null)
  const [isCreatingUser, setIsCreatingUser] = useState(false);  // To check UserCreationForm component is mounted or not
  const [statsCardData, setStatsCardData] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inActiveUsers: 0,
    admins: 0,
    newThisMonth: 0
  })
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [sort, setSort] = useState("asc")
  // const [searchWarning, setSearchWarning] = useState('')   // Warning message for search input

  // Loading state
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);  // To track if it's the initial load

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize] = useState(9)
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  // Delete user state
  const [isDeletingUser, setIsDeletingUser] = useState(false)
  const [userToDelete, setUserToDelete] = useState<any>(null)

  const { success, error } = useToast()

  const user = useAuthStore(state => state.user)
  const statusOptions = ['ACTIVE', 'INACTIVE', 'DELETED']

  // Use the URL state hook for managing form visibility and user data
  const {
    action,
    id: userId,
    item: selectedUser,
    isCreating: isCreatingUserFromUrl,
    isEditing: isEditingUserFromUrl,
    isViewing, // Not used for users as there's no view mode
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(users);

  // Debounced search input (no 3-letter limit)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== searchQuery) {
        // setSearchWarning(''); // keep empty as you wanted
        setSearchQuery(search);
        setCurrentPage(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search, searchQuery]);


  useEffect(() => {
    loadUsers(true); // true = initial load
  }, []);

  useEffect(() => {
    if (!isInitialLoad) {
      loadUsers(false); // false = not initial load, for search, filter, sort, pagination
    }
  }, [searchQuery, filterType, sort, currentPage]);

  useEffect(() => {
    // Check URL parameters on mount and when location changes
    if (location.search.includes('createUser=true')) {
      handleSetParams('create');
    }
  }, [location.search, handleSetParams]);



  // ADD these two functions:
  const loadUsers = async (isInitialLoad = false) => {
    try {
      // Set loading state - always use setIsLoading
      setIsLoading(true);

      setError(null);

      const params: any = {
        page: isInitialLoad ? 0 : currentPage,
        size: pageSize,
        sortDir: isInitialLoad ? 'asc' : sort,
        search: isInitialLoad ? undefined : (searchQuery || undefined),
        type: isInitialLoad ? undefined : (filterType !== 'all' ? filterType : undefined)
      };

      const response = await UserService.getUsers(params);
      const responseData = response.data || response;

      setUsers(responseData.content || []);
      setTotalElements(responseData.totalElements || 0);
      setTotalPages(responseData.totalPages || 1);
      setHasNext(responseData.hasNext || false);
      setHasPrevious(responseData.hasPrevious || false);

      // Only update stats on initial load or if cardData is provided in response
      if (isInitialLoad || responseData.cardData) {
        if (responseData.cardData) {
          setStatsCardData({
            ...responseData.cardData,
            inActiveUsers: responseData.cardData.totalUsers - responseData.cardData.activeUsers
          });
        }
      }

    } catch (err) {
      setError(t('user.failedMessage'));
    } finally {
      setIsLoading(false);

      // Mark initial load as complete only once
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  };

  const stats = [
    {
      title: t('user.totalUsers'),
      value: statsCardData.totalUsers,
      icon: Users,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('user.activeUsers'),
      value: statsCardData.activeUsers,
      icon: ShieldCheck,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('user.inactiveUsers'),
      value: statsCardData.inActiveUsers,
      icon: User,
      iconBg: 'bg-yellow-50 dark:bg-yellow-900/20',
      iconColor: 'text-yellow-600',
    },
    {
      title: t('user.admins'),
      value: statsCardData.admins,
      icon: User,
      iconBg: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600',
    },
    {
      title: t('user.newThisMonth'),
      value: statsCardData.newThisMonth,
      icon: Mail,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
  ]

  const handleDeleteUser = async (userId: number) => {
    try {
      setIsDeletingUser(true)
      await UserService.deleteUser(userId)
      setUsers(prev => prev.filter(u => u.id !== userId))
      success(t('user.success'), t('user.successMessage'))
      loadUsers(true) // Reload to ensure consistency
    } catch (err: any) {
      const message = handleApiError(err)
      error(message)
    } finally {
      setIsDeletingUser(false)
      setUserToDelete(null)
    }
  }

  const handleDeleteClick = (user: any) => {
    setUserToDelete(user)
  }

  const handleDeleteConfirm = () => {
    if (userToDelete) {
      handleDeleteUser(userToDelete.id)
    }
  }

  const handleDeleteCancel = () => {
    setUserToDelete(null)
  }

  // Define options for the searchable select
  const roleTypeOptions = [
    { value: "all", label: t('user.allRoleTypes') },
    { value: "Platform Admin", label: t('user.platFormAdmin') },
    { value: "Tenant admin", label: t('user.tenantAdmin') },
    { value: "Tenant User", label: t('user.tenantUser') },
  ];

  return (
    <div className="min-h-screen to-muted/20">
      <div className="max-w-100 mx-auto space-y-6">
        <PageHeader
          title={t('user.title')}
          subtitle={t('user.subtitle')}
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
          ) : ( // No back button when form is open
            <Button onClick={() => handleSetParams('create')}
              variant="default"
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t('user.createUser')}
            </Button>
          )}
        </PageHeader>
        {/* Content Area */}
        {isLoading && isInitialLoad ? (
          // Show skeleton loader for entire content area during loading
          <MenuContentSkeletonLoader />
        ) : errors ? (
          <ErrorCard
            title={t('user.error')}
            message={errors}
            buttonText={t('common.tryAgain')}
            onAction={() => loadUsers(true)}
            Icon={Users}
          />
        ) : statsCardData.totalUsers === 0 && !isFormOpen ? (
          // Empty state when no users and not creating/editing
          <NoDataComponent
            icon={<Users size={52} />}
            title={t('user.noUsers')}
            description={t('user.noUsersDescription')}
            buttonText={t('user.createFirstUser')}
            buttonIcon={<Plus className="mr-2 h-4 w-4" />}
            onAction={() => handleSetParams('create')}
          />
        ) : statsCardData.totalUsers > 0 && !isFormOpen ? (
          // Show user listing when users exist and not creating/editing
          <>
            <div className="space-y-6">
              {/* Stats Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 gap-4">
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
                <div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder={t('user.searchPlaceholder')}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full sm:w-64"
                    />
                  </div>
                  {/* {searchWarning && (
                    <p className="text-xs text-red-500 mt-2">{searchWarning}</p>
                  )} */}
                </div>
                <div className="flex items-center gap-2">
                  <SearchableSelect
                    options={roleTypeOptions}
                    value={filterType}
                    onChange={(val) => { setFilterType(val); setCurrentPage(0); }}
                    placeholder={t('user.filterByType')}
                    className="w-[160px]"
                  />

                  <Select value={sort} onValueChange={(val) => { setSort(val); setCurrentPage(0); }}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder={t('user.sort')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">{t('user.sortAsc')}</SelectItem>
                      <SelectItem value="desc">{t('user.sortDesc')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* User Cards */}
              {isLoading && !isInitialLoad ? (
                <>
                  <CardListSkeleton />
                </>
              ) : (
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                  {users.length > 0 ? (
                    users.map((u, index) => (
                      <Card key={u.username + index} className="relative p-6">
                        {/* Actions - Top Right */}
                        <div className="absolute top-4 right-4 flex gap-2">
                          <Tooltip content="Edit" side="top">
                            <Edit
                              className="w-4 h-4 cursor-pointer text-blue-400 hover:text-blue-600 transition-colors"
                              onClick={() => {
                                handleSetParams('edit', u.id)
                              }}
                            />
                          </Tooltip>
                          <Tooltip content="Delete" side="top">
                            <Trash2
                              className="w-4 h-4 cursor-pointer text-red-400 hover:text-red-500 transition-colors"
                              onClick={() => handleDeleteClick(u)}
                            />
                          </Tooltip>
                        </div>

                        <CardContent className="flex flex-col space-y-4 text-left p-0 pt-2">
                          {/* Avatar + Name */}
                          <div className="grid grid-cols-[auto,1fr] gap-3 items-center">
                            {/* Avatar */}
                            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                              <User className="w-7 h-7 text-indigo-600" />
                            </div>
                            <div className="min-w-0">
                              {/* <h3 className="font-medium text-foreground tracking-tight pt-2">
                  {u.firstName} {u.lastName}
                </h3> */}
                              <ClippedText text={`${u.firstName} ${u.lastName}`} maxWidth="100%" className="font-medium text-foreground tracking-tight pt-2" />
                              <p className="text-sm text-muted-foreground font-light truncate">@{u.username}</p>
                            </div>
                          </div>

                          {/* Email */}
                          {/* <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-muted-foreground font-normal">
                              {u.email}
                            </span>
                          </div> */}
                          <EmailBanner value={u.email} icon={Mail} />
                          {/* Badges */}
                          <div className="flex gap-2">
                            <StatusBadge status={u.status} type="status" />
                            <Tooltip content={t('user.userRole')}><StatusBadge status={u.roleNames} type="userRole" /></Tooltip>
                          </div>


                          {/* Divider */}
                          <div className="my-4 h-px bg-gray-200 dark:bg-gray-700" />

                          {/* Details grid */}
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('user.userType')}</span>
                              <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                                {u.userType}
                              </span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('user.timezone')}</span>
                              <ClippedText text={u.timezone} maxWidth="100%" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('user.language')}</span>
                              <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">{u.language}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('user.createdAt')}</span>
                              <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                                {formatDate(u.createdAt)}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    // Show this when search/filter returns no users
                    <div className="col-span-full">
                      <NoDataAvailable />
                    </div>
                  )}
                </div>
              )}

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

        {/* User Creation Form */}
        {isCreatingUserFromUrl && (
          <UserCreationForm
            onUserCreated={() => {
              clearParams(); // unmount usercreationform after creation
              setCurrentPage(0); // reset to first page
              loadUsers(true); // reload users
            }}
            onCancel={clearParams}
            key={user?.id}
          />
        )}

        {/* Edit User Form */}
        {isEditingUserFromUrl && (
          <UserCreationForm
            onUserCreated={() => {
              clearParams(); // unmount form after update
              loadUsers(); // reload users
            }}
            onCancel={clearParams}
            editUser={selectedUser}
            isEditMode={true}
            userId={userId} // Pass userId for refresh scenarios
            key={user?.id}
          />
        )}

        {/* Delete User Modal */}
        <ConfirmModal
          isOpen={!!userToDelete}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          title={t('user.deleteConfirmationTitle')}
          message={t('user.deleteConfirmationMessage')}
          confirmText={t('user.delete')}
          cancelText={t('user.cancel')}
          isLoading={isDeletingUser}
          variant="danger"
        />
      </div>
    </div>
  )
}

export default UserManagement
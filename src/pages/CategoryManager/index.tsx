import React, { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Database,
  Plus,
  Settings,
  FolderTree,
  ArrowLeft,
  Clock,
  Search,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Users,
  ShieldCheck,
  BarChart3,
  Eye,
  Copy,
} from 'lucide-react';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import TenantReferenceDataService from '@/services/tenant-reference-data-service';
import { Button, Separator } from '@/components';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Tooltip } from '@/components';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { CategoryViewDrawer } from './CategoryViewDrawer';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import { CategoryCreationForm } from './CategoryCreationForm';
import type { TenantReferenceCategory } from '@/types/reference-data';
import { useAuthStore, useLanguageStore } from '@/store';
import { handleApiError } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import usePagination from '@/hooks/usePagination';
import { PaginationControls } from '@/components/ui/PaginationControls';
import { useUrlState } from '@/hooks/useUrlState';

import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import ClippedText from '@/components/common/ClippedText';
import { ErrorCard } from '@/components/common/ErrorCard';
import { PageHeader } from '@/components/common/PageHeader';
import { formatDate } from '@/utils/timeZoneUtils';

/**
 * Category Manager - Reference Data Category CRUD Operations
 * Part of Phase 6 Part A implementation
 */
export const CategoryManager: React.FC = () => {
  return (
    <Routes>
      <Route index element={<CategoryList />} />
      <Route path="new" element={<CategoryForm />} />
      <Route path=":id/edit" element={<CategoryForm />} />
      <Route
        path="*"
        element={
          <Navigate to="/tenant-portal/reference-data/categories" replace />
        }
      />
    </Routes>
  );
};

const CategoryCardSkeleton: React.FC = () => {
  return (
    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {Array(9)
        .fill(0)
        .map((_, index) => (
          <Card key={index} className="relative p-6">
            <div className="absolute right-4 top-4 flex gap-2">
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-4 w-4" />
            </div>
            <CardContent className="flex flex-col space-y-4 p-0 pt-2 text-left">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
};

const CategoryList: React.FC = () => {
  const { t } = useTranslation('modules');
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<TenantReferenceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<TenantReferenceCategory | null>(null);
  const [statsCardData, setStatsCardData] = useState({
    activeCount: 0,
    totalCount: 0,
    inActiveCount: 0,
    hierarchicalCount: 0,
  });
  const user = useAuthStore((state) => state.user);
  const { success, error: showError } = useToast();
  const { language } = useLanguageStore.getState();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortDirection, setSortDirection] = useState('asc');

  // Use the URL state hook for managing form visibility and category data
  const {
    action,
    id: categoryId,
    item: selectedCategory,
    isCreating: isCreatingCategoryFromUrl,
    isEditing: isEditingCategoryFromUrl,
    isViewing: isViewingCategoryFromUrl,
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(categories);

  // Computed states to determine form states
  const isCreatingCategory = isCreatingCategoryFromUrl;
  const isEditingCategory = isEditingCategoryFromUrl;
  const isViewingCategory = isViewingCategoryFromUrl;
  const isCopyingCategoryFromUrl = action === 'copy' && categoryId !== null;

  const [
    {
      currentPage,
      pageSize,
      totalElements,
      totalPages,
      hasNext,
      hasPrevious,
      totalHierarchicalCategories,
      activeCategory,
      totalInActiveCategory,
    },
    { goToPage, setPaginationData, setCurrentPage },
  ] = usePagination();

  const stats = [
    {
      title: t('category.totalFields'),
      value: statsCardData?.totalCount,
      icon: Database,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('category.hierarchicalFields'),
      value: statsCardData?.hierarchicalCount || 0,
      icon: FolderTree,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('category.activeFields'),
      value: statsCardData?.activeCount || 0,
      icon: ShieldCheck,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
    {
      title: t('category.inactiveFields'),
      value: statsCardData?.inActiveCount || 0,
      icon: BarChart3,
      iconBg: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600',
    },
  ];
  const removeCreateDynamicFormParam = () => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createCategory');
    setSearchParams(newSearchParams, { replace: true });
  };

  useEffect(() => {
    loadCategoriesData();
  }, [
    searchQuery,
    selectedStatus,
    currentPage,
    filterType,
    sortDirection,
    language,
  ]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== searchQuery) {
        setSearchQuery(search);
        goToPage(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search, searchQuery, goToPage]);


  useEffect(() => {
    // Set tenant ID when user changes
    if (user?.tenantId) {
      TenantReferenceDataService.setTenantId(user.tenantId);
    }
  }, [user?.tenantId]);


  useEffect(() => {
    if (currentPage !== 0) {
      goToPage(0);
    }
  }, [selectedStatus, filterType, sortDirection]);

  const loadCategoriesData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const tenantId = user?.tenantId ?? 0;

      // Ensure tenant ID is set
      TenantReferenceDataService.setTenantId(tenantId);
      const params: { [key: string]: any } = {
        search: searchQuery || undefined,
        page: currentPage,
        size: pageSize,
        useCache: false,
      };

      if (selectedStatus && selectedStatus !== 'all') {
        if (selectedStatus === 'archived') {
          // params.active = false;
          params.archived = true;
        } else if (selectedStatus === 'true') {
          params.active = true;
        } else if (selectedStatus === 'false') {
          params.active = false;
          // params.archived = false;
        }
      }

      if (filterType !== 'all') {
        params.hierarchical = filterType === 'hierarchical';
      }

      if (sortDirection) {
        params.sortDir = sortDirection.toUpperCase();
      }

      const response = await TenantReferenceDataService.getCategories(params);

      // Handle response structure - check if response has nested data or is direct
      const responseData = response.data || response;

      setCategories(responseData.content || []);
      setStatsCardData(responseData.cardData);
      setPaginationData({
        totalElements: responseData.totalElements || 0,
        totalPages: responseData.totalPages || 1,
        hasNext: responseData.hasNext || false,
        hasPrevious: responseData.hasPrevious || false,
        totalHierarchicalCategories:
          responseData.totalHierarchicalCategories || 0,
        activeCategory: responseData.activeCategory || 0,
        totalInActiveCategory: responseData.totalInActiveCategory || 0,
      });
    } catch (err: any) {
      const errorMessage = handleApiError(err) || t('category.failed');
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    try {
      setIsDeletingCategory(true);

      const tenantId = user?.tenantId ?? 0;

      // Ensure tenant ID is set
      TenantReferenceDataService.setTenantId(tenantId);

      // Call the delete API
      await TenantReferenceDataService.deleteCategory(categoryId);

      // Update local state
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      success(t('category.success'), t('category.deleteSuccess'));

      // Reload categories to ensure consistency
      await loadCategoriesData();
    } catch (err: any) {
      const errorMessage = handleApiError(err) || t('category.failed');
      showError(errorMessage);
    } finally {
      setIsDeletingCategory(false);
      setCategoryToDelete(null);
    }
  };

  const handleDeleteClick = (category: TenantReferenceCategory) => {
    setCategoryToDelete(category);
  };

  const handleDeleteConfirm = () => {
    if (categoryToDelete) {
      handleDeleteCategory(categoryToDelete.id);
    }
  };

  const handleDeleteCancel = () => {
    setCategoryToDelete(null);
  };

  // Define options for the searchable selects
  const statusOptions = [
    { value: "all", label: t('category.allStatus') },
    { value: "true", label: t('category.active') },
    { value: "false", label: t('category.deleted') },
    { value: "archived", label: t('category.archived', 'Archived') },
  ];

  const filterTypeOptions = [
    { value: "all", label: t('category.allTypes') },
    { value: "hierarchical", label: t('category.hierarchical') },
    { value: "flat", label: t('category.flat') },
  ];

  const isFiltered =
    searchQuery ||
    (selectedStatus && selectedStatus !== 'all') ||
    (filterType && filterType !== 'all');

  return (
    <div className="min-h-screen to-muted/20">
      <div className="mx-auto max-w-100 space-y-6">

        <PageHeader
          title={t('category.title')}
          subtitle={t('category.subtitle')}
        >
          {isFormOpen ? (
            <Button
              variant="ghost"
              onClick={clearParams}
              className="group h-auto p-0 hover:bg-transparent"
            >
              <div className="flex items-center gap-1">
                <GradientArrowLeft className="h-6 w-6" />
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                  {t('label.back')}
                </span>
              </div>
            </Button>
          ) : !error ? (
            <Button
              onClick={() => handleSetParams('create')}
              className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
            >
              <div className="flex items-center gap-1">
                <Plus className="mr-2 h-4 w-4" />
                {t('category.createField')}
              </div>
            </Button>
          ) : null}
        </PageHeader>

        {/* Content Area */}
        {isLoading && isInitialLoad ? (
          // Show skeleton loader for entire content area during loading
          <div className="space-y-6">
            {/* Stats Section Skeleton */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array(4)
                .fill(0)
                .map((_, idx) => (
                  <Card key={idx} className="p-3">
                    <div className="flex h-20 items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-lg" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-5 w-12" />
                      </div>
                    </div>
                  </Card>
                ))}
            </div>

            {/* Controls Skeleton */}
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-10 w-64" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-10 w-[160px]" />
                <Skeleton className="h-10 w-[140px]" />
              </div>
            </div>

            <CategoryCardSkeleton />

            {/* Pagination Skeleton */}
            <div className="mt-8 flex items-center justify-end gap-1">
              <Skeleton className="h-8 w-8" />
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-8 w-8 rounded-full" />
                ))}
              <Skeleton className="h-8 w-8" />
            </div>

            {/* Pagination Info Skeleton */}
            <div className="mt-2 flex justify-end text-sm">
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        ) : error ? (
          // Show error state
          <ErrorCard
            title={t('category.error')}
            message={error}
            buttonText={t('category.tryAgain')}
            onAction={loadCategoriesData}
            Icon={Database}
          />
        ) : totalElements === 0 && !isFiltered && !isFormOpen && !isLoading ? (
          // Show empty state when no categories and not creating
          <div className="pt-16">
            <Card className="rounded-2xl pb-8 pt-5 shadow-2xl">
              <CardHeader className="space-y-4 border-none text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center text-primary">
                  <Database size={52} />
                </div>

                <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300">
                  {t('category.noCategories')}
                </CardTitle>

                <CardDescription className="mx-auto max-w-md tracking-wide text-gray-500 dark:text-gray-400">
                  {t('category.noCategoriesDescription')}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex justify-center">
                {!error ? (
                  <Button
                    onClick={() => handleSetParams('create')}
                    className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {t('category.createFirstField')}
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          </div>
        ) : !isFormOpen ? (
          // Main content view
          <>
            <div className="mt-6 space-y-6">
              {/* Stats Section */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
                {stats.map((stat, idx) => (
                  <Card key={idx} className="p-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${stat.iconBg}`}
                      >
                        <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-400">
                          {stat.title}
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                          {stat.value}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              {/* Controls */}
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t('category.searchPlaceholder')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:w-64"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <SearchableSelect
                    options={statusOptions}
                    value={selectedStatus}
                    onChange={setSelectedStatus}
                    placeholder={t('category.allStatus')}
                    className="w-[160px]"
                  />

                  <SearchableSelect
                    options={filterTypeOptions}
                    value={filterType}
                    onChange={setFilterType}
                    placeholder={t('category.allTypes')}
                    className="w-[160px]"
                  />

                  <Select
                    value={sortDirection}
                    onValueChange={setSortDirection}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder={t('tenant.sort')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">{t('tenant.sortAsc')}</SelectItem>
                      <SelectItem value="desc">
                        {t('tenant.sortDesc')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Category Cards / No Data / Skeleton */}
              {isLoading && !isInitialLoad ? (
                <CategoryCardSkeleton />
              ) : categories.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                  {categories.map((category, index) => (
                    <Card
                      key={category.categoryKey + index}
                      className="relative p-6"
                    >
                      <div className="absolute right-4 top-4 flex gap-2">
                        <Tooltip content={t('common.view')} side="top">
                          <Eye
                            className="h-4 w-4 cursor-pointer text-green-400 transition-colors hover:text-green-800"
                            onClick={() => {
                              handleSetParams('view', category.id);

                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          />
                        </Tooltip>
                        <Tooltip content={t('category.copy')} side="top">
                          <Copy
                            className="h-4 w-4 cursor-pointer text-yellow-500 transition-colors hover:text-yellow-700"
                            onClick={() => {
                              handleSetParams('copy', category.id);

                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          />
                        </Tooltip>
                        {(category as any).edit && (
                          <>
                            <Tooltip content={t('common.edit')} side="top">
                              <Edit
                                className="h-4 w-4 cursor-pointer text-blue-400 transition-colors hover:text-blue-800"
                                onClick={() => {
                                  handleSetParams('edit', category.id);

                                  window.scrollTo({
                                    top: 0,
                                    behavior: 'smooth',
                                  });
                                }}
                              />
                            </Tooltip>
                            <Tooltip content={t('common.delete')} side="top">
                              <Trash2
                                className="h-4 w-4 cursor-pointer text-red-400 transition-colors hover:text-red-800"
                                onClick={() => handleDeleteClick(category)}
                              />
                            </Tooltip>
                          </>
                        )}
                      </div>

                      <CardContent className="flex flex-col space-y-4 p-0 pt-3 text-left">
                        <div className="flex items-center gap-3">
                          {category.hierarchical ? (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
                              <FolderTree className="h-5 w-5 text-green-500" />
                            </div>
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
                              <Database className="h-5 w-5 text-blue-500" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-medium tracking-tight text-foreground">
                              {category.displayName || category.categoryName}
                            </h3>
                            {category.fieldType && (
                              <p className="text-sm font-light text-muted-foreground">
                                {category.fieldType.charAt(0).toUpperCase() + category.fieldType.slice(1).toLowerCase()}
                              </p>
                            )}
                          </div>
                        </div>
                        <Separator />
                        <div className="mt-2 grid grid-cols-[1fr_auto] gap-3 text-xs">
                          {/* <div className="flex items-center justify-start gap-1">
                            <span className="font-medium text-gray-500">
                              {t('category.key')}:
                            </span>
                            <ClippedText
                              text={category.categoryKey}
                              className="font-normal text-muted-foreground"
                            />
                          </div> */}
                          <div className="flex items-center justify-start gap-1">
                            <span className="font-medium text-gray-500">
                              {t('category.created')}:
                            </span>
                            <span className="font-normal text-muted-foreground">
                              {formatDate(category.createdAt)}
                            </span>
                          </div>
                          <div className="flex justify-end gap-2">
                            <StatusBadge
                              status={
                                (category as any).archived
                                  ? 'ARCHIVED'
                                  : category.active
                                    ? 'ACTIVE'
                                    : 'INACTIVE'
                              }
                              type="status"
                            />
                            {category.hierarchical && (
                              <Badge
                                variant="outline"
                                className="border-purple-200 bg-purple-100 font-normal text-purple-800 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
                              >
                                {t('category.hierarchical')}
                              </Badge>
                            )}
                            {!category.hierarchical && (
                              <Badge
                                variant="outline"
                                className="border-blue-200 bg-blue-100 font-normal text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                              >
                                {t('category.flat')}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <NoDataAvailable />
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
            </div>
          </>
        ) : null}

        {/* Create Category Form */}
        {isCreatingCategory && (
          <CategoryCreationForm
            onCategoryCreated={() => {
              clearParams(); // unmount form after creation
              goToPage(0); // reset to first page
              loadCategoriesData(); // reload categories
            }}
            onCancel={clearParams} // Clear URL params when cancelling
            initialExpanded={true}
          />
        )}

        {/* Edit Category Form */}
        {isEditingCategory && categoryId && (
          <CategoryCreationForm
            key={categoryId}
            onCategoryCreated={() => {
              clearParams(); // Clear URL params after editing
              loadCategoriesData(); // reload categories
            }}
            onCancel={clearParams} // Clear URL params when cancelling
            initialExpanded={true}
            categoryId={parseInt(categoryId)}
            isEditMode={true}
          />
        )}

        {/* View Category Drawer */}
        {isViewingCategory && categoryId && (
          <CategoryViewDrawer
            isOpen={isViewingCategory}
            onClose={() => {
              clearParams();
            }}
            categoryId={parseInt(categoryId)}
          />
        )}

        {/* Copy Category Form from URL State */}
        {isCopyingCategoryFromUrl && categoryId && (
          <CategoryCreationForm
            onCategoryCreated={() => {
              clearParams(); // Clear URL params after creation
              loadCategoriesData(); // reload categories
            }}
            onCancel={clearParams}
            initialExpanded={true}
            categoryId={parseInt(categoryId)}
            isEditMode={true}
            isCopyMode={true}
          />
        )}

        {/* Delete Category Modal */}
        <ConfirmModal
          isOpen={!!categoryToDelete}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          title={t('category.deleteConfirmationTitle')}
          message={t('category.deleteConfirmationMessage')}
          confirmText={t('category.delete')}
          cancelText={t('category.cancel')}
          isLoading={isDeletingCategory}
          variant="danger"
        />
      </div>
    </div>
  );
};

const CategoryForm: React.FC = () => {
  const { t } = useTranslation('modules');

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <Link
          to="/tenant-portal/reference-data/categories"
          className="mr-4 inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          {t('category.back')}
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-8 shadow">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">
            {t('category.new')}
          </h2>
          <div className="flex items-center text-amber-600">
            <Clock className="mr-2 h-5 w-5" />
            <span className="text-sm font-medium">
              {t('category.comingSoon')}
            </span>
          </div>
        </div>
        <div className="py-12 text-center">
          <Settings className="mx-auto mb-4 h-16 w-16 text-gray-400" />
          <h3 className="mb-2 text-lg font-medium text-foreground">
            {t('category.formTitle')}
          </h3>
          <p className="mb-4 text-gray-600">{t('category.formDescription')}</p>
          <ul className="mx-auto max-w-md space-y-2 text-left text-sm text-gray-600">
            <li>• {t('category.formFeature1')}</li>
            <li>• {t('category.formFeature2')}</li>
            <li>• {t('category.formFeature3')}</li>
            <li>• {t('category.formFeature4')}</li>
            <li>• {t('category.formFeature5')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;

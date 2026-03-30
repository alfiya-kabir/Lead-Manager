/**
 * Templates Management Page
 * Template CRUD operations for platform administrators
 */

import { useState, useEffect } from 'react';
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Upload,
  FileText,
  Loader2,
  Database,
  ChevronLeft,
  ChevronRight,
  Search,
  Copy,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Tooltip,
  Skeleton,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import { Badge } from '@/components/ui';
import { TemplateManagementService } from '@/services/template-management-service';
import type { TemplateResponse, TemplateSearchRequest } from '../../types';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TemplateCreationForm from './TemplateCreationForm';
import usePagination from '@/hooks/usePagination';
import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/contexts/ToastContext';
import { handleApiError, type ApiError } from '@/lib/api-client';
import ClippedText from '@/components/common/ClippedText';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/common/PageHeader';
import { PaginationControls } from '@/components/ui/PaginationControls';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { useUrlState } from '@/hooks/useUrlState';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { formatDate } from '@/utils/timeZoneUtils';
import MenuContentLoader from '@/components/common/MenuContentSkeletonLoader';

export const TemplatesManagement = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('modules');
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { success, error: showError } = useToast();
  const [isDeletingTemplate, setIsDeletingTemplate] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<TemplateResponse | null>(null);
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [industries, setIndustries] = useState<string[]>([]);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [statsCardData, setStatsCardData] = useState({
    platformTemplates: 0,
    activeCounts: 0,
    draftCounts: 0,
    totalCount: 0,
  });

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    action,
    id: templateId,
    item: selectedTemplate,
    isCreating: isCreatingTemplateFromUrl,
    isEditing: isEditingTemplateFromUrl,
    isViewing: isViewingTemplateFromUrl,
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(templates);

  useEffect(() => {
    if (!isFormOpen) {
      setIsPreviewing(false);
    }
  }, [isFormOpen]);

  // Computed states:
  const isCreatingTemplate = isCreatingTemplateFromUrl;
  const isEditingTemplate = isEditingTemplateFromUrl;
  const isViewingTemplate = isViewingTemplateFromUrl;
  const isCopyingTemplate = action === 'copy' && templateId !== null;

  const removeTemplateCreationFormParam = () => {
    // Remove the createTemplate parameter from the URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createTemplate');
    setSearchParams(newSearchParams, { replace: true });
  }

  const [{ currentPage, pageSize, totalElements, totalPages, hasNext, hasPrevious }, { goToPage, setPaginationData }] = usePagination();

  const handleBack = () => {
    if (isPreviewing) {
      setIsPreviewing(false);
      return;
    }
    clearParams();
  };

  useEffect(() => {
    const fetchIndustries = async () => {
      const industryData = await TemplateManagementService.getIndustryCategories();
      setIndustries(industryData);
    };
    fetchIndustries();
  }, []);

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
    loadTemplates();
  }, [currentPage, searchQuery, sortDirection, selectedStatus, selectedIndustry]);

  useEffect(() => {
    // Check URL parameters on mount and when location changes
    if (searchParams.get('createTemplate') === 'true') {
      handleSetParams('create');
    }
  }, [searchParams, handleSetParams]);

  useEffect(() => {
    if (currentPage !== 0) {
      goToPage(0);
    }
  }, [selectedStatus, selectedIndustry, sortDirection, searchQuery]);

  const loadTemplates = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const searchParams: { [key: string]: any } = {
        page: currentPage,
        size: pageSize,
      };

      if (searchQuery) {
        searchParams.search = searchQuery;
      }
      if (selectedStatus !== 'all') {
        searchParams.status = selectedStatus;
      }
      if (selectedIndustry !== 'all') {
        searchParams.industry = selectedIndustry;
      }
      if (sortDirection) {
        searchParams.sortDir = sortDirection.toUpperCase();
      }

      const response = await TemplateManagementService.getTemplates(searchParams as TemplateSearchRequest);
      setTemplates((response.content ?? []) as any);
      setStatsCardData(response.cardData ?? {
        platformTemplates: 0,
        activeCounts: 0,
        draftCounts: 0,
        totalCount: 0,
      });
      setPaginationData({
        totalElements: (response as any).totalElements ?? 0,
        totalPages: (response as any).totalPages ?? 1,
        hasNext: (response as any).hasNext ?? false,
        hasPrevious: (response as any).hasPrevious ?? false,
      });
    } catch (err) {
      setError('Failed to load templates. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (template: TemplateResponse) => {
    setTemplateToDelete(template);
  };

  const handleDeleteConfirm = () => {
    if (templateToDelete) {
      handleDeleteTemplate(templateToDelete.id);
    }
  };

  const handleDeleteCancel = () => {
    setTemplateToDelete(null);
  };

  const handleDeleteTemplate = async (id: number) => {
    try {
      setIsDeletingTemplate(true);
      await TemplateManagementService.deleteTemplate(id);
      success('Success', 'Template deleted successfully');
      await loadTemplates();
    } catch (err: any) {
      const errorMessage = handleApiError(err as ApiError) || 'Failed to delete template. Please try again.';
      showError(errorMessage);
    } finally {
      setIsDeletingTemplate(false);
      setTemplateToDelete(null);
    }
  };

  const handleDeployTemplate = async (id: number) => {
    if (window.confirm('Deploy this template to all assigned tenants?')) {
      try {
        await TemplateManagementService.deployTemplate({
          templateId: id,
          deployToAll: true,
        });
        setTemplates((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                ...t,
                status: 'deployed',
                deployedAt: new Date().toISOString(),
              }
              : t
          )
        );
        success('Success', 'Template deployed successfully');
      } catch (err: any) {
        const errorMessage = handleApiError(err as ApiError) || 'Failed to deploy template. Please try again.';
        showError(errorMessage);
      }
    }
  };

  // const isFormOpen = isCreatingTemplate || isEditingTemplate || isViewingTemplate || isCopyingTemplate;

  const stats = [
    {
      title: t('template.total'),
      value: statsCardData.totalCount,
      icon: FileText,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('template.platform'),
      value: statsCardData.platformTemplates,
      icon: FileText,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
    {
      title: t('template.active'),
      value: statsCardData.activeCounts,
      icon: FileText,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('template.draft'),
      value: statsCardData.draftCounts,
      icon: FileText,
      iconBg: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600',
    },
  ];

  // Define options for the searchable select
  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "DEPLOYED", label: "Deployed" },
    { value: "DRAFT", label: "Draft" },
    { value: "ARCHIVED", label: "Archived" },
    { value: "DELETED", label: "Deleted" },
  ];

  // Create industry options dynamically from the industries array
  const industryOptions = [
    { value: "all", label: t('template.allIndustries') },
    ...industries.map((industry) => ({
      value: industry.toLowerCase().replace(/\s+/g, '-'),
      label: industry
    }))
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('template.title')}
        subtitle={t('template.subtitle')}
      >
        {isFormOpen ? (
          <Button
            variant="ghost"
            onClick={handleBack}
            className="group p-0 h-auto hover:bg-transparent"
          >
            <div className="flex items-center gap-1">
              <GradientArrowLeft className="h-6 w-6" />
              <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
                {t('label.back')}
              </span>
            </div>
          </Button>
        ) : (
          <Button
            onClick={() => handleSetParams('create')}
            className="bg-gradient-to-r from-blue-500 to-purple-600
                     hover:from-blue-600 hover:to-purple-700
                     text-white font-medium rounded-md
                     px-6 py-3 shadow-md hover:shadow-lg"
          >
            <div className="flex items-center gap-1">
              <Plus className="mr-2 h-4 w-4" />
              {t('template.create')}
            </div>
          </Button>
        )}
      </PageHeader>

      {isCreatingTemplate && (
        <TemplateCreationForm
          onTemplateCreated={() => {
            clearParams();
            loadTemplates();
          }}
          initialExpanded={true}
          onCancel={clearParams}
          isPreviewing={isPreviewing}
          setIsPreviewing={setIsPreviewing}
        />
      )}

      {isEditingTemplate && templateId && (
        <TemplateCreationForm
          key={templateId}
          onTemplateCreated={() => {
            clearParams();
            loadTemplates();
          }}
          initialExpanded={true}
          templateId={parseInt(templateId)}
          isEditMode={true}
          onCancel={clearParams}
          isPreviewing={isPreviewing}
          setIsPreviewing={setIsPreviewing}
        />
      )}

      {isViewingTemplate && templateId && (
        <TemplateCreationForm
          key={templateId}
          onTemplateCreated={() => {
            clearParams();
          }}
          initialExpanded={true}
          templateId={parseInt(templateId)}
          isViewMode={true}
          onCancel={clearParams}
          isPreviewing={isPreviewing}
          setIsPreviewing={setIsPreviewing}
        />
      )}

      {isCopyingTemplate && templateId && (
        <TemplateCreationForm
          key={templateId}
          onTemplateCreated={() => {
            clearParams();
            loadTemplates();
          }}
          initialExpanded={true}
          templateId={parseInt(templateId)}
          isEditMode={true}
          isCopyMode={true}
          onCancel={clearParams}
          isPreviewing={isPreviewing}
          setIsPreviewing={setIsPreviewing}
        />
      )}

      {!isFormOpen && (
        <>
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
                    <div className="text-sm text-gray-400">{stat.title}</div>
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
                placeholder={t('template.searchPlaceholder')}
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
                placeholder={t('template.filterByStatus')}
                className="w-[160px]"
              />

              <SearchableSelect
                options={industryOptions}
                value={selectedIndustry}
                onChange={setSelectedIndustry}
                placeholder={t('template.filterByIndustry')}
                className="w-[160px]"
              />

              <Select value={sortDirection} onValueChange={setSortDirection}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder={t('template.sort')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">{t('template.sortAsc')}</SelectItem>
                  <SelectItem value="desc">{t('template.sortDesc')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <MenuContentLoader/>
            </div>
          ) : error ? (
            <div className="pt-16">
              <Card className="rounded-2xl pb-8 pt-5 shadow-2xl">
                <CardHeader className="space-y-4 border-none text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center text-red-500">
                    <Database size={52} />
                  </div>
                  <CardTitle className="text-lg font-medium text-red-600">
                    {t('template.error')}
                  </CardTitle>
                  <CardDescription className="mx-auto max-w-md tracking-wide text-red-500">
                    {error}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <Button
                    onClick={loadTemplates}
                    className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
                  >
                    {t('template.tryAgain')}
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : totalElements === 0 ? (
            <NoDataAvailable />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {templates.map((template, index) => (
                  <Card
                    key={`template-${template.id}-${index}`}
                    className="relative p-6"
                  >
                    <div className="absolute right-4 top-4 flex gap-2">
                      <Tooltip content="View" side="top">
                        <Eye className="h-4 w-4 cursor-pointer text-green-400 transition-colors hover:text-green-800"
                          onClick={() => handleSetParams('view', template.id)} />
                      </Tooltip>
                      <Tooltip content="Copy" side="top">
                        <Copy
                          className="h-4 w-4 cursor-pointer text-yellow-500 transition-colors hover:text-yellow-700"
                          onClick={() => handleSetParams('copy', template.id)}
                        />
                      </Tooltip>
                      {template.edit && (
                        <>
                          <Tooltip content="Edit" side="top">
                            <Edit
                              className="h-4 w-4 cursor-pointer text-blue-400 transition-colors hover:text-blue-800"
                              onClick={() => handleSetParams('edit', template.id)}
                            />
                          </Tooltip>
                          <Tooltip content="Delete" side="top">
                            <Trash2
                              className="h-4 w-4 cursor-pointer text-red-400 transition-colors hover:text-red-800"
                              onClick={() => handleDeleteClick(template)}
                            />
                          </Tooltip>
                        </>
                      )}
                    </div>

                    <CardContent className="flex flex-col space-y-4 text-left p-0 pt-2">
                      <div className="grid grid-cols-[auto,1fr] items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                          <FileText className="h-7 w-7 text-blue-500" />
                        </div>
                        <div className="space-y-0.5 flex flex-col justify-center min-w-0">
                          <h3 className="font-medium tracking-tight text-foreground pt-2">
                            {template.name}
                          </h3>
                          <p className="text-sm font-light text-muted-foreground">
                            v{template.version}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <StatusBadge status={template.status} type="status" />
                        <Tooltip
                          content="Industry"
                          side="top"
                          className="px-2 py-1 text-center text-xs"
                        >
                          <StatusBadge
                            status={template.industry.replace('-', ' ')}
                            type="industry"
                          />
                        </Tooltip>
                      </div>

                      <div className="my-4 h-px bg-gray-200 dark:bg-gray-700" />
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('template.managedBy')}</span>
                          <ClippedText text={template.managedBy} maxWidth="100%" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('template.createdBy')}</span>
                          <ClippedText text={template.createdUnder} maxWidth="100%" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('template.createdAt')}</span>
                          <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                            {formatDate(template.createdAt)}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">{t('template.category')}</span>
                          <ClippedText text={template.category} maxWidth="100%" className="font-bold text-gray-600 dark:text-gray-400 text-sm" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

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
      <ConfirmModal
        isOpen={!!templateToDelete}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title={t('template.deleteConfirmationTitle')}
        message={t('template.deleteConfirmationMessage')}
        confirmText={t('template.delete')}
        cancelText={t('template.cancel')}
        isLoading={isDeletingTemplate}
        variant="danger"
      />
    </div>
  );
};

export default TemplatesManagement;

import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Users,
  User,
  Target,
  Building2,
} from 'lucide-react';
import ContactService from '@/services/contact-service';
import { Button } from '@/components';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/contexts/ToastContext';
import type { Contact, ValidationResponse, bulkUploadStep } from '@/types/contact-types';
import { useAuthStore, useLanguageStore } from '@/store';
import { handleApiError } from '@/lib/api-client';
import usePagination from '@/hooks/usePagination';
import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import { ErrorCard } from '@/components/common/ErrorCard';
import MenuContentLoader from '@/components/common/MenuContentSkeletonLoader';
import { ContactCardSkeleton } from '@/components/common/ContactCardSkeleton';
import { handleDownloadTemplate as downloadTemplateUtil, useTemplateDownloadState } from '@/utils/file-utils';
import { FileUploadField } from '@/components/ui/FileUploadField';
import { PaginationControls } from '@/components/ui/PaginationControls';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { ContactCreationForm } from './ContactCreationForm';
import { ContactView } from './ContactView';
import { DownloadDropdown } from '@/components/common/DownloadDropdown';
import { ContactCard } from './components/ContactCard';
import { ContactFilters } from './components/ContactFilters';
import StatCardsGrid from '@/components/common/StatCardsGrid';
import { PageHeader } from '@/components/common/PageHeader';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { useUrlState } from '@/hooks/useUrlState';

export const Contacts: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ContactList />} />
    </Routes>
  );
};

const ContactList: React.FC = () => {
  const { t } = useTranslation('modules');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDeletingContact, setIsDeletingContact] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [openDropdownContactId, setOpenDropdownContactId] = useState<number | null>(null);
  const [cardData, setCardData] = useState<{
    activeCount: number;
    totalCount: number;
    inactiveCount: number;
    partnerCount: number;
    customerCount: number;
    prospectCount: number;
  } | null>(null);
  const user = useAuthStore((state) => state.user);
  const { success, error: showError } = useToast();
  const { language } = useLanguageStore.getState();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Use the URL state hook for managing form visibility and contact data
  const {
    action,
    id: contactId,
    item: selectedContact,
    isCreating: isCreatingContactFromUrl,
    isEditing: isEditingContactFromUrl,
    isViewing: isViewingContactFromUrl,
    isFormOpen,
    setAction: handleSetParams,
    clearAction: clearParams
  } = useUrlState(contacts);

  // Computed states to determine form states
  const isCreatingContact = isCreatingContactFromUrl;
  const isEditingContact = isEditingContactFromUrl;
  const isViewingContact = isViewingContactFromUrl;


  // const removeCreateContactParam = () => {
  //   const newSearchParams = new URLSearchParams(searchParams);
  //   newSearchParams.delete('createContact');
  //   setSearchParams(newSearchParams, { replace: true });
  // };

  const [sortDirection, setSortDirection] = useState('asc');
  const isDownloadingTemplate = useTemplateDownloadState(); // Using centralized loading state

  const [
    { currentPage, pageSize, totalElements, totalPages, hasNext, hasPrevious },
    { goToPage, setPaginationData },
  ] = usePagination(7); // Set default page size to 7 items

  // New state for new UI
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isBulkUploading, setIsBulkUploading] = useState(false);

  const isFiltered = searchQuery || activeTab !== 'all';
  // New states for bulk upload handling
  const [bulkUploadBatchNumber, setBulkUploadBatchNumber] = useState<string | null>(null);
  const [isPollingUpload, setIsPollingUpload] = useState(false);
  const [bulkUploadFileType, setBulkUploadFileType] = useState<'EXCEL' | 'CSV' | null>(null);
  const [uploadValidationResponse, setUploadValidationResponse] = useState<ValidationResponse | null>(null);
  const [bulkUploadStep, setBulkUploadStep] = useState<bulkUploadStep>('initial');
  const [pollingError, setPollingError] = useState<string | null>(null);

  const currentContacts = contacts;

  // Define stats here inside the component
  const stats = [
    {
      title: t('contacts.totalContacts', 'Total Contacts'),
      value: cardData?.totalCount ?? 0,
      icon: Users,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('contacts.customers', 'Customers'),
      value: cardData?.customerCount ?? 0,
      icon: User,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('contacts.prospects', 'Prospects'),
      value: cardData?.prospectCount ?? 0,
      icon: Target,
      iconBg: 'bg-purple-50 dark:bg-purple-900/20',
      iconColor: 'text-purple-600',
    },
    {
      title: t('contacts.partners', 'Partners'),
      value: cardData?.partnerCount ?? 0,
      icon: Building2,
      iconBg: 'bg-orange-50 dark:bg-orange-900/20',
      iconColor: 'text-orange-600',
    },
  ];

  useEffect(() => {
    loadContactsData();
  }, [
    searchQuery,
    currentPage,
    sortDirection,
    language,
    activeTab,
  ]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== searchQuery) {
        setSearchQuery(searchTerm);
        goToPage(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, searchQuery, goToPage]);


  useEffect(() => {
    if (currentPage !== 0) {
      goToPage(0);
    }
  }, [sortDirection, activeTab]);

  useEffect(() => {
    if (searchParams.get('createContact') === 'true') {
      handleSetParams('create');
    }
  }, [searchParams, handleSetParams]);

  const loadContactsData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params: { [key: string]: any } = {
        search: searchQuery || undefined,
        page: currentPage,
        size: pageSize,
        sortDir: sortDirection.toUpperCase(),
      };

      // Handle tab filters
      if (activeTab === 'customers') {
        params.userType = 'customer';
      } else if (activeTab === 'prospects') {
        params.userType = 'prospects';
      } else if (activeTab === 'partners') {
        params.userType = 'partner';
      } else if (activeTab === 'others') {
        params.userType = 'others';
      } else if (activeTab === 'all') {
        // For 'all' tab, don't apply any specific userType filter
      }

      const responseData = await ContactService.getContacts(params);

      setContacts(responseData.content || []);
      setCardData(responseData.cardData || null);

      setPaginationData({
        totalElements: responseData.totalElements || 0,
        totalPages: responseData.totalPages || 1,
        hasNext: responseData.hasNext || false,
        hasPrevious: responseData.hasPrevious || false,
      });
    } catch (err: any) {
      const errorMessage =
        handleApiError(err) || t('contacts.failed', 'Failed to load contacts');
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  };

  const handleDeleteContact = async (contactId: number) => {
    try {
      setIsDeletingContact(true);
      await ContactService.deleteContact(contactId);
      success(
        t('contacts.success', 'Success'),
        t('contacts.deleteSuccess', 'Contact deleted successfully')
      );
      await loadContactsData();
    } catch (err: any) {
      const errorMessage =
        handleApiError(err) || t('contacts.failed', 'Failed to delete contact');
      showError(errorMessage);
    } finally {
      setIsDeletingContact(false);
      setContactToDelete(null);
    }
  };

  const handleDeleteClick = (contact: Contact) => {
    setContactToDelete(contact);
  };

  const handleDeleteConfirm = () => {
    if (contactToDelete) {
      handleDeleteContact(contactToDelete.id);
    }
  };

  const handleDeleteCancel = () => {
    setContactToDelete(null);
  };

  const handleView = (contact: Contact) => {
    handleSetParams('view', contact.id);
  };

  const handleEdit = (contact: Contact) => {
    handleSetParams('edit', contact.id);
  };

  const handleDownloadTemplate = async (fileType: 'EXCEL' | 'CSV') => {
    await downloadTemplateUtil(ContactService.downloadTemplate, [fileType], success, showError);
  };

  const handleBulkUploadSuccess = () => {
    setIsBulkUploading(false);
    setBulkUploadBatchNumber(null);
    setIsPollingUpload(false);
    setBulkUploadFileType(null);
    setUploadValidationResponse(null);
    // Clear localStorage when upload is confirmed/saved
    localStorage.removeItem('bulkUploadBatchNumber');
    localStorage.removeItem('bulkUploadFileType');
    localStorage.removeItem('bulkUploadStep');
    loadContactsData();
  };

  const handleBulkUploadCancel = () => {
  setIsBulkUploading(false);
  setBulkUploadBatchNumber(null);
  setIsPollingUpload(false);
  setBulkUploadFileType(null);
  setUploadValidationResponse(null);
  setPollingError(null);
  setBulkUploadStep('initial');
  
  // Clear ALL localStorage items
  localStorage.removeItem('bulkUploadBatchNumber');
  localStorage.removeItem('bulkUploadFileType');
  localStorage.removeItem('bulkUploadStep');
  };

  const handleBatchNumberReceived = useCallback((batchNumber: string, fileType: 'EXCEL' | 'CSV') => {
  setBulkUploadBatchNumber(batchNumber);
  setBulkUploadFileType(fileType);
  setIsPollingUpload(true);
  setPollingError(null); // Clear any previous errors
  setBulkUploadStep('polling'); // Set step to polling
  
  // Store all relevant data in localStorage
  localStorage.setItem('bulkUploadBatchNumber', batchNumber);
  localStorage.setItem('bulkUploadFileType', fileType);
  localStorage.setItem('bulkUploadStep', 'polling');
  }, []);

  const handleValidationComplete = useCallback((report: ValidationResponse) => {
    setUploadValidationResponse(report);
    setIsPollingUpload(false);
    setBulkUploadStep('validationResult');
    // We don't clear localStorage here because the user might still want to see the validation results
    // or might choose to save the upload, which happens in the FileUploadField component
  }, []);

  // Check for existing upload in localStorage on component mount to resume polling
  useEffect(() => {
    const storedBatchNumber = localStorage.getItem('bulkUploadBatchNumber');
    const storedFileType = localStorage.getItem('bulkUploadFileType');
    const storedStep = localStorage.getItem('bulkUploadStep');

    // ONLY restore if user is already in bulk upload mode OR if they're coming back after a page refresh
    // Check if there's a valid stored state AND it's not the initial page load
    if (storedBatchNumber && storedFileType && storedStep && !isInitialLoad) {
      // Resume the upload process
      setBulkUploadBatchNumber(storedBatchNumber);
      setBulkUploadFileType(storedFileType as 'EXCEL' | 'CSV');
      setBulkUploadStep(storedStep as bulkUploadStep);
      setIsBulkUploading(true); // Ensure bulk upload view is shown
      
      // Only start polling if step is 'polling'
      if (storedStep === 'polling') {
        setIsPollingUpload(true);
      } else if (storedStep === 'validationResult') {
        // If validation was already complete, fetch the report again
        const fetchReport = async () => {
          try {
            const reportResponse = await ContactService.getBulkUploadReport(
              storedBatchNumber,
              0,
              10
            );
            setUploadValidationResponse(reportResponse);
          } catch (error) {
            // Clear invalid state
            handleBulkUploadCancel();
          }
        };
        fetchReport();
      }
    }
  }, [isInitialLoad]); // Add isInitialLoad as dependency

  // Polling for upload status
  useEffect(() => {
  let pollingInterval: NodeJS.Timeout | null = null;
  let isMounted = true;
  let isCheckingStatus = false;

  const checkStatus = async () => {
    // Prevent concurrent status checks
    if (isCheckingStatus || !isMounted) return;
    
    isCheckingStatus = true;
    
    try {
      if (!bulkUploadBatchNumber) return;
      const statusResponse = await ContactService.getBulkUploadStatus(bulkUploadBatchNumber);

      if (!isMounted) return;

      if (statusResponse.isValidationCompleted || statusResponse?.isCancel) {
        // Stop polling
        if (pollingInterval) {
          clearInterval(pollingInterval);
          pollingInterval = null;
        }

        // Get the report data
        const reportResponse = await ContactService.getBulkUploadReport(
          bulkUploadBatchNumber,
          0,
          10
        );
        
        if (isMounted) {
          handleValidationComplete(reportResponse);
          // Update localStorage to reflect completion
          localStorage.setItem('bulkUploadStep', 'validationResult');
        }
      }
    } catch (error: any) {      
      if (isMounted) {
        const errorMessage = handleApiError(error) || 'Failed to check upload status';
        setPollingError(errorMessage);
        showError(errorMessage);
        
        // Stop polling on error
        if (pollingInterval) {
          clearInterval(pollingInterval);
          pollingInterval = null;
        }
        setIsPollingUpload(false);
        
        // Clear localStorage on error
        localStorage.removeItem('bulkUploadBatchNumber');
        localStorage.removeItem('bulkUploadFileType');
        localStorage.removeItem('bulkUploadStep');
      }
    } finally {
      isCheckingStatus = false;
    }
  };

  if (isPollingUpload && bulkUploadBatchNumber) {
    // Start polling with interval (remove immediate check to avoid duplication)
    pollingInterval = setInterval(checkStatus, 5000); // Poll every 5 seconds instead of 10
    
    // Do initial check
    checkStatus();
  }

  return () => {
    isMounted = false;
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }
  };
}, [isPollingUpload, bulkUploadBatchNumber, handleValidationComplete, showError]);


  if (isBulkUploading) {
    return (
      <div className="container mx-auto  p-6">
        <FileUploadField
          title={t('common.bulkUpload')}
          description={t('common.bulkUploadDescription')}
          onUploadSuccess={handleBulkUploadSuccess}
          onCancel={handleBulkUploadCancel}
          startUploadService={ContactService.startBulkUpload}
          getUploadStatusService={ContactService.getBulkUploadStatus}
          getUploadReportService={ContactService.getBulkUploadReport}
          getRecordViewService={ContactService.getBulkUploadView}
          confirmUploadService={ContactService.confirmBulkUpload}
          cancelUploadService={ContactService.cancelBulkUpload}
          downloadTemplateService={handleDownloadTemplate}
          isPolling={isPollingUpload}
          batchNumber={bulkUploadBatchNumber}
          onBatchNumberReceived={(batchNumber, fileType) => handleBatchNumberReceived(batchNumber, fileType)}
          onValidationComplete={handleValidationComplete}
          fileType={bulkUploadFileType}
          validationResponse={uploadValidationResponse}
          currentStep={bulkUploadStep}
          setParentStep={setBulkUploadStep}
          externalError={pollingError}
        />
      </div>
    );
  }

  // Check if any form is open (create, edit, or copy) to show forms with header
  const isAnyFormOpen = isCreatingContact || isEditingContact;

  return (
    <div className="min-h-screen to-muted/20">
      <div className="mx-auto max-w-100 space-y-6">
        <PageHeader
          title={t('contacts.title', 'Contact Management')}
          subtitle={t(
            'contacts.subtitle',
            'Manage your business contacts and relationships'
          )}
        >
          {isAnyFormOpen || isViewingContact ? (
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
          ) : !error ? (
              <div className="flex items-center gap-2">
                <DownloadDropdown
                  handleDownloadTemplate={handleDownloadTemplate}
                  isLoading={isDownloadingTemplate}
                  toolTipText='Sample template download'
                />
                <Button
                  variant="outline"
                  className="group"
                  onClick={() => setIsBulkUploading(true)}
                >
                  <div className="flex items-center gap-1">
                    <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                      {t('common.bulkUpload')}
                    </span>
                  </div>
                </Button>
                <Button
                  onClick={() => handleSetParams('create')}
                  className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t('contacts.createContact', 'Add Contact')}
                </Button>
              </div>
          ) : null}
        </PageHeader>

        {/* Create Contact Form */}
        {isCreatingContact && (
          <ContactCreationForm
            onContactCreated={() => {
              clearParams();
              loadContactsData();
            }}
            onCancel={clearParams}
          />
        )}

        {/* Edit Contact Form */}
        {isEditingContact && contactId && (
          <ContactCreationForm
            key={contactId}
            onContactCreated={() => {
              clearParams();
              loadContactsData();
            }}
            onCancel={clearParams}
            contactId={parseInt(contactId)}
            isEditMode={true}
          />
        )}

        {/* View Contact */}
        {isViewingContact && contactId && (
          <ContactView
            contactId={parseInt(contactId)}
            onClose={clearParams}
            onEdit={() => handleSetParams('edit', contactId)}
          />
        )}

        {!isFormOpen && !isViewingContact && (
          <>
            {isLoading && isInitialLoad ? (
              <MenuContentLoader />
            ) : error ? (
              <ErrorCard
                title={t('contacts.error', 'Error')}
                message={error}
                buttonText={t('contacts.tryAgain', 'Try Again')}
                onAction={loadContactsData}
                Icon={Users}
              />
            ) : totalElements === 0 && !isFiltered ? (
              <>
                <div className='pt-16'>
                <Card className="rounded-2xl shadow-2xl pb-8 pt-5 text-center">
                  <CardHeader className="text-center space-y-4 border-none">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center text-primary">
                        <Users size={52} />
                    </div>
                    <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300">
                        {t('contacts.noContactsFound', 'No contacts found')}
                    </CardTitle>
                    <CardDescription className="text-gray-500 dark:text-gray-400 tracking-wide max-w-md mx-auto">
                        {t('contacts.noContactsDescription', 'Get started by adding your first contact.')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex justify-center">
                        <Button
                            onClick={() => handleSetParams('create')}
                            className="bg-gradient-to-r from-blue-500 to-purple-600
                           hover:from-blue-600 hover:to-purple-700
                           text-white font-medium rounded-md
                           px-6 py-3 shadow-md hover:shadow-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            {t('contacts.createContact', 'Add Contact')}
                        </Button>
                  </CardContent>
                </Card>
              </div>
              </>
            ) : (
              <>
                <div className="space-y-6">
                  {/* Statistics Cards - Using common component for consistent UI and reduced duplication */}
                  <StatCardsGrid stats={stats} />

                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="space-y-6"
                  >
                    {/* Tab Navigation */}
                    <div className="flex flex-col justify-between space-y-4 md:flex-row md:items-center md:space-y-0">
                      <TabsList className="grid w-full grid-cols-5 md:w-auto">
                        <TabsTrigger value="all">{t('contacts.allContacts', 'All Contacts')}</TabsTrigger>
                        <TabsTrigger value="customers">{t('contacts.customers', 'Customers')}</TabsTrigger>
                        <TabsTrigger value="prospects">{t('contacts.prospects', 'Prospects')}</TabsTrigger>
                        <TabsTrigger value="partners">{t('contacts.partners', 'Partners')}</TabsTrigger>
                        <TabsTrigger value="others">{t('contacts.others', 'Others')}</TabsTrigger>
                      </TabsList>

                      {/* Filters */}
                      <ContactFilters
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        sortDirection={sortDirection}
                        setSortDirection={setSortDirection}
                      />
                    </div>

                    {/* Contacts Content */}
                    <TabsContent value={activeTab} className="space-y-4">
                      {isLoading && !isInitialLoad ? (
                        <ContactCardSkeleton />
                      ) : currentContacts.length > 0 ? (
                        <div className="space-y-3">
                          {currentContacts.map((contact) => (
                            <ContactCard
                              key={contact.id}
                              contact={contact}
                              onView={handleView}
                              onEdit={handleEdit}
                              onDelete={handleDeleteClick}
                              openDropdownContactId={openDropdownContactId}
                              setOpenDropdownContactId={setOpenDropdownContactId}
                            />
                          ))}
                        </div>
                      ) : (
                        <NoDataAvailable />
                      )}
                    </TabsContent>
                  </Tabs>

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
            )}
          </>
        )}
      </div>
      <ConfirmModal
        isOpen={!!contactToDelete}
        title={t('contacts.deleteConfirmationTitle')}
        message={t('contacts.deleteConfirmationMessage', {
          contactName: contactToDelete?.name || 'this contact',
        })}
        confirmText={t('contacts.delete')}
        cancelText={t('contacts.cancel')}
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
        variant="danger"
      />
    </div>
  );
};

export default Contacts;
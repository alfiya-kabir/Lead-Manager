import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, AlertTriangle, ChevronDown, ChevronRight, Eye } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import usePagination from '@/hooks/usePagination';
import { PaginationControls } from '@/components/ui/PaginationControls';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { TableRowSkeleton } from '@/components/common/TableRowSkeleton';
import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import type { ValidationResponse, Record } from '@/types/contact-types';
import { DynamicFieldsViewDrawer } from './DynamicFieldsViewDrawer';
import ContactService from '@/services/contact-service';

interface ValidationResultDisplayProps {
  initialResult: ValidationResponse | null;
  getReport: (
    batchNumber: string,
    page: number,
    size: number,
    status?: 'accepted' | 'rejected',
  ) => Promise<ValidationResponse | null>;
  batchNumber: string;
  isLoading: boolean;
  getRecordViewService: (id: number) => Promise<any>;
}

const ValidationResultDisplay: React.FC<ValidationResultDisplayProps> = ({
  initialResult,
  getReport,
  batchNumber,
  isLoading,
  getRecordViewService,
}) => {
  const { t } = useTranslation(['modules', 'common']);
  const [records, setRecords] = useState<Record[]>(
    initialResult?.content || [],
  );
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<'all' | 'accepted' | 'rejected'>('all');
  const isInitialMount = useRef(true);

  const [showLeadDetailsDrawer, setShowLeadDetailsDrawer] = useState(false);
  const [selectedLeadDetails, setSelectedLeadDetails] = useState<any['data'] | null>(null);
  const [isDrawerLoading, setIsDrawerLoading] = useState(false);

  // State to track existing contact details
  const [existingContactDetails, setExistingContactDetails] = useState<{[key: string]: any}>({});
  const [existingContactLoading, setExistingContactLoading] = useState<Set<number>>(new Set());

  const [
    { currentPage, pageSize, totalElements, totalPages, hasNext, hasPrevious },
    { goToPage, setPaginationData },
  ] = usePagination(10);

  useEffect(() => {
    if (initialResult) {
      setPaginationData({
        currentPage: initialResult.page,
        totalElements: initialResult.totalElements,
        totalPages: initialResult.totalPages,
        hasNext: initialResult.hasNext,
        hasPrevious: initialResult.hasPrevious,
      });
      setRecords(initialResult.content || []);
    }
  }, [initialResult, setPaginationData]);

  useEffect(() => {
    const fetchPageData = async () => {
      setIsPageLoading(true);
      try {
        const report = await getReport(
          batchNumber,
          currentPage,
          pageSize,
          status === 'all' ? undefined : status,
        );
        if (report) {
          setRecords(report.content || []);
          setPaginationData({
            currentPage: report.page,
            totalElements: report.totalElements,
            totalPages: report.totalPages,
            hasNext: report.hasNext,
            hasPrevious: report.hasPrevious,
          });
        }
      } catch (e) {
      } finally {
        setIsPageLoading(false);
      }
    };

    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else {
      fetchPageData();
    }
  }, [currentPage, pageSize, getReport, batchNumber, setPaginationData, status]);

  // Fetch existing contact details when a record is expanded and isContactExist is true
  useEffect(() => {
    const fetchExistingContacts = async () => {
      for (const record of records) {
        if (record.isContactExist &&
            record.isRejected &&
            expandedRows.has(record.rowId) &&
            !existingContactDetails[record.rowId] &&
            !existingContactLoading.has(record.rowId)) {

          setExistingContactLoading(prev => new Set(prev).add(record.rowId));

          try {
            const response = await ContactService.getExistingContact(record.email, record.phoneNumber);
            setExistingContactDetails(prev => ({
              ...prev,
              [record.rowId]: response
            }));
          } catch (error) {
            setExistingContactDetails(prev => ({
              ...prev,
              [record.rowId]: { error: true, message: 'Failed to load existing contact details' }
            }));
          } finally {
            setExistingContactLoading(prev => {
              const newSet = new Set(prev);
              newSet.delete(record.rowId);
              return newSet;
            });
          }
        }
      }
    };

    if (expandedRows.size > 0 && records.length > 0) {
      fetchExistingContacts();
    }
  }, [expandedRows, records, existingContactDetails, existingContactLoading]);
  const toggleRow = (rowId: number) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(rowId)) {
        newSet.delete(rowId);
      } else {
        newSet.add(rowId);
      }
      return newSet;
    });
  };

  const handleRowClick = async (id: number) => {
    setShowLeadDetailsDrawer(true);
    setIsDrawerLoading(true);
    try {
      const response = await getRecordViewService(id);
      setSelectedLeadDetails(response);
    } catch (error) {
      setSelectedLeadDetails(null); // Clear data on error
    } finally {
      setIsDrawerLoading(false);
    }
  };

  const handleStatusChange = (newStatus: 'all' | 'accepted' | 'rejected') => {
    setStatus(newStatus);
    goToPage(0);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="p-4 h-[104px]">
            <div className="animate-pulse bg-muted rounded-md w-full h-full"></div>
          </Card>
          <Card className="p-4 h-[104px]">
            <div className="animate-pulse bg-muted rounded-md w-full h-full"></div>
          </Card>
        </div>

        <div className="flex justify-end">
          <div className="w-[180px] h-10 animate-pulse bg-muted rounded-md"></div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead></TableHead>
                    <TableHead>{t('bulkUpload.rowId', 'Row ID')}</TableHead>
                    <TableHead>{t('bulkUpload.name', 'Name')}</TableHead>
                    <TableHead>{t('bulkUpload.email', 'Email')}</TableHead>
                    <TableHead>{t('bulkUpload.phone', 'Phone')}</TableHead>
                    <TableHead>{t('bulkUpload.status', 'Status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRowSkeleton
                    columns={6}
                    rows={10}
                    isActionColumn={true}
                  />
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="h-10"></div>
      </div>
    );
  }

  const cardData = initialResult?.cardData;
  const stats = [
    {
      title: t('bulkUpload.totalAccepted'),
      value: cardData?.totalAccepted ?? 0,
      icon: CheckCircle,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('bulkUpload.totalRejected'),
      value: cardData?.totalRejected ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 dark:bg-red-900/20',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stats?.map((stat, idx) => (
          <Card key={idx} className="p-4">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}
              >
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm text-muted-foreground">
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

      <div className="flex justify-end">
        <Select onValueChange={handleStatusChange} value={status}>
          <SelectTrigger className="w-[180px]">
            <SelectValue
              placeholder={t('bulkUpload.filterByStatus', 'Filter by status')}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('bulkUpload.all')}</SelectItem>
            <SelectItem value="accepted">
              {t('bulkUpload.accepted', 'Accepted')}
            </SelectItem>
            <SelectItem value="rejected">
              {t('bulkUpload.rejected', 'Rejected')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead></TableHead>
                  <TableHead>{t('bulkUpload.rowId', 'Row ID')}</TableHead>

                  <TableHead>{t('bulkUpload.name', 'Name')}</TableHead>
                  <TableHead>{t('bulkUpload.email', 'Email')}</TableHead>
                  <TableHead>{t('bulkUpload.phone', 'Phone')}</TableHead>
                  <TableHead>{t('bulkUpload.status', 'Status')}</TableHead>
                  <TableHead>{t('bulkUpload.actions', 'Actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPageLoading ? (
                  <TableRowSkeleton
                    columns={7}
                    rows={10}
                    isActionColumn={true}
                  />
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <NoDataAvailable
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map(record => (
                    <React.Fragment key={record.rowId}>
                      <TableRow>
                        <TableCell>
                          {record.isRejected && (
                            <button onClick={(e) => {
                              e.stopPropagation();
                              toggleRow(record.rowId);
                            }}>
                              {expandedRows.has(record.rowId) ? (
                                <ChevronDown />
                              ) : (
                                <ChevronRight />
                              )}
                            </button>
                          )}
                        </TableCell>
                        <TableCell>{record.rowId}</TableCell>
                        <TableCell>{record.name}</TableCell>
                        <TableCell>{record.email}</TableCell>
                        <TableCell>{record.phoneNumber}</TableCell>
                        <TableCell>
                          {record.isRejected ? (
                            <Badge variant="destructive">
                              {t('bulkUpload.rejected', 'Rejected')}
                            </Badge>
                          ) : (
                            <Badge variant="default">
                              {t('bulkUpload.accepted', 'Accepted')}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => {
                              handleRowClick(record.id);
                            }}
                            className="text-blue-600 hover:text-blue-800 ml-2 rounded-full hover:bg-blue-100 transition-colors"
                            aria-label={t('common:viewDetails', 'View details')}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </TableCell>
                      </TableRow>
                      {record.isRejected &&
                        expandedRows.has(record.rowId) && (
                          <TableRow>
                            <TableCell
                              colSpan={7}
                              className="p-2 bg-muted/50"
                            >
                              <div className="p-2  rounded-md">
                              <div className='p-2  bg-red-50 dark:bg-red-900/20'>
                                <p className="text-sm text-red-600 dark:text-red-300">
                                  {/* <strong>
                                    {t('bulkUpload.rejectReason', 'Reason')}:
                                  </strong>{' '} */}
                                  {record.rejectedReason}
                                </p>
                                </div>
                                {record.isContactExist && (
  <div className="mt-4">
    <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">
      <strong>{t('bulkUpload.existingContact', 'Matching Record')}:</strong>
    </div>

    <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-md">
      <Table>
        <TableHeader className='bg-muted/80'>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>{t('bulkUpload.name', 'Name')}</TableHead>
            <TableHead>{t('bulkUpload.email', 'Email')}</TableHead>
            <TableHead>{t('bulkUpload.phone', 'Phone')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {existingContactLoading.has(record.rowId) ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-4">
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {t('common:loading', 'Loading...')}
                </div>
              </TableCell>
            </TableRow>
          ) : existingContactDetails[record.rowId] ? (
            <TableRow>
              <TableCell></TableCell>
              <TableCell>
                {existingContactDetails[record.rowId]?.staticFields?.Name ||
                 'N/A'}
              </TableCell>
              <TableCell>
                {existingContactDetails[record.rowId]?.staticFields?.Email ||
                 'N/A'}
              </TableCell>
              <TableCell>
                {existingContactDetails[record.rowId]?.staticFields?.Phone ||
                 'N/A'}
              </TableCell>
            </TableRow>
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-4">
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {t('common:loading', 'Loading...')}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  </div>
)}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                    </React.Fragment>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        onPageChange={goToPage}
        totalElements={totalElements}
        pageSize={pageSize}
      />

      <DynamicFieldsViewDrawer
        isOpen={showLeadDetailsDrawer}
        onClose={() => setShowLeadDetailsDrawer(false)}
        data={selectedLeadDetails}
        isLoading={isDrawerLoading}
      />
    </div>
  );
};

export default ValidationResultDisplay;
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';
import { useTranslation } from 'react-i18next';
import {
  UploadCloud,
  File as FileIcon,
  X,
  Loader2,
  Download,
  AlertCircle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { ConfirmModal, Tooltip } from '@/components';
import ValidationResultDisplay from '@/components/common/ValidationResultDisplay';
import type { bulkUploadStep, ValidationResponse } from '@/types/contact-types';
import { DownloadDropdown } from '@/components/common/DownloadDropdown';
import { useTemplateDownloadState } from '@/utils/file-utils';
import { ClockSpin } from './ClockSpin';
import GradientArrowLeft from './GradientArrowLeft';

interface FileUploadFieldProps {
  onUploadSuccess: () => void;
  onCancel: () => void;
  startUploadService: (file: File) => Promise<any>;
  getUploadStatusService: (
    batchNumber: string
  ) => Promise<{ isValidationCompleted: boolean; message: string }>;
  getUploadReportService: (
    batchNumber: string,
    pageNumber: number,
    pageSize: number
  ) => Promise<ValidationResponse>;
  getRecordViewService: (id: number) => Promise<any>;
  confirmUploadService: (
    batchNumber: string,
    fileType: 'EXCEL' | 'CSV',
    tenantId?: number
  ) => Promise<any>;
  cancelUploadService: (
    batchNumber: string,
    fileType: 'EXCEL' | 'CSV'
  ) => Promise<any>;
  downloadTemplateService?: (fileType: 'EXCEL' | 'CSV') => void;

  // Optional prop to specify single file type download (bypasses dropdown)
  title: string;
  description: string;
  allowedFileTypes?: { [key: string]: string[] };
  maxFileSize?: number; // in bytes

  // Props for current upload state, passed from parent
  isPolling: boolean;
  batchNumber: string | null;
  onBatchNumberReceived: (
    batchNumber: string,
    fileType: 'EXCEL' | 'CSV'
  ) => void;
  onValidationComplete: (report: ValidationResponse) => void;
  fileType: 'EXCEL' | 'CSV' | null;
  validationResponse: ValidationResponse | null; // Report data from parent
  currentStep: bulkUploadStep;
  setParentStep: (step: bulkUploadStep) => void;
  externalError?: string | null;
  tenantId?: number;
}

// type bulkUploadStep = 'initial' | 'uploading' | 'validationResult' | 'saving'; // This component only manages its internal steps, polling is external

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  onUploadSuccess,
  onCancel,
  startUploadService,
  getUploadReportService,
  getRecordViewService,
  confirmUploadService,
  cancelUploadService,
  downloadTemplateService,
  title,
  description,
  allowedFileTypes = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
      '.xlsx',
    ],
    'text/csv': ['.csv'],
  },
  maxFileSize = 5 * 1024 * 1024, // 5MB
  isPolling,
  batchNumber,
  onBatchNumberReceived,
  onValidationComplete,
  fileType,
  validationResponse, // Using validationResponse from props
  currentStep,
  setParentStep,
  externalError,
  tenantId,
}) => {
  const { t } = useTranslation(['modules', 'common']);
  const [file, setFile] = useState<File | null>(null);
  const [internalError, setInternalError] = useState<string | null>(null);
  const error = externalError || internalError;
  // Removed internal validationResponse state
  const { success: showSuccess, error: showError } = useToast();
  const [isRejecting, setIsRejecting] = useState(false);
  const [isRejectionProcessing, setIsRejectionProcessing] = useState(false);

  // For template downloading loader state
  const isDownloadingTemplate = useTemplateDownloadState();

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: any[]) => {
      setInternalError(null);
      setFile(null);
      // Removed setValidationResponse(null)
      setParentStep('initial'); // Communicate step change to parent

      if (fileRejections.length > 0) {
        const rejectionError = fileRejections[0].errors[0];
        if (rejectionError.code === 'file-too-large') {
          setInternalError(
            t('modules:leads.upload.errorTooLarge', {
              size: `${maxFileSize / 1024 / 1024}MB`,
            })
          );
        } else if (rejectionError.code === 'file-invalid-type') {
          setInternalError(t('modules:leads.upload.errorInvalidType'));
        } else {
          setInternalError(t('modules:leads.upload.errorGeneric'));
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
      }
    },
    [t, maxFileSize, setParentStep]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: allowedFileTypes,
    maxSize: maxFileSize,
    multiple: false,
    disabled: currentStep !== 'initial', // Use currentStep from props
  });

  const handleUpload = async () => {
    if (!file) {
      setInternalError(t('modules:leads.upload.noFileSelected'));
      return;
    }

    setParentStep('uploading'); // Communicate step change to parent
    setInternalError(null);

    try {
      const response = await startUploadService(file);

      if (response.success) {
        const fileExtension = file.name.split('.').pop()?.toUpperCase();
        const detectedFileType: 'EXCEL' | 'CSV' =
          fileExtension === 'CSV' ? 'CSV' : 'EXCEL';
        onBatchNumberReceived(response?.data?.batchNumber, detectedFileType); // Pass batchNumber and fileType to parent
        showSuccess(
          response.message || t('common.bulkUpload.validationStarted')
        );
        setParentStep('polling');
      } else {
        throw new Error(
          response.message || t('common.bulkUpload.validationFailed')
        );
      }
    } catch (err: any) {
      const errorMessage = err.message || t('common.fileUploadFailed');
      showError(errorMessage);
      setInternalError(errorMessage);
      setParentStep('initial');
    }
  };

  const getFileExtension = (fileName: string) => {
    return fileName.split('.').pop()?.toUpperCase();
  };

  const handleSave = async () => {
    if (!batchNumber || !fileType) return;

    setParentStep('saving'); // Communicate step change to parent
    setInternalError(null);

    try {
      const response = await confirmUploadService(batchNumber, fileType, tenantId); // Pass tenantId as needed
      if (response.success) {
        showSuccess(response.message || t('common.fileUploaded'));
        resetState();
        onUploadSuccess();
      } else {
        throw new Error(response.message || t('common.saveFailed'));
      }
    } catch (err: any) {
      const errorMessage = err.message || t('common.fileUploadFailed');
      showError(errorMessage);
      setInternalError(errorMessage);
      setParentStep('validationResult');
    }
  };

  const resetState = () => {
    setFile(null);
    setInternalError(null);
    // setValidationResponse(null); // Managed by parent now
    setParentStep('initial'); // Communicate step change to parent
  };

  const handleCancel = () => {
    resetState();
    onCancel();
  };

  const handleRemoveFile = () => {
    setFile(null);
    setInternalError(null);
  };

  const handleRejectClick = () => {
    setIsRejecting(true); // Just open the modal
  };
  const handleReject = async () => {
    if (!batchNumber || !fileType) return;

    setIsRejectionProcessing(true);

    try {
      await cancelUploadService(batchNumber, fileType);
      showSuccess('File upload cancelled.');
      resetState();
      onCancel();
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to cancel upload.';
      showError(errorMessage);
      setInternalError(errorMessage);
      setParentStep('initial');
    } finally {
      setIsRejectionProcessing(false);
      setIsRejecting(false); // Close modal
    }
  };

  const handlePageBack = () => {
    if (currentStep === 'validationResult') {
      handleRejectClick();
    } else {
      handleCancel();
    }
  };

  const isProcessing =
    currentStep === 'uploading' ||
    isPolling ||
    currentStep === 'saving' ||
    isRejectionProcessing;

  return (
    <>
      <div className='flex justify-end mb-4'>
        <Button
          variant="ghost"
          onClick={handlePageBack}
          className="group p-0 h-auto hover:bg-transparent"
        >
          <div className="flex items-center gap-1">
            <GradientArrowLeft className="h-6 w-6" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
              {t('common.back')}
            </span>
          </div>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <div className="flex items-center justify-between">
            <CardDescription>{description}</CardDescription>
            <div className="flex justify-end gap-2">
              {downloadTemplateService && (
                <DownloadDropdown
                  handleDownloadTemplate={downloadTemplateService}
                  disabled={isProcessing}
                  isLoading={isDownloadingTemplate}
                  toolTipText='Download sample template'
                  tooltipMinWidth={"8rem"}
                />
              )}

              {currentStep === 'validationResult' && (
                <>
                  <Button
                    variant="outline"
                    onClick={handleRejectClick}
                    disabled={isProcessing}
                  >
                    {t('common.reject')}
                  </Button>
                  <Button onClick={handleSave} disabled={isProcessing}>
                    {isProcessing && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t('common.save')}
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="mt-4 space-y-4">
            {currentStep === 'initial' && (
              <>
                {file ? (
                  <div className="flex items-center justify-between rounded-md border bg-gray-50 p-4 dark:bg-gray-800">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <FileIcon className="h-6 w-6 flex-shrink-0 text-gray-500" />
                      <div className="flex flex-col overflow-hidden">
                        <span
                          className="truncate text-sm font-medium"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(2)} KB
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveFile}
                      disabled={isProcessing}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    {...getRootProps()}
                    className={`cursor-pointer rounded-md border-2 border-dashed p-10 text-center transition-colors ${isDragActive
                        ? 'border-primary bg-primary/10'
                        : 'border-gray-300 hover:border-primary'
                      }`}
                  >
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center gap-2 text-gray-500">
                      <UploadCloud className="h-10 w-10" />
                      <p>
                        {isDragActive
                          ? t('modules:leads.dropHere')
                          : t('modules:leads.dragOrClick')}
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {currentStep === 'validationResult' && batchNumber && !error && (
              <ValidationResultDisplay
                initialResult={validationResponse}
                getReport={getUploadReportService}
                batchNumber={batchNumber}
                isLoading={!validationResponse}
                getRecordViewService={getRecordViewService}
              />
            )}

            {(currentStep === 'uploading' ||
              isPolling ||
              currentStep === 'saving') && (
                <div className="flex flex-col items-center justify-center gap-4 p-8">
                  <ClockSpin />
                  <p className="text-lg font-medium text-muted-foreground">
                    {currentStep === 'uploading' && t('common.uploading')}
                    {isPolling && t('common.validating')}
                    {currentStep === 'saving' && t('common.saving')}
                    {/* ... */}
                  </p>
                </div>
              )}

            {error && (
              <Card className="rounded-2xl border-red-200 pb-6 pt-4 shadow-2xl">
                <CardHeader className="space-y-3 border-none text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center text-red-500">
                    <AlertCircle size={40} />
                  </div>
                  <CardTitle className="text-base font-medium text-red-600">
                    Error
                  </CardTitle>
                  <CardDescription className="mx-auto max-w-md text-md font-medium tracking-wide text-red-500">
                    {error}
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>
        </CardContent>

        <CardFooter className="mt-6 flex justify-end gap-2">
          {currentStep === 'initial' && !error && (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isProcessing}
              >
                {t('common.cancel')}
              </Button>
              <Button onClick={handleUpload} disabled={!file || isProcessing}>
                {isProcessing && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t('common.upload')}
              </Button>
            </>
          )}
          {error && (
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isProcessing}
            >
              {t('common.cancel')}
            </Button>
          )}
        </CardFooter>
      </Card>
      <ConfirmModal
        isOpen={isRejecting}
        onClose={() => setIsRejecting(false)}
        onConfirm={handleReject}
        title={t('common.areYouSure')}
        message={t('bulkUpload.uploadRejectionConfirmMessage')}
        confirmText={t('common.reject')}
        cancelText={t('common.cancel')}
        isLoading={isRejectionProcessing}
        variant="warning"
      />
    </>
  );
};

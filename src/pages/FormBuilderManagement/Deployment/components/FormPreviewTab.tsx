import React, { useState, useEffect } from 'react';
import { FormBuilderService } from '@/services/form-builder-service';
import { Skeleton } from '@/components/ui/Skeleton';
import ErrorBanner from '@/components/common/ErrorBanner';

interface FormPreviewTabProps {
  formId: number | undefined;
  formUuid?: string;
  active?: boolean;
  tenantId: string;
}

export const FormPreviewTab: React.FC<FormPreviewTabProps> = ({ formId, formUuid, active, tenantId }) => {
  const [iframeUrl, setIframeUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFormPreviewUrl = async () => {
      // If we don't have the UUID or active status, we can't fetch the preview files
      if (!formUuid) {
        setError("Missing form UUID to generate preview.");
        return;
      }
      if (active === undefined) {
          setError("Missing form status active flag.");
          return;
      }
      setIsLoading(true);
      setError(null);
      
      try {
        const res = await FormBuilderService.getFormFiles({
            formUuid: formUuid,
            type: "HTML",
            status: active
        });

        if (res?.success && res?.data?.htmlDownloadPath) {
            setIframeUrl(res.data.htmlDownloadPath);
        } else {
            setError(res?.message || "Failed to fetch form preview URL.");
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching the preview.');
      } finally {
        setIsLoading(false);
      }
  };

  useEffect(() => {
    fetchFormPreviewUrl();
  }, [formUuid, active]);

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-md p-4">
        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">👁️ Live Form Preview</h4>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          This is how your form will appear when embedded on your website.
        </p>
      </div>

      {/* Preview */}
      <div>
        {isLoading ? (
            <div className="border-2 border-border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-900 shadow-sm p-4 space-y-4">
               <Skeleton className="h-[50px] w-full" />
               <Skeleton className="h-[200px] w-full" />
               <Skeleton className="h-[100px] w-full" />
            </div>
        ) : error ? (
            <div className="border border-border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-900 shadow-sm p-6">
                 <ErrorBanner message={error} />
            </div>
        ) : !iframeUrl ? (
             <div className="border border-border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-900 shadow-sm p-6 text-center text-muted-foreground">
                 No preview available. Ensure the form is published.
            </div>
        ) : (
             <div className="border-2 border-border rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-900 shadow-sm pb-6">
                <iframe
                    src={iframeUrl}
                    width="100%"
                    height="auto"
                    className="w-full  border-none min-h-[500px]"
                    title="Form Preview"
                >
                </iframe>
             </div>
        )}
      </div>
    </div>
  );
};

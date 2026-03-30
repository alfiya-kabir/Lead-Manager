import React from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import { ScrollArea, Separator} from '@/components';
import { useTranslation } from 'react-i18next';
import type { BulkUploadViewResponse } from '@/types/contact-types';
import { Loader2 } from 'lucide-react';
import { FormSkeleton } from '../ui/Skeleton';

interface LeadDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  data: BulkUploadViewResponse['data'] | null;
  isLoading: boolean;
}

export const DynamicFieldsViewDrawer: React.FC<LeadDetailsDrawerProps> = ({
  isOpen,
  onClose,
  data,
  isLoading,
}) => {
  const { t } = useTranslation(['modules', 'common']);

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="h-full w-full max-w-md ml-auto rounded-none">
        <DrawerHeader className="p-4 border-b mb-4">
          <DrawerTitle className="text-lg font-semibold">{ isLoading ? t('common.loading') : (data?.staticFields['Name'] || t('bulkUpload.recordDetails'))}</DrawerTitle>
        </DrawerHeader>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-6">
            {isLoading ? (
          <div className="mt-4">
          <FormSkeleton fieldCount={6} />
        </div>
            ) : data ? (
              <>
                {/* Static Fields */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-base mb-3">{t('bulkUpload.staticFields')}</h3>
                  {Object.entries(data.staticFields).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 font-medium">{key}</span>
                      <span className="font-normal text-muted-foreground">{value || '-'}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Dynamic Fields */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-base mb-3">{t('bulkUpload.dynamicFields')}</h3>
                  {Object.entries(data.dynamicFields).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 font-medium">{key}</span>
                      <span className="font-normal text-muted-foreground">
                        {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value || '-'}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-6">
                {t('common.noDataAvailable')}
              </div>
            )}
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
};

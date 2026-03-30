import React from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import {  User, FileText } from 'lucide-react';
import { ScrollArea, Separator } from '@/components';
import { useTranslation } from 'react-i18next';
import type { LeadHistoryDrawerProps } from '@/types/lead-types';


export const LeadHistoryDrawer: React.FC<LeadHistoryDrawerProps> = ({
  isOpen,
  onClose,
  lead,
  historyData,
}) => {
  const { t } = useTranslation('modules');
  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="h-full w-full max-w-md ml-auto rounded-none">
          <DrawerHeader className="p-4 border-b mb-4">
            <div className="flex items-center justify-between">
              <DrawerTitle className="text-lg font-semibold">{t('leads.leadDetails')}</DrawerTitle>
              {/* <DrawerClose asChild>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                  <X className="h-5 w-5" />
                </Button>
              </DrawerClose> */}
            </div>
          </DrawerHeader>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-6">
            {/* Lead Details */}
            {lead && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-gray-500 font-medium">{t('common.name')}</span>
                  </div>
                  <span className="font-normal text-muted-foreground">{lead.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-gray-500 font-medium">{t('common.email')}</span>
                  </div>
                  <span className="font-normal text-muted-foreground">{lead.email}</span>
                </div>
              </div>
            )}

            <Separator />

            {/* History Feed */}
            <div>
              <h3 className="font-semibold text-base mb-3">{t('common.activity')}</h3>
              <div className="space-y-4">
                {historyData && historyData.length > 0 ? (
                  historyData.map((item, index) => (
                    <div key={index}>
                      <div className="flex flex-col">
                        <p className="text-sm font-medium text-muted-foreground ">{item.updateDescription}</p>
                        <p className="text-xs mt-1 text-gray-600 dark:text-gray-600">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {index < historyData.length - 1 && <Separator className="mt-4" />}
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-6">
                    {t('leads.noHistoryAvailableForThisLead')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
};

import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { User, FileText, AlertCircle } from 'lucide-react';
import { ScrollArea, Separator } from '@/components';
import { useTranslation } from 'react-i18next';
import { LeadsService } from '@/services/leads-service';
import type { LeadHistoryEntry, FollowUpHistoryItem } from '@/types/lead-types';
import { FollowupHistory } from '@/pages/LeadsManagement/leadEdit/components/FollowupHistory';
import { ErrorCard } from '@/components/common/ErrorCard';
import SpinnerLoader from '@/components/common/SpinnerLoader';
import { formatDateTime } from '@/utils/timeZoneUtils';

interface LeadHistoryDetailsProps {
  lead: any;
  leadId: number;
}

export const LeadHistoryDetails: React.FC<LeadHistoryDetailsProps> = ({
  lead,
  leadId,
}) => {
  const { t } = useTranslation(['modules', 'common']);
  const [historyData, setHistoryData] = useState<LeadHistoryEntry[]>([]);
  const [followUpHistoryData, setFollowUpHistoryData] = useState<FollowUpHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistoryData = async () => {
      try {
        setLoading(true);
        setError(null); // Reset error state

        const [historyRes, followUpHistoryRes] = await Promise.all([
          LeadsService.getLeadHistory(leadId),
          LeadsService.getFollowUpHistory(leadId),
        ]);

        if (!historyRes.success) {
          throw new Error(historyRes.message || 'Failed to fetch lead history');
        }

        if (!followUpHistoryRes.success) {
          throw new Error(followUpHistoryRes.message || 'Failed to fetch Follow-up history');
        }

        setHistoryData(historyRes.data || []);
        setFollowUpHistoryData(followUpHistoryRes.data || []);
      } catch (error: any) {
        setError(error.message || 'An error occurred while fetching history data');
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    if (leadId) {
      fetchHistoryData();
    }
  }, [leadId]);

  if (error) {
    return (
        <ErrorCard
          title={t('common.error', 'Error')}
          message={error || t('common.somethingWentWrong', 'Something went wrong while loading the history data')}
          buttonText={t('common.retry', 'Retry')}
          onAction={fetchHistoryData}
          Icon={AlertCircle}
        />
    );
  }

  if (loading) {
    return (
      <SpinnerLoader />
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Tabs defaultValue="lead-history" className="flex-1 flex flex-col">
        <div className="px-4 pt-4">
          <TabsList>
            <TabsTrigger value="lead-history">{t('common.leadHistory', 'Lead History')}</TabsTrigger>
            <TabsTrigger value="followup-history">{t('common.followUpHistory', 'Follow-up History')}</TabsTrigger>
          </TabsList>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <TabsContent value="lead-history" className="h-full m-0 p-0 flex flex-col">
              <div className="p-4 space-y-6">
                {/* Lead Details */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-start gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-gray-500 font-medium">{t('common.name')}</span>
                      </div>
                      <span className="font-normal text-muted-foreground">{historyData[0].name || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-start gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-gray-500 font-medium">{t('common.email')}</span>
                      </div>
                      <span className="font-normal text-muted-foreground">{historyData[0].email || 'N/A'}</span>
                    </div>
                  </div>

                <Separator />

                {/* History Feed */}
                <div>
                  <h3 className="font-semibold text-base mb-3">{t('common.activity', 'Activity')}</h3>
                  <div className="space-y-4">
                    {historyData && historyData.length > 0 ? (
                      historyData.map((item, index) => (
                        <div key={index}>
                          <div className="flex flex-col">
                            <p className="text-sm font-medium text-muted-foreground">{item.updateDescription}</p>
                            <p className="text-xs mt-1 text-gray-600 dark:text-gray-600">
                              {formatDateTime(item.timestamp)}
                            </p>
                          </div>
                          {index < historyData.length - 1 && <Separator className="mt-4" />}
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-sm text-muted-foreground py-6">
                        {t('leads.noHistoryAvailableForThisLead', 'No history available for this lead')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
          </TabsContent>

          <TabsContent value="followup-history" className="h-full m-0 p-0 flex flex-col">
            <ScrollArea className="h-full">
              <FollowupHistory followupHistoryData={followUpHistoryData} />
            </ScrollArea>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};
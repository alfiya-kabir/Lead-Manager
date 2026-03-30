import React from 'react';
import { useTranslation } from 'react-i18next';
import type { FollowUpHistoryItem } from '@/types/lead-types';
import { formatDate } from '@/utils/timeZoneUtils';

interface FollowupHistoryProps {
  followupHistoryData: FollowUpHistoryItem[];
}

export const FollowupHistory: React.FC<FollowupHistoryProps> = ({ followupHistoryData }) => {
  const { t } = useTranslation(['modules', 'common']);

  return (
<div className="h-full flex flex-col">
  {/* <ScrollArea className="h-full"> */}
    <div className="p-4">
      {/* <h3 className="font-semibold text-base mb-3">
        {t('common.followUpActivity', 'FollowUp Activity')}
      </h3> */}

      <div className="border rounded-md overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-12 bg-muted/40 text-sm font-medium border-b px-4 py-3">
          <div className="col-span-3">Updated By</div>
          <div className="col-span-3">Update Date</div>
          <div className="col-span-6">Details</div>
        </div>

        {/* Rows */}
        {followupHistoryData && followupHistoryData.length > 0 ? (
          followupHistoryData.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 border-b last:border-b-0 px-4 py-4 text-sm"
            >
              {/* Updated By */}
              <div className="col-span-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                  {item.createdByName?.charAt(0)}
                </div>

                <p className="font-medium text-primary leading-none">
                  {item.createdByName}
                </p>
              </div>
            </div>


              {/* Update Date */}
              <div className="col-span-3 text-muted-foreground">
                {formatDate(item.createdAt)}
              </div>

              {/* Details */}
              <div className="col-span-6">
                <ul className="list-disc ml-4 space-y-1 text-muted-foreground">
                  {[
                    {
                      label: "Call Results",
                      value: item.followupCallResultType?.displayName,
                    },
                    {
                      label: "Call Date",
                      value: item.callDate
                        ? formatDate(item.callDate)
                        : "N/A",
                    },
                    {
                      label: "Remarks",
                      value: item.followupCallRemark || "N/A",
                    },
                    {
                      label: "Visit Type",
                      value: item.followupVisitType?.displayName,
                    },
                    {
                      label: "Visit Date",
                      value: item.visitDate
                        ? formatDate(item.visitDate)
                        : "N/A",
                    },
                    {
                      label: "Visit Remarks",
                      value: item.followupVisitRemark || "N/A",
                    },
                    {
                      label: "Follow-up Required",
                      value: item?.furtherFollowupRequired ? "Yes" : "No",
                    },
                  ].map((detail, index) => (
                    <li key={index}>
                      <span className="font-medium text-foreground">
                        {detail.label}:
                      </span>{" "}
                      {detail.value || "N/A"}
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ))
        ) : (
          <div className="text-center text-sm text-muted-foreground py-6">
            No Follow-up history available for this lead
          </div>
        )}
      </div>
    </div>
  {/* </ScrollArea> */}
</div>

  );
};
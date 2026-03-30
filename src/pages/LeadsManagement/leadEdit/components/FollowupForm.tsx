import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { Textarea } from '@/components/ui/Textarea';
import { Checkbox } from '@/components/ui/Checkbox';
import { LeadsService } from '@/services/leads-service';
import type { DropdownOptionType, FollowupFormData, FollowUpUpdatePayload } from '@/types/lead-types';
import { useToast } from '@/contexts/ToastContext';
import { useForm, Controller, type Control, useWatch } from 'react-hook-form';
import { CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Switch } from '@/components';

// FollowupForm.tsx
interface FollowupFormProps {
  leadId: number;
  control: Control<any>;
  visitTypes: any[];
  callResultTypes: any[];
  isSubmitting: boolean;
  // hideActions?: boolean;
  initialCollapsedSections?: string[];
}

export const FollowupForm: React.FC<FollowupFormProps> = ({
  leadId,
  control,
  visitTypes,
  callResultTypes,
  isSubmitting,
  // hideActions = false, // Default to show buttons
  initialCollapsedSections = []
}) => {
  const { t } = useTranslation(['modules', 'common']);
  const { error } = useToast();
  const [isExpanded, setIsExpanded] = useState(!initialCollapsedSections.includes('FOLLOW_UP'));

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
      <div
        className="flex justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={toggleExpand}
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          <h3 className="font-medium">{t('common.followupFields', 'Follow-up')}</h3>
        </div>
        {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </div>
      {isExpanded && (
        <div className="p-4 bg-muted/20 border-t">
          <div className="space-y-4 max-w-6xl mx-auto">

            {/* Call Info and Visit Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              <div className="space-y-2">
                <Label>Call Results</Label>
                <Controller
                  name="callResult"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={callResultTypes.map((t) => ({ value: t.displayName, label: t.displayName }))}
                      placeholder="Select call result"
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Call Date</Label>
                <Controller
                  name="callDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Remarks</Label>
                <Controller
                  name="remarks"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      rows={2}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Visit Type</Label>
                <Controller
                  name="visitType"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={visitTypes.map((t) => ({ value: t.displayName, label: t.displayName }))}
                      placeholder="Select visit type"
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Visit Date</Label>
                <Controller
                  name="visitDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Visit Remarks</Label>
                <Controller
                  name="visitRemarks"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      rows={2}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>
            </div>

            {/* Follow Up Required*/}
            <div className="flex flex-row items-center justify-between rounded-lg border border-gray-200 p-4 shadow-sm dark:border-gray-800 dark:bg-transparent">
              <div className="space-y-0.5">
                <Label htmlFor="furtherFollowupRequired" className="text-base font-medium text-gray-900 dark:text-gray-100">Further Follow-up Required?</Label>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Enable if this lead needs additional Follow-up.
                </div>
              </div>
              <Controller
                name="furtherFollowupRequired"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="furtherFollowupRequired"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting}
                  />
                )}
              />
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
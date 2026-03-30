import React, { useState, useEffect, useRef } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
} from '@/components/ui/Drawer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { useTranslation } from 'react-i18next';
import { DynamicForm } from '@/components/forms/DynamicForm';
import { FormSkeleton } from '@/components/ui/Skeleton';
import { ScrollArea } from '@/components';
import type { FormField } from '@/types/forms';
import { FollowupForm } from './components/FollowupForm';
import { LeadHistoryDetails } from './components/LeadHistoryDetails';
import { LeadsService } from '@/services/leads-service';
import { useToast } from '@/contexts/ToastContext';
import { dynamicFormCreatePayload } from '@/utils/lead-fields-utils';
import { toCamelCase, formatToLocalISO } from '@/lib/utils';

interface LeadViewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: number;
  initialCollapsedSections?: string[];
}

interface CombinedFormData {
  [key: string]: any;
  callResult?: string;
  callDate?: Date | null;
  remarks?: string;
  furtherFollowupRequired?: boolean;
  visitType?: string;
  visitDate?: Date | null;
  visitRemarks?: string;
}

export const LeadViewDrawer: React.FC<LeadViewDrawerProps> = ({
  isOpen,
  onClose,
  leadId,
  initialCollapsedSections = ['BASIC_INFO']
}) => {
  const { t } = useTranslation(['modules', 'common']);
  const { error, success } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [dynamicFields, setDynamicFields] = useState<FormField[]>([]);
  const [salutationData, setSalutationData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [visitTypes, setVisitTypes] = useState<any[]>([]);
  const [callResultTypes, setCallResultTypes] = useState<any[]>([]);
  const [followUpId, setFollowUpId] = useState<number | null>(null);
  const [dynamicFormValues, setDynamicFormValues] = useState<Record<string, any>>({});
  const [followUpValues, setFollowUpValues] = useState<Record<string, any>>({});
  const [initialFormValues, setInitialFormValues] = useState<Record<string, any>>({});
  const [initialFollowUpValues, setInitialFollowUpValues] = useState<Record<string, any>>({});

  const prevFieldsRef = useRef<FormField[]>([]);
  const prevSalutationDataRef = useRef<any>(null);

  // Fetch all data when drawer opens
  useEffect(() => {
    if (isOpen && leadId) {
      const fetchAllData = async () => {
        try {
          setIsLoading(true);

          // Fetch lead data
          const leadResponse = await LeadsService.getLeadById(leadId);
          if (leadResponse.status === 'Failed') {
            error('Error', leadResponse.message || 'Failed to load lead details');
            return;
          }

          const leadData = leadResponse.data;

          // Update dynamic fields
          if (JSON.stringify(leadData.dynamicField) !== JSON.stringify(prevFieldsRef.current)) {
            setDynamicFields(leadData.dynamicField || []);
            prevFieldsRef.current = leadData.dynamicField || [];
          }

          if (JSON.stringify(leadData.salutationData) !== JSON.stringify(prevSalutationDataRef.current)) {
            setSalutationData(leadData.salutationData || null);
            prevSalutationDataRef.current = leadData.salutationData || null;
          }

          // Prepare dynamic form values
          const leadValues: Record<string, any> = {};
          if (leadData.dynamicField) {
            leadData.dynamicField.forEach((field: FormField) => {
              const fieldName = toCamelCase(field.dynamicFieldName);
              leadValues[fieldName] = field.value;
            });
          }
          setDynamicFormValues(leadValues);
          setInitialFormValues({ ...leadValues }); // Store initial values

          // Fetch dropdowns and followup data
          const [visitTypesRes, callResultTypesRes, followupRes] = await Promise.all([
            LeadsService.getFollowUpVisitTypes(),
            LeadsService.getFollowUpCallResultTypes(),
            LeadsService.getFollowUpByLeadId(leadId),
          ]);

          if (visitTypesRes.success) setVisitTypes(visitTypesRes.data);
          if (callResultTypesRes.success) setCallResultTypes(callResultTypesRes.data);

          // Prepare followup values
          let followupValues: any = {
            callResult: '',
            callDate: null,
            remarks: '',
            furtherFollowupRequired: false,
            visitType: '',
            visitDate: null,
            visitRemarks: '',
          };

          if (followupRes.success && followupRes.data) {
            const followUp = followupRes.data;
            setFollowUpId(followUp.id);
            followupValues = {
              callResult: followUp.followupCallResultType?.displayName || '',
              callDate: followUp.callDate ? new Date(followUp.callDate) : null,
              remarks: followUp.followupCallRemark || '',
              furtherFollowupRequired: followUp.furtherFollowupRequired || false,
              visitType: followUp.followupVisitType?.displayName || '',
              visitDate: followUp.visitDate ? new Date(followUp.visitDate) : null,
              visitRemarks: followUp.followupVisitRemark || '',
            };
          }

          setFollowUpValues(followupValues);
          setInitialFollowUpValues({ ...followupValues }); // Store initial follow-up values

        } catch (err) {
          error('Error', 'Failed to load data');
        } finally {
          setIsLoading(false);
        }
      };

      fetchAllData();
    }
  }, [isOpen, leadId, error]);

  // Handle combined form submission
  const handleCombinedSubmit = async (data: CombinedFormData) => {
    if (!leadId) return;

    setIsSubmitting(true);

    try {
      // Extract dynamic form fields (everything except followup fields)
      const followupFieldNames = ['callResult', 'callDate', 'remarks', 'furtherFollowupRequired', 'visitType', 'visitDate', 'visitRemarks'];
      const dynamicFormData: Record<string, any> = {};
      const followupData: Record<string, any> = {};

      Object.entries(data).forEach(([key, value]) => {
        if (followupFieldNames.includes(key)) {
          followupData[key] = value;
        } else {
          dynamicFormData[key] = value;
        }
      });

      // Define fields that should always be sent regardless of changes
      // These are typically boolean fields that default to false
      const alwaysSendFields = ['furtherFollowupRequired'];

      // Create payloads with only changed values (except for always-send fields)
      // For dynamic form - include all fields with default=false plus changed fields
      const changedDynamicFormData: Record<string, any> = {};

      // First, add all fields that have default=false (from the field definitions)
      for (const field of dynamicFields) {
        if (field.default === false && dynamicFormData.hasOwnProperty(toCamelCase(field.dynamicFieldName))) {
          changedDynamicFormData[toCamelCase(field.dynamicFieldName)] = dynamicFormData[toCamelCase(field.dynamicFieldName)];
        }
      }

      // Then, add any fields that have actually changed
      for (const [key, value] of Object.entries(dynamicFormData)) {
        if (JSON.stringify(value) !== JSON.stringify(initialFormValues[key])) {
          changedDynamicFormData[key] = value;
        }
      }

      // For follow-up form - compare with initial values but always include specific fields
      const changedFollowupData: Record<string, any> = {};
      for (const [key, value] of Object.entries(followupData)) {
        // Always include fields in the alwaysSendFields array
        if (alwaysSendFields.includes(key)) {
          changedFollowupData[key] = value;
        } else {
          // Special handling for date comparisons
          if (key === 'callDate' || key === 'visitDate') {
            const initialValue = initialFollowUpValues[key];
            const currentValue = value;

            // Convert both to string for comparison if they're dates
            const initialStr = initialValue instanceof Date ? formatToLocalISO(initialValue) : initialValue;
            const currentStr = currentValue instanceof Date ? formatToLocalISO(currentValue) : currentValue;

            if (initialStr !== currentStr) {
              changedFollowupData[key] = value;
            }
          } else {
            // For other fields, use JSON.stringify for deep comparison
            if (JSON.stringify(value) !== JSON.stringify(initialFollowUpValues[key])) {
              changedFollowupData[key] = value;
            }
          }
        }
      }

      // Prepare lead update payload with only changed values
      const leadPayload = dynamicFormCreatePayload(changedDynamicFormData, dynamicFields);

      // Prepare followup update payload with only changed values
      const followupPayload: any = {
        leadId: Number(leadId),
      };

      if (changedFollowupData.callResult) followupPayload.followupCallResultType = changedFollowupData.callResult;
      if (changedFollowupData.callDate) followupPayload.callDate = formatToLocalISO(changedFollowupData.callDate);
      if (changedFollowupData.remarks) followupPayload.followupCallRemark = changedFollowupData.remarks;
      if (changedFollowupData.hasOwnProperty('furtherFollowupRequired')) followupPayload.furtherFollowupRequired = changedFollowupData.furtherFollowupRequired;
      if (changedFollowupData.visitType) followupPayload.followupVisitType = changedFollowupData.visitType;
      if (changedFollowupData.visitRemarks) followupPayload.followupVisitRemark = changedFollowupData.visitRemarks;
      if (changedFollowupData.visitDate) {
        followupPayload.visitDate = formatToLocalISO(changedFollowupData.visitDate);
      }

      // Only proceed if there are changes to save
      if (Object.keys(leadPayload).length === 0 && Object.keys(followupPayload).length <= 2) { // leadId is always included
        success('Success', 'No changes detected, nothing to update');
        onClose();
        return;
      }

      // Prepare the combined payload for the new API
      const combinedPayload = {
        followupId: followUpId || undefined,
        leadId: Number(leadId),
        followUpFields: followupPayload,
        lead: leadPayload
      };

      // Call the single combined API
      const response = await LeadsService.updateFollowUpLead(combinedPayload);

      if (response.success) {
        success('Success', 'Lead and follow-up updated successfully');
        // Increment form key to reset the form
        setFormKey(prev => prev + 1);
        // Refetch data
        setIsLoading(true);
        const leadResponse = await LeadsService.getLeadById(leadId);
        if (leadResponse.status === 'Success') {
          const leadData = leadResponse.data;
          const leadValues: Record<string, any> = {};
          if (leadData.dynamicField) {
            leadData.dynamicField.forEach((field: FormField) => {
              const fieldName = toCamelCase(field.dynamicFieldName);
              leadValues[fieldName] = field.value;
            });
          }
          setDynamicFormValues(leadValues);
          setInitialFormValues({ ...leadValues }); // Update initial values after successful save
        }
        setIsLoading(false);
        onClose()
      } else {
        const errorMsg = response.message || 'Failed to update';
        error('Error', errorMsg);
      }
    } catch (err) {
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent
        className="ml-auto h-full w-full min-w-[80vw] rounded-none"
        side="right"
      >
        <Tabs defaultValue="details" variant="underline" className="flex flex-col h-full">
          <DrawerHeader className=" p-0">
            <div className="px-4 pt-4">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="details">{t('common.details', 'Lead Details')}</TabsTrigger>
                <TabsTrigger value="followup">{t('common.custom', 'History')}</TabsTrigger>
              </TabsList>
            </div>
            {/* <div className="p-4">
              <DrawerTitle className="text-lg font-semibold">
                {isLoading
                  ? t('common.loading')
                  : t('common.leadDetails', 'Lead Details')}
              </DrawerTitle>
            </div> */}
          </DrawerHeader>
          <DrawerBody className="p-0 flex-1 overflow-hidden">
            <TabsContent value="details" className="h-full m-0">
              <ScrollArea className="h-full">
                <div className="space-y-6 p-4">
                  {isLoading ? (
                    <div className="mt-4">
                      <FormSkeleton fieldCount={6} />
                    </div>
                  ) : (
                    <DynamicForm
                      key={formKey}
                      formTitle=""
                      fields={dynamicFields}
                      isLoading={false}
                      isSubmitting={isSubmitting}
                      onSubmit={handleCombinedSubmit}
                      onCancel={onClose}
                      isEditMode={true}
                      hideWrapper={true}
                      salutationData={salutationData}
                      initialValues={dynamicFormValues}
                      viewOnly={false}
                      submitButtonText={t('common.update')}
                      submitButtonTranslationKey=""
                      initialCollapsedSections={initialCollapsedSections}
                      stickyActions={true}
                      // Pass follow-up form as a render function that receives control
                      followUpForm={(control) => (
                        <FollowupForm
                          control={control}
                          visitTypes={visitTypes}
                          callResultTypes={callResultTypes}
                          isSubmitting={isSubmitting}
                          leadId={leadId}
                          initialCollapsedSections={initialCollapsedSections}
                        // hideActions={true}
                        />
                      )}
                      followUpInitialValues={followUpValues}
                    />
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="followup" className="h-full m-0">
              <ScrollArea className="h-full">
                <LeadHistoryDetails
                  lead={salutationData}
                  leadId={leadId}
                />
              </ScrollArea>
            </TabsContent>
          </DrawerBody>
        </Tabs>
      </DrawerContent>
    </Drawer>
  );
};
/**
 * Main container component for lead creation form
 * Handles data fetching, state management, and form submission
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { LeadsService } from '@/services/leads-service';
import type { DynamicField, LeadViewResponse } from '@/types/lead-types';
import { processFormFields } from '@/utils/lead-fields-utils';
import { useLanguageStore } from '@/store';
import { toCamelCase } from '@/lib/utils';
import { DynamicForm } from '@/components/forms/DynamicForm';
import { FormSkeleton } from '@/components/ui/Skeleton';
import { LeadViewDrawer } from '@/pages/LeadsManagement/leadEdit/LeadViewDrawer';
import { useTranslation } from 'react-i18next';
import { NoPreferenceSetError } from './NoPreferenceSetError';
import type { FormField } from '@/types/forms';


interface LeadFormContainerProps {
  onLeadCreated?: () => void;
  onCancel: () => void;
  leadId?: number;
  mode?: 'create' | 'view' | 'edit';
}

export const LeadFormContainer: React.FC<LeadFormContainerProps> = ({
  onLeadCreated,
  onCancel,
  leadId,
  mode = 'create',
}) => {
  const { success, error: toastError } = useToast();
  const { t } = useTranslation('forms');
  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit' && !!leadId;

  // Use a ref to hold the onCancel callback to avoid re-triggering the effect
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  // State management
  const [fields, setFields] = useState<FormField[]>([]);
  const [initialValues, setInitialValues] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [salutationData, setSalutationData] = useState<any>(null);
  const [showPreferencesError, setShowPreferencesError] = useState(false);
  const language = useLanguageStore((state) => state.language);
  const [tenantConfigData, setTenantConfigData] = useState<{
    tenantId?: number;
    templateId?: number;
  }>({});

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setIsLoading(true);
        let response;
        let sourceTypeResponse = null;

        if (isViewMode && leadId) {
          // View mode handled by LeadViewDrawer directly
          // No need to fetch data here anymore
        } else {
          // Existing logic for edit/create mode
          // Fetch data based on mode
          if (isEditMode && leadId) { // Only check for edit mode here
            response = await LeadsService.getLeadById(leadId);
          } else {
            // Create mode: Fetch form template
            response = await LeadsService.getLeadFormView();
          }

          if (response.status === 'Failed') {
            if (response.message === 'Preference not found') {
              setShowPreferencesError(true);
            } else {
              toastError(response.message || 'Failed to load form configuration');
              onCancelRef.current(); // Use ref
            }
            return;
          }

          // Access the actual data
          const formConfig = response;
          setTenantConfigData({
            tenantId: formConfig.data?.tenantId,
            templateId: formConfig.data?.templateId,
          });

          // Fetch source type options
          if (!isEditMode) // !isViewMode is implicit here
            sourceTypeResponse = await LeadsService.getSourceTypes();

          // Process fields
          let dynamicFieldData: FormField[] = [];

          if (isEditMode && Array.isArray(formConfig.data)) { // Only for edit mode, and assumes formConfig.data is an array
            // For edit mode, data is array of fields with values
            dynamicFieldData = formConfig.data.map((field: any) => ({
              ...field,
              dataItem: Array.isArray(field.dataItem) ? field.dataItem : []
            }));
          } else {
            // For create mode, data has dynamicField property
            dynamicFieldData = formConfig.data.dynamicField || [];
          }

          setSalutationData(formConfig.data?.salutationData || null);

          const processedFields = processFormFields(
            dynamicFieldData,
            sourceTypeResponse || []
          );
          setFields(processedFields);

          // Initialize form values for edit/view mode
          if (isEditMode && Array.isArray(formConfig.data)) { // Only for edit mode, and assumes formConfig.data is an array
            const newInitialValues: Record<string, any> = {};
            formConfig.data.forEach((field: any) => {
              if (field.value !== undefined) {
                const fieldName = toCamelCase(field.dynamicFieldName);
                newInitialValues[fieldName] = field.value;

                // Handle salutation values for fields with salutations
                if (field.salutation && field.salutationValue) {
                  newInitialValues[`${fieldName}Salutation`] = field.salutationValue;
                }
              }
            });
            setInitialValues(newInitialValues);
          } else {
            setInitialValues({});
          }
        }
      } catch (err) {
        toastError('Failed to load form configuration');
        onCancelRef.current(); // Use ref
      } finally {
        setIsLoading(false);
      }
    };
    loadFormData();
  }, [language, leadId, mode, isEditMode, isViewMode, toastError]);

  const handleSubmit = useCallback(async (data: { [key: string]: any }) => {
    if (isViewMode) {
      onCancel();
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: {
        dynamicFields: {
          uiLabel: string;
          fieldType: string;
          value: any;
          sortOrder: number;
          salutationValue?: any;
          isSalutation?: boolean;
        }[];
        [key: string]: any;
      } = {
        dynamicFields: [],
      };

      fields.forEach((field) => {
        const camelCaseFieldName = toCamelCase(field.dynamicFieldName);
        const value = data[camelCaseFieldName];
        const fieldName = field.dynamicFieldName;

        // Only add to payload if value is not an empty string
        if (value !== '') {
          if (
            field.default ||
            camelCaseFieldName === 'status' ||
            camelCaseFieldName === 'sourceType'
          ) {
            payload[camelCaseFieldName] = value;

            // Handle static salutation for default fields (e.g., firstName)
            if (field.salutation) {
              const salutationFieldName = `${camelCaseFieldName}Salutation`;
              if (data[salutationFieldName]) {
                payload.staticSalutationValue = data[salutationFieldName];
              }
            }
          } else {
            const salutationFieldName = `${camelCaseFieldName}Salutation`;
            const hasDynamicSalutation = field.salutation && data[salutationFieldName];

            payload.dynamicFields.push({
              uiLabel: fieldName,
              fieldType: field.dynamicFieldType,
              value: value,
              sortOrder: field.sortOrder,
              salutationValue: hasDynamicSalutation ? data[salutationFieldName] : undefined,
              isSalutation: hasDynamicSalutation ? true : undefined,
            });
          }
        }
      });

      const { tenantId, templateId } = tenantConfigData;

      if (tenantId === undefined || templateId === undefined) {
        toastError('Tenant or template information is missing. Cannot proceed.');
        return;
      }

      if (isEditMode && leadId) {
        payload.id = leadId;
        // For future edit lead API call
        // await LeadsService.updateLead(leadId, payload);
      } else {
        await LeadsService.createLead(tenantId, templateId, payload);
      }

      onLeadCreated?.();
    } catch (err: any) {
    toastError(
        isEditMode ? t('error.failedToUpdateLead') : t('error.failedToCreateLead'),
        err.message || t('error.genericLeadError')
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [fields, tenantConfigData, leadId, isEditMode, isViewMode, onLeadCreated, onCancel, success, toastError, t]);

  const handleCancel = useCallback(() => {
    onCancel();
  }, [onCancel]);

  const getFormTitle = () => {
    if (isViewMode) return t('label.viewLead', 'View Lead');
    if (isEditMode) return t('label.editLead', 'Edit Lead');
    return t('label.createLead', 'Create Lead');
  }

  return (
    <div className="w-full">
      {isLoading && !isViewMode ? (
        <div className="mt-4">
          <FormSkeleton fieldCount={8} />
        </div>
      ) : isViewMode ? (
        <LeadViewDrawer
          isOpen={true} // Always open when rendered within this container
          onClose={handleCancel}
          leadId={leadId!} // Pass leadId to the drawer
        />
      ) : showPreferencesError ? (
        <NoPreferenceSetError />
      ) : (
        <DynamicForm
          formTitle={getFormTitle()}
          fields={fields as any[]}
          isLoading={isLoading}
          isSubmitting={isSubmitting} // isViewMode removed
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          initialValues={initialValues}
          isEditMode={isEditMode} // isViewMode removed
          submitButtonTranslationKey={
            isEditMode ? 'label.updateLead' : 'label.createLead'
          }
          salutationData={salutationData}
        />
      )}
    </div>
  );
};

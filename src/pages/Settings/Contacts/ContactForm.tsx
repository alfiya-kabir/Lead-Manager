import React, { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DynamicForm } from '@/components/forms/DynamicForm';
import type { FormField } from '@/types/forms';
import { FormSkeleton } from '@/components/ui/Skeleton';
import { toCamelCase } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';

import type { DynamicField } from '@/types/lead-types';

interface ContactFormProps {
  dynamicFieldData?: FormField[];
  salutationData?: any;
}

export const ContactForm: React.FC<ContactFormProps> = ({ dynamicFieldData = [], salutationData }) => {
  const { t } = useTranslation('forms');
  const { error } = useToast();

  // Process the received dynamicFieldData directly without calling the API again
  const { fields, initialValues } = useMemo(() => {
    const templateFields: FormField[] = (dynamicFieldData || []).map(field => ({
      dynamicFieldId: field.dynamicFieldId ?? 0,
      dynamicFieldType: field.dynamicFieldType as any,
      dynamicFieldName: field.dynamicFieldName,
      required: field.required ?? false,
      sortOrder: field.sortOrder,
      default: field.default,
      dataItem: field.dataItem,
      value: field.value,
      salutation: (field as any).salutation, // Pass the salutation flag
    }));

    const defaultValues: Record<string, any> = {};
    templateFields.forEach((field: any) => {
      if (field.value !== undefined) {
        defaultValues[toCamelCase(field.dynamicFieldName)] = field.value;
      }
    });

    return { fields: templateFields, initialValues: defaultValues };
  }, [dynamicFieldData]);

  // Since we're receiving the data as props, we're not loading
  const isLoading = false;

  const handleSubmit = useCallback((data: { [key: string]: any }) => {
    // No-op as per requirement for template view
  }, []);

  const handleCancel = useCallback(() => {
    // No-op
  }, []);

  if (isLoading) {
    return (
      <div className="mt-4">
        <FormSkeleton fieldCount={6} />
      </div>
    );
  }

  return (
    <div className="w-full">
      <DynamicForm
        formTitle={t('title.contactTemplate')}
        fields={fields}
        isLoading={isLoading}
        isSubmitting={false}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        initialValues={initialValues}
        isEditMode={false}
        viewOnly={true}
        isTemplate={true}
        salutationData={salutationData}
      />
    </div>
  );
};

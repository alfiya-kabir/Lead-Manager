import React, { useEffect, useMemo } from "react";
import { useForm, type Control, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2 } from "lucide-react";
import { CommonFieldRenderer } from "@/components/forms/CommonFieldRenderer";
import { DynamicFormContent } from "@/components/forms/DynamicFormContent";
import type { FormField } from "@/types/forms";
import { cn, getFieldDisabledState, getFieldEmptyValue, toCamelCase } from "@/lib/utils";
import { useDynamicFormSchema } from "@/hooks/useDynamicFormSchema";
import { Separator } from "@/components/ui/Separator";

interface Props {
  formTitle: string;
  fields: FormField[];
  isLoading: boolean;
  isSubmitting: boolean;
  onSubmit: (data: { [key: string]: any }) => void;
  onCancel: () => void;
  initialValues?: Record<string, any>;
  submitButtonText?: string;
  submitButtonTranslationKey?: string;
  isEditMode?: boolean;
  viewOnly?: boolean;
  isTemplate?: boolean;
  hideWrapper?: boolean;
  salutationData?: any;
  hideSectionTitles?: boolean;
  showEditableStatus?: boolean;
  showEditableCheckbox?: boolean;
  editableStates?: Record<string, boolean>;
  onEditableChange?: (fieldName: string, isEditable: boolean) => void;
  // onDirtyChange?: (isDirty: boolean) => void;
  followUpForm?: (control: Control<any>) => React.ReactNode; // Changed to function which receives control
  followUpInitialValues?: Record<string, any>;
  initialCollapsedSections?: string[]; // Keys: 'BASIC_INFO', 'ADDITIONAL_INFO', 'FOLLOW_UP'
  stickyActions?: boolean;
}

export const DynamicForm: React.FC<Props> = ({
  formTitle,
  fields,
  isLoading,
  isSubmitting,
  onSubmit,
  onCancel,
  initialValues = {},
  submitButtonText,
  submitButtonTranslationKey,
  isEditMode = false,
  viewOnly = false,
  isTemplate = false,
  hideWrapper = false,
  salutationData,
  hideSectionTitles = false,
  showEditableCheckbox = false,
  editableStates = {},
  onEditableChange,
  showEditableStatus = false,
  // onDirtyChange,
  followUpForm,
  followUpInitialValues = {},
  initialCollapsedSections,
  stickyActions
}) => {
  const { t } = useTranslation('forms');

  // Transform fields to support salutation prefix rendering logic
  const processedFields = useMemo(() => {
    const salutationPrefix = salutationData ? ({
      dynamicFieldId: salutationData.dynamicFieldId ?? 0,
      dynamicFieldType: salutationData.dynamicFieldType,
      dynamicFieldName: salutationData.dynamicFieldName,
      required: false,
      sortOrder: 0,
      default: false,
      dataItem: salutationData.dataItem,
      placeholder: salutationData.dataItem?.[0]?.itemLabel || '',
    } as FormField) : null;

    if (!salutationPrefix) {
      return fields;
    }

    return fields.map(field => {
      if (field.salutation && salutationPrefix) {
        return {
          ...field,
          prefixComponent: {
            ...salutationPrefix,
            dynamicFieldName: `${toCamelCase(field.dynamicFieldName)}Salutation`
          }
        };
      }
      return field;
    });
  }, [fields, salutationData]);

  const { validationSchema, defaultValues } = useDynamicFormSchema(processedFields);

  // Extend validation schema to include follow-up fields if provided
  // This doesn't modify the dynamic schema, just adds additional fields
  const extendedValidationSchema = useMemo(() => {
    if (followUpInitialValues && Object.keys(followUpInitialValues).length > 0) {
      // Add follow-up fields to schema as optional fields
      // These are static fields, not dynamic, so we add them separately
      const followUpSchemaFields: { [key: string]: z.ZodTypeAny } = {
        callResult: z.string().optional().or(z.literal('')),
        callDate: z.union([z.date(), z.null()]).optional(),
        remarks: z.string().optional().or(z.literal('')),
        furtherFollowupRequired: z.boolean().optional(),
        visitType: z.string().optional().or(z.literal('')),
        visitDate: z.union([z.date(), z.null()]).optional(),
        visitRemarks: z.string().optional().or(z.literal('')),
      };

      const followUpSchema = z.object(followUpSchemaFields);

      // Merge the schemas - this creates a new schema with both sets of fields
      return validationSchema.merge(followUpSchema);
    }
    return validationSchema;
  }, [validationSchema, followUpInitialValues]);

  // Extend default values to include follow-up defaults
  const extendedDefaultValues = useMemo(() => {
    if (followUpInitialValues && Object.keys(followUpInitialValues).length > 0) {
      return {
        ...defaultValues,
        callResult: '',
        callDate: null,
        remarks: '',
        furtherFollowupRequired: false,
        visitType: '',
        visitDate: null,
        visitRemarks: '',
      };
    }
    return defaultValues;
  }, [defaultValues, followUpInitialValues]);

  // Merge initial values with follow-up initial values
  const mergedInitialValues = useMemo(() => {
    return {
      ...extendedDefaultValues,
      ...initialValues,
      ...followUpInitialValues,
    };
  }, [extendedDefaultValues, initialValues, followUpInitialValues]);


  const {
    control,
    handleSubmit,
    formState: { errors, isDirty, isSubmitted, isValid },
    reset,
  } = useForm({
    resolver: zodResolver(extendedValidationSchema),
    mode: 'onChange',
    defaultValues: mergedInitialValues,
  });

  // Reset the form when the merged values change
  useEffect(() => {
    reset(mergedInitialValues);
  }, [reset, JSON.stringify(mergedInitialValues)]);

  // Notify parent when form dirty state changes
  // useEffect(() => {
  //   if (onDirtyChange) {
  //     onDirtyChange(isDirty);
  //   }
  // }, [isDirty, onDirtyChange]);

  const basicFields = processedFields.filter((field) => field.default);
  const additionalFields = processedFields.filter((field) => !field.default);

  const renderFields = (fieldsToRender: FormField[]) => {
    return fieldsToRender.map((field) => {
      const fieldName = toCamelCase(field.dynamicFieldName);
      const errorMessage = errors[fieldName]?.message as string | undefined;
      const colSpanClass = field.layout?.colSpan === 2 ? 'md:col-span-2' : 'md:col-span-1';

      // Render field with prefixComponent (e.g., Salutation) in a grid layout
      if (field.prefixComponent) {
        const prefix = field.prefixComponent as FormField;
        const prefixName = toCamelCase(prefix.dynamicFieldName);
        const prefixError = errors[prefixName]?.message as string | undefined;

        return (
          <div key={fieldName} className={cn("w-full", colSpanClass)}>
            <div className="grid grid-cols-[25%_75%] gap-0.5 items-start pt-[6px]">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2 ps-2">Title</label>
                <CommonFieldRenderer
                  field={{ ...prefix, dataItem: prefix.dataItem || [] }}
                  control={control}
                  error={prefixError}
                  disabled={getFieldDisabledState(prefix, isEditMode, isSubmitting)}
                  isSubmitting={isSubmitting}
                  isSubmitted={isSubmitted}
                  hideLabel={true}
                  showEditableStatus={showEditableStatus}
                  isEditable={field.isEditable ?? true}
                  hasEditableProperty={field.hasOwnProperty('isEditable')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{field.dynamicFieldName}
                  {!!field.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <CommonFieldRenderer
                  field={{ ...field, dataItem: field.dataItem || [] }}
                  control={control}
                  error={errorMessage}
                  disabled={getFieldDisabledState(field, isEditMode, isSubmitting)}
                  isSubmitting={isSubmitting}
                  isSubmitted={isSubmitted}
                  hideLabel={true}
                  showEditableStatus={showEditableStatus}
                  isEditable={field.isEditable ?? true}
                  hasEditableProperty={field.hasOwnProperty('isEditable')}
                />
              </div>
            </div>
          </div>
        );
      }

      return (
        <div key={fieldName} className={cn("w-full", colSpanClass)}>
          <CommonFieldRenderer
            field={{ ...field, dataItem: field.dataItem || [] }}
            control={control}
            error={errorMessage}
            disabled={getFieldDisabledState(field, isEditMode, isSubmitting)}
            isSubmitting={isSubmitting}
            isSubmitted={isSubmitted}
            showEditableCheckbox={showEditableCheckbox}
            isEditable={field.isEditable ?? true}
            onEditableChange={(checked) => onEditableChange?.(fieldName, checked)}
            showEditableStatus={showEditableStatus}
            hasEditableProperty={field.hasOwnProperty('isEditable')}
          />
        </div>
      );
    });
  }

  if (hideWrapper) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {formTitle && (
          <div className="pb-3 border-b">
            <h2 className="text-xl font-semibold">{formTitle}</h2>
          </div>
        )}

        <DynamicFormContent
          isLoading={isLoading}
          basicFields={basicFields}
          additionalFields={additionalFields}
          isTemplate={isTemplate}
          renderFields={renderFields}
          viewOnly={viewOnly}
          isSubmitting={isSubmitting}
          isEditMode={isEditMode}
          isDirty={isDirty}
          isValid={isValid}
          onCancel={onCancel}
          submitButtonText={submitButtonText}
          submitButtonTranslationKey={submitButtonTranslationKey}
          hideSectionTitles={hideSectionTitles}
          followUpForm={followUpForm ? followUpForm(control) : undefined}
          initialCollapsedSections={initialCollapsedSections}
          stickyActions={stickyActions}
        />
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
      <Card className="shadow-md dark:shadow-md-dark hover:shadow-md dark:hover:shadow-md-dark transition-shadow duration-300 transform origin-center animate-in fade-in-90 zoom-in-95 w-full">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-xl font-semibold">
            {formTitle}
          </CardTitle>
          {isTemplate && (
            <p className="text-sm text-muted-foreground mt-1">{t('label.templateFormInfo')}</p>
          )}
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <DynamicFormContent
            isLoading={isLoading}
            basicFields={basicFields}
            additionalFields={additionalFields}
            isTemplate={isTemplate}
            renderFields={renderFields}
            viewOnly={viewOnly}
            isSubmitting={isSubmitting}
            isEditMode={isEditMode}
            isDirty={isDirty}
            isValid={isValid}
            onCancel={onCancel}
            submitButtonText={submitButtonText}
            submitButtonTranslationKey={submitButtonTranslationKey}
            hideSectionTitles={hideSectionTitles}
            followUpForm={followUpForm ? followUpForm(control) : undefined}
            initialCollapsedSections={initialCollapsedSections}
            stickyActions={stickyActions}
          />
        </CardContent>
      </Card>
    </form>
  )
}
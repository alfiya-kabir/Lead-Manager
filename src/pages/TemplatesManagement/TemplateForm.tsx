import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  Loader2,
  Eye,
  FileText,
  Settings,
  Save,
  ChevronDown,
  ChevronUp,
  Pencil,
} from 'lucide-react';
import { cn, toCamelCase } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';
import { TemplateManagementService } from '@/services/template-management-service';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { DynamicForm } from '@/components/forms/DynamicForm';
import { useTranslation } from 'react-i18next';
import type { FormField } from '@/types/forms';
import { BasicInfoSection } from './BasicInfoSection';
import {
  TemplateEditForm,
  type DynamicFieldsFormRef,
} from '@/components/common/TemplateEditForm';

import { SubmitOptionsSection } from './SubmitOptionsSection';
import type { SalutationData } from '@/types';
import InfoBanner from '@/components/common/InfoBanner';

interface Props {
  onTemplateCreated?: () => void;
  isEditMode?: boolean;
  isCopyMode?: boolean;
  onCancel?: () => void;
  templateId?: number;
  editTemplate: any | null;
  // Definitions for dynamic dynamic field types (Category Keys)
  availableFields: any[];
  // Definitions for static basic information fields
  staticFields: any[];
  additionalFields: any[];
  isPreviewing: boolean;
  setIsPreviewing: (isPreviewing: boolean) => void;
}

const templateSchema = z.object({
  name: z
    .string()
    .min(1, 'Template name is required')
    .max(100, 'Template name must not exceed 100 characters'),
  description: z
    .string()
    .max(1000, 'Description must not exceed 1000 characters')
    .optional(),
  industry: z
    .string()
    .min(1, 'Industry is required')
    .max(256, 'Industry must not exceed 256 characters'),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(256, 'Category must not exceed 256 characters'),
  fields: z.array(
    z.object({
      key: z.string(),
      type: z.string(),
      label: z.string(),
      sortOrder: z.number(),
      required: z.boolean().optional(),
      isEditable: z.boolean().optional(),
    })
  ),
  submitOption: z.enum(['DRAFT', 'DEPLOY']),
});

type TemplateFormData = z.infer<typeof templateSchema>;

export const TemplateForm = ({
  onTemplateCreated,
  isEditMode,
  isCopyMode,
  onCancel,
  templateId,
  editTemplate,
  availableFields,
  staticFields,
  additionalFields,
  isPreviewing,
  setIsPreviewing,
}: Props) => {
  const [formLoading, setFormLoading] = useState(false);
  const { success, error } = useToast();
  const { t } = useTranslation('modules');

  const [expandedSections, setExpandedSections] = useState({
    basicInfo: true,
    dynamicFields: true,
    submitOptions: true,
  });

  const [previewData, setPreviewData] = useState<{ fields: FormField[] } | null>(
    null
  );
  const [previewSalutationData, setPreviewSalutationData] = useState<any>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [initialFields, setInitialFields] = useState<any[]>([]);
  const [isVersioningModalOpen, setIsVersioningModalOpen] = useState(false);
  const [invalidFieldIds, setInvalidFieldIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('basic');

  const [salutationEnabled, setSalutationEnabled] = useState(false);
  const [salutationFieldType, setSalutationFieldType] = useState<
    SalutationData | undefined
  >();
  const [salutationFields, setSalutationFields] = useState<string[]>([]);
  const [editableStaticFields, setEditableStaticFields] = useState<any[]>([]);
  const [isStaticEditableSelectionEnabled, setIsStaticEditableSelectionEnabled] = useState(true);
  const dynamicFieldsFormRef = useRef<DynamicFieldsFormRef>(null);

  const {
    control,
    handleSubmit: handleFormSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      industry: '',
      category: '',
      fields: [{ key: '', type: '', label: '', sortOrder: 1 }],
      submitOption: 'DEPLOY',
    },
  });

  useEffect(() => {
    if (!editTemplate) return;

    // Correctly handle salutation based on the provided API response structure
    if (editTemplate.salutationData && availableFields?.length > 0) {
      setSalutationEnabled(true);

      // Set the salutation field type (e.g., the "Mr/Ms" dropdown itself)
      setSalutationFieldType({
        fieldId: editTemplate.salutationData.dynamicFieldId,
        fieldName: editTemplate.salutationData.dynamicFieldName,
        fieldType: editTemplate.salutationData.dynamicFieldType,
      });

      // Find the fields that require salutation (e.g., "First Name")
      const requiredFieldsFromTemplate = editTemplate.dynamicField?.filter(
        (field: any) => field.salutation === true
      ) || [];

      const requiredFieldIds = requiredFieldsFromTemplate.map((requiredField: any) => {
        if (requiredField.dynamicFieldName === 'First Name') {
          return 'first_name_static';
        }
        const matchingAvailableField = availableFields.find(
          (af: any) => af.categoryName === requiredField.dynamicFieldName
        );
        return matchingAvailableField ? String(matchingAvailableField.id) : null;
      }).filter(Boolean);

      setSalutationFields(requiredFieldIds as string[]);

    } else {
      setSalutationEnabled(false);
      setSalutationFieldType(undefined);
      setSalutationFields([]);
    }

    const fields = (additionalFields || [])
      .map((field: any) => {
        // Fallback: If ID is missing, try to find it in availableFields by name
        let key = String(field.dynamicFieldId || field.fieldId || '');
        if (!key && field.dynamicFieldName && availableFields) {
          const matchingAvailableField = availableFields.find(
            (af: any) => af.categoryName === field.dynamicFieldName
          );
          if (matchingAvailableField) {
            key = String(matchingAvailableField.id);
          }
        }

        const hasEditableProperty = field.hasOwnProperty('isEditable');
        return {
          key,
          label: field.dynamicFieldName,
          sortOrder: field.sortOrder,
          type: field.dynamicFieldType || '',
          required: String(field.required) === 'true' || field.required === true,
          ...(hasEditableProperty && {
            isEditable: field.isEditable ?? true,
          }),
          dataItem: field.dataItem || [],
        };
      })
      .sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));

    const finalFields =
      fields.length === 0
        ? [{ key: '', type: '', label: '', sortOrder: 1, dataItem: [], isEditable: false }]
        : fields;

    reset({
      name: editTemplate.name || '',
      description: editTemplate.description || '',
      industry: editTemplate.industry || '',
      category: editTemplate.category || '',
      fields: finalFields as any,
      submitOption:
        isEditMode && editTemplate.status?.toUpperCase() === 'DEPLOYED'
          ? 'DEPLOY'
          : 'DRAFT',
    });

    setInitialFields(JSON.parse(JSON.stringify(finalFields)));
  }, [editTemplate, isEditMode, reset, additionalFields, availableFields]);

  // Separate useEffect to initialize static fields with isEditable
  useEffect(() => {
    const initializedStaticFields = (staticFields || []).map((field: any) => {
      const hasEditableProperty = field.hasOwnProperty('isEditable');
      return {
        ...field,
        ...(hasEditableProperty && {
          isEditable: field.isEditable ?? true,
        }),
      };
    });
    setEditableStaticFields(initializedStaticFields);
  }, [staticFields]);

  const watchedFields = watch('fields');

  useEffect(() => {
    // Only perform invalid ID checks if we actually have dynamic field definitions loaded
    if (availableFields.length > 0) {
      const categoryKeyIds = new Set(
        availableFields.map((key: any) => key.id)
      );
      const invalidIds = watchedFields
        .filter(
          (field: any) => field.key && !categoryKeyIds.has(Number(field.key))
        )
        .map((field: any) => field.key);
      setInvalidFieldIds(invalidIds);
    }
  }, [watchedFields, availableFields]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handlePreview = async () => {
    if (watchedFields.length === 0) {
      error('Cannot Generate Preview', 'Please add at least one dynamic field.');
      return;
    }

    try {
      setIsPreviewLoading(true);
      const { salutationData, salutationRequiredFields } =
        dynamicFieldsFormRef.current?.getSalutationPayload() || {};

      const dynamicFieldsPayload = watchedFields
        .filter((field) => field.key) // Make sure field is not empty
        .map((field) => ({
          fieldId: Number(field.key),
          fieldName: field.label,
          fieldType: field.type,
          sortOrder: field.sortOrder,
          required: field.required || false,
          isEditable: field.isEditable ?? true,
        }));

      const previewPayload = {
        dynamicFields: [
          // Include static fields with isStatic: true
          ...editableStaticFields.map((field) => ({
            fieldId: (field.dynamicFieldId || field.fieldId) || undefined,
            fieldName: field.dynamicFieldName || field.fieldName,
            fieldType: field.dynamicFieldType,
            sortOrder: field.sortOrder,
            required: String(field.required) === 'true' || field.required === true,
            isStatic: true,
            isEditable: field.isEditable ?? true,
          })),
          // Include dynamic fields with isStatic: false
          ...dynamicFieldsPayload.map((field) => ({
            ...field,
            isStatic: false,
          })),
        ],
        ...(salutationEnabled && salutationData && { salutationData }),
        ...(salutationEnabled &&
          salutationRequiredFields?.length && { salutationRequiredFields }),
        workflowTransitions: [],
      };

      const apiResponse =
        await TemplateManagementService.previewLeadForm(previewPayload);
      setPreviewData({ fields: apiResponse.dynamicFields });
      setPreviewSalutationData(apiResponse.salutationData || null);
      setIsPreviewing(true);
    } catch (err: any) {
      error('Failed to generate preview', err.message);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const hasSensitiveChanges = () => {
    return JSON.stringify(watchedFields) !== JSON.stringify(initialFields);
  };

  const handleUpdateClick = () => {
    if (
      isEditMode &&
      !isCopyMode &&
      editTemplate?.status?.toUpperCase() === 'DEPLOYED' &&
      hasSensitiveChanges()
    ) {
      setIsVersioningModalOpen(true);
    } else {
      handleFormSubmit((data) => onSubmit(data, { newVersion: false }))();
    }
  };

  const onSubmit = useCallback(
    async (data: TemplateFormData, options?: { newVersion: boolean }) => {
      setFormLoading(true);
      try {
        const { salutationData, salutationRequiredFields } =
          dynamicFieldsFormRef.current?.getSalutationPayload() || {};

        const payload = {
          name: data.name.trim(),
          description: data.description?.trim() || '',
          industry: data.industry,
          category: data.category,
          dynamicFields: [
            // Include static fields with isStatic: true
            ...editableStaticFields.map((field) => ({
              fieldId: (field.dynamicFieldId || field.fieldId) || undefined,
              fieldName: field.dynamicFieldName || field.fieldName,
              sortOrder: field.sortOrder,
              required: String(field.required) === 'true' || field.required === true,
              isStatic: true,
              isEditable: field.isEditable ?? true,
            })),
            // Include dynamic fields with isStatic: false
            // Filter out dynamic fields that do not have a key. This prevents sending empty or incomplete
            ...data.fields.filter(field => field.key).map(field => ({
              fieldId: Number(field.key),
              fieldName: field.label,
              sortOrder: field.sortOrder,
              required: field.required,
              isEditable: field.isEditable ?? true,
              isStatic: false,
            })),
          ],
          ...(salutationEnabled && salutationData && { salutationData }),
          ...(salutationEnabled &&
            salutationRequiredFields?.length && { salutationRequiredFields }),
          workflowTransitions: [],
          submitOption: data.submitOption === 'DEPLOY' ? 'DEPLOYED' : 'DRAFT',
          newVersion: options?.newVersion || false,
        };

        if (isEditMode && templateId && !isCopyMode) {
          await TemplateManagementService.updateTemplate(templateId, payload as any);
          success('Success', 'Template updated successfully');
        } else {
          await TemplateManagementService.createTemplate(payload as any);
          success('Success', 'Template created successfully');
        }
        onTemplateCreated?.();
      } catch (err: any) {
        error(
          isEditMode ? 'Failed to Update Template' : 'Failed to Create Template',
          err.message || 'An error occurred while saving the template'
        );
      } finally {
        setFormLoading(false);
      }
    },
    [isEditMode, templateId, isCopyMode, success, error, onTemplateCreated, salutationEnabled, editableStaticFields]
  );

  if (isPreviewing) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <div className="pb-3 border-b">
            <h2 className="text-xl font-semibold">Template Preview</h2>
          </div>
          {/* <div className="flex items-center gap-3 px-4 py-2 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200 mt-4 mb-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/10 dark:text-blue-200 dark:border-blue-800 text-[10px] font-bold px-2 py-0 rounded-full">Editable</Badge>
                <span className="text-gray-600 dark:text-gray-400">Field is editable in lead form.</span>
              </div>
              <div className="flex items-center gap-2 border-l border-blue-100 dark:border-blue-800 pl-4">
                <Badge className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-[10px] font-bold px-2 py-0 border border-gray-200 dark:border-gray-700 rounded-full">Non-editable</Badge>
                <span className="text-gray-600 dark:text-gray-400">Field is not editable.</span>
              </div>
            </div>
          </div> */}
          <DynamicForm
            formTitle=""
            fields={previewData?.fields || []}
            isLoading={isPreviewLoading}
            isSubmitting={false}
            onSubmit={() => { }}
            onCancel={() => setIsPreviewing(false)}
            initialValues={{}}
            isEditMode={false}
            hideWrapper={true}
            viewOnly={true}
            salutationData={previewSalutationData}
            showEditableStatus={false}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="dark:shadow-md-dark dark:hover:shadow-md-dark shadow-md transition-all duration-300 hover:shadow-md">
        <CardHeader className="border-b pb-3">
          <CardTitle className="flex items-center justify-between text-xl font-bold">
            <div className="flex items-center gap-4">
              <span>
                {isCopyMode
                  ? t('template.copyTemplate', 'Copy Template')
                  : isEditMode
                    ? t('template.editTemplate', 'Edit Template')
                    : t('template.createTemplate', 'Create Template')}
              </span>
            </div>
            <Button
              variant="ghost"
              className="group h-auto p-0 hover:bg-transparent"
              onClick={handlePreview}
              type="button"
            >
              <div className="flex items-center gap-1">
                <Eye className="h-5 w-5 text-blue-500 transition-colors group-hover:text-purple-600" />
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                  Preview
                </span>
              </div>
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6 pt-6">
          <Tabs
            defaultValue="basic"
            className="w-full"
            onValueChange={setActiveTab}
            value={activeTab}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger
                value="basic"
              >
                Template Information
              </TabsTrigger>
              <TabsTrigger
                value="config"
              >
                Configuration
              </TabsTrigger>
            </TabsList>
            {activeTab === 'basic' && (
              <div className="space-y-4 border-b border-gray-200 p-4 mb-4 dark:border-gray-800">
                <BasicInfoSection control={control} errors={errors} isViewMode={false} />
              </div>
            )}
            <TabsContent value="basic" className="space-y-4">
              <div className="rounded-lg border border-gray-100 dark:border-gray-800">
                <div
                  className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                  onClick={() => toggleSection('submitOptions')}
                >
                  <div className="flex items-center gap-2">
                    <Save className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">Submit Options</h3>
                  </div>
                  {expandedSections.submitOptions ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
                {expandedSections.submitOptions && (
                  <div className="border-t bg-muted/20 p-4">
                    <SubmitOptionsSection
                      control={control}
                      isViewMode={false}
                      isEditMode={!!isEditMode}
                      editTemplate={editTemplate}
                    />
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="config" className="space-y-4">
              <InfoBanner
                badgeText="Editable"
                message="Field is editable in lead."
              />
              <div className="rounded-lg border border-gray-100 dark:border-gray-800">
                <div
                  className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                  onClick={() => toggleSection('basicInfo')}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">Basic Information</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {expandedSections.basicInfo ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </div>
                </div>
                {expandedSections.basicInfo && (
                  <div className="border-t bg-muted/20 p-4">
                    <DynamicForm
                      formTitle=""
                      fields={(editableStaticFields || []).sort((a, b) => a.sortOrder - b.sortOrder)}
                      isLoading={false}
                      isSubmitting={false}
                      onSubmit={() => { }}
                      onCancel={() => { }}
                      initialValues={{}}
                      isEditMode={false}
                      viewOnly={true}
                      hideWrapper={true}
                      hideSectionTitles={true}
                      showEditableCheckbox={isStaticEditableSelectionEnabled}
                      editableStates={editableStaticFields.reduce((acc, field) => {
                        const fieldName = toCamelCase(field.dynamicFieldName || field.fieldName);
                        acc[fieldName] = field.isEditable ?? true;
                        return acc;
                      }, {} as Record<string, boolean>)}
                      onEditableChange={(fieldName: string, isEditable: boolean) => {
                        const updatedFields = editableStaticFields.map(f => {
                          const fName = toCamelCase(f.dynamicFieldName || f.fieldName);
                          return fName === fieldName ? { ...f, isEditable } : f;
                        });
                        setEditableStaticFields(updatedFields);
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="rounded-lg border border-gray-100 dark:border-gray-800">
                <div
                  className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                  onClick={() => toggleSection('dynamicFields')}
                >
                  <div className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">Additional Information</h3>
                  </div>
                  {expandedSections.dynamicFields ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
                {expandedSections.dynamicFields && (
                  <div className="border-t bg-muted/20 p-4">
                    <TemplateEditForm
                      ref={dynamicFieldsFormRef}
                      showSalutation={true}
                      fields={watchedFields as any}
                      setFields={(newFields) =>
                        setValue('fields', newFields as any, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      availableFieldTypes={availableFields}
                      salutationEnabled={salutationEnabled}
                      onSalutationToggle={setSalutationEnabled}
                      salutationFieldType={salutationFieldType}
                      onSalutationFieldTypeChange={setSalutationFieldType}
                      salutationFields={salutationFields}
                      onSalutationFieldsChange={setSalutationFields}
                      viewOnly={false}
                      showEditableCheckbox={true}
                    />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
          <div className="flex justify-end gap-3 pt-6">
            <Button
              variant="outline"
              onClick={() => onCancel?.()}
              disabled={formLoading}
              className="px-6"
              type="button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateClick}
              disabled={formLoading || invalidFieldIds.length > 0 || !isValid}
              className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 font-semibold text-white shadow-md transition-all duration-300 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
              type="button"
            >
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {formLoading
                ? 'Saving...'
                : isEditMode && !isCopyMode
                  ? 'Update Template'
                  : 'Create Template'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmModal
        isOpen={isVersioningModalOpen}
        onClose={() => setIsVersioningModalOpen(false)}
        onConfirm={() => {
          setIsVersioningModalOpen(false);
          handleFormSubmit((data) => onSubmit(data, { newVersion: true }))();
        }}
        title="Create New Version?"
        message="Updating dynamic fields or workflow will archive the current template and create a new version. The tenant may be currently using the archived version. To apply the updates, switch the tenant to the new version. Do you want to update?"
        confirmText="Update"
        cancelText="Cancel"
        isLoading={formLoading}
        variant="warning"
      />
    </>
  );
};

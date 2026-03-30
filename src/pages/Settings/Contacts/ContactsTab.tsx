import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import {
  Settings,
  Eye,
  Trash2,
  Pencil,
  Contact,
} from 'lucide-react';
import { useAuthStore } from '@/store';
import TenantReferenceDataService from '@/services/tenant-reference-data-service';
import type { FieldDefinitionRequest , SalutationData } from '@/types';
import type { DynamicField } from '@/types/lead-types';
import {
  TemplateEditForm,
  type DynamicFieldsFormRef,
} from '@/components/common/TemplateEditForm';
import { DynamicForm } from '@/components/forms/DynamicForm';
import ContactService from '@/services/contact-service';
import { useToast } from '@/contexts/ToastContext';
import { processFormFields } from '@/utils/lead-fields-utils';
import { useLanguageStore } from '@/store';
import { UserCardSkeleton } from '@/components';
import { ErrorCard } from '@/components/common/ErrorCard';
import { useTranslation } from 'react-i18next';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ContactForm } from './ContactForm';
import type { FormField } from '@/types/forms';

const generateContactFormPayload = (
  fields: FieldDefinitionRequest[],
  availableFieldTypes: any[],
  salutationPayload?: {
    salutationData: SalutationData | null;
    salutationRequiredFields: any[];
  }
) => {
  const dynamicFields = fields
    .filter((field) => field.label.trim() !== '')
    .map((field) => {
      const selectedField = availableFieldTypes.find(
        (f) => f.id === Number(field.key)
      );
      return {
        fieldName: field.label,
        fieldId: Number(field.key),
        sortOrder: field?.sortOrder,
        fieldType: selectedField?.fieldType,
        required: field?.required || false,
      };
    });

  // Include salutation fields if salutation is enabled
  const salutationRequiredFields = salutationPayload?.salutationRequiredFields || [];

  return {
    dynamicFields,
    ...(salutationPayload?.salutationData && {
      salutationData: salutationPayload.salutationData
    }),
    ...(salutationRequiredFields.length > 0 && {
      salutationRequiredFields
    })
  };
};

// Helper function to convert DynamicField to FormField format to use common DynamicForm
const convertToFormFields = (dynamicFields: FormField[]) => {
  return dynamicFields.map(field => ({
    dynamicFieldId: field.dynamicFieldId ?? 0,
    dynamicFieldType: field.dynamicFieldType as any, // Type assertion
    dynamicFieldName: field.dynamicFieldName,
    required: field.required ?? false,
    sortOrder: field.sortOrder,
    default: field.default,
    dataItem: field.dataItem,
    value: field.value,
    salutation: field.salutation ?? false
  }));
};

export const ContactsTab: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [fields, setFields] = useState<FieldDefinitionRequest[]>([]);
  const [contactFormFields, setContactFormFields] = useState<FormField[]>(
    []
  );
  const [formTemplateId, setFormTemplateId] = useState<number | null>(null);
  const [availableFieldTypes, setAvailableFieldTypes] = useState<any[]>([]);
  const hasFetchedCategoryKeys = useRef(false);
  const dynamicFormRef = useRef<DynamicFieldsFormRef>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewData, setPreviewData] = useState<FormField[]>([]);
  const { success: toastSuccess, error: toastError } = useToast();
  const { language, isRTL } = useLanguageStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation('forms');
  const [dynamicFields, setDynamicFieldData] = useState<FormField[]>([]);
  const [salutationData, setSalutationData] = useState<any>(null);
  const [previewSalutationData, setPreviewSalutationData] = useState<any>(null);
  const [editingSalutationFieldType, setEditingSalutationFieldType] = useState<SalutationData | undefined>(undefined);
  const [editingSalutationRequiredFields, setEditingSalutationRequiredFields] = useState<string[]>([]);
  const [editingSalutationEnabled, setEditingSalutationEnabled] = useState(false);

  const loadContactFormData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const formConfig = await ContactService.getContactFormTemplate();
      setFormTemplateId(formConfig.id);
      const dynamicFieldData = formConfig.dynamicField;
      setDynamicFieldData(dynamicFieldData);
      setSalutationData(formConfig.salutationData || null);

      // Initialize salutation editing state based on loaded data
      if (formConfig.salutationData) {
        setEditingSalutationFieldType({
          fieldName: formConfig.salutationData.dynamicFieldName,
          fieldId: formConfig.salutationData.dynamicFieldId,
          fieldType: formConfig.salutationData.dynamicFieldType,
        });
        // Filter dynamic fields to find those marked as salutation required
        const initialSalutationRequiredFields = formConfig.dynamicField
          .filter((field: any) => field.salutation === true)
          .map((field: any) => {
            // If field has dynamicFieldId (default false fields), use that
            if (field.dynamicFieldId) {
              return String(field.dynamicFieldId);
            }
            // For default false fields like "First Name" with salutation=true, check the field name
            if (field.dynamicFieldName === 'First Name' && field.salutation === true) {
              return 'first_name_static';
            }
            return String(field.dynamicFieldId);
          });
        setEditingSalutationRequiredFields(initialSalutationRequiredFields);
        setEditingSalutationEnabled(true);
      } else {
        setEditingSalutationFieldType(undefined);
        setEditingSalutationRequiredFields([]);
        setEditingSalutationEnabled(false);
      }
      const processedFields = processFormFields(dynamicFieldData, []);
      setContactFormFields(processedFields);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      setFormTemplateId(null);
      setContactFormFields([]);
      toastError('Failed to load form configuration');
    } finally {
      setLoading(false);
    }
  }, [language, toastError]);

  useEffect(() => {
    loadContactFormData();
  }, [loadContactFormData]);

  useEffect(() => {
    if (user?.tenantId) {
      TenantReferenceDataService.setTenantId(user.tenantId);
    }
  }, [user?.tenantId]);

  useEffect(() => {
    const fetchCategoryKeys = async () => {
      if (!user || hasFetchedCategoryKeys.current) return;
      hasFetchedCategoryKeys.current = true;
      try {
        const tenantId = user.tenantId || 0;
        TenantReferenceDataService.setTenantId(tenantId);
        const response =
          await TenantReferenceDataService.getTemplateCategoryKeys();
        setAvailableFieldTypes(response || []);
      } catch (err) {
      }
    };

    fetchCategoryKeys();
  }, [user]);

  // Reset salutation editing state to match the loaded API data
  const resetSalutationEditState = () => {
    if (salutationData) {
      setEditingSalutationFieldType({
        fieldName: salutationData.dynamicFieldName,
        fieldId: salutationData.dynamicFieldId,
        fieldType: salutationData.dynamicFieldType,
      });
      // Filter dynamic fields to find those marked as salutation required
      const initialSalutationRequiredFields = dynamicFields
        .filter((field: any) => field.salutation === true)
        .map((field: any) => {
          // If field has dynamicFieldId (non-default), use that
          if (field.dynamicFieldId) {
            return String(field.dynamicFieldId);
          }
          // For default fields like "First Name" with salutation=true, check the field name
          if (field.dynamicFieldName === 'First Name' && field.salutation === true) {
            return 'first_name_static';
          }
          return String(field.dynamicFieldId);
        });
      setEditingSalutationRequiredFields(initialSalutationRequiredFields);
      setEditingSalutationEnabled(true);
    } else {
      setEditingSalutationFieldType(undefined);
      setEditingSalutationRequiredFields([]);
      setEditingSalutationEnabled(false);
    }
  };

  const handleEditClick = () => {
    const nonDefaultFields = contactFormFields.filter(
      (field) => field.default === false
    );
    const fieldsToEdit: FieldDefinitionRequest[] = nonDefaultFields.map(
      (field) => {
        return {
          key: String(field?.dynamicFieldId),
          label: field.dynamicFieldName,
          sortOrder: field.sortOrder,
          type: field.dynamicFieldType,
          required: field?.required,
        };
      }
    );
    // opening new field, when none exist
    if (fieldsToEdit.length === 0) {
      setFields([
        { key: '', type: '', label: '', sortOrder: 1, required: false },
      ]);
    } else {
      setFields(fieldsToEdit);
    }
    setIsEditing(true);
    resetSalutationEditState(); // Reset salutation editing state to match API data
  };

  const handleSave = async () => {
    try {
      const salutationPayload = dynamicFormRef.current?.getSalutationPayload();
      const payload = generateContactFormPayload(fields, availableFieldTypes, salutationPayload);

      // formTemplateId only will get once we add dynamic fields for first time
      if (formTemplateId)
        await ContactService.updateContactFormTemplate(formTemplateId, payload);
      else await ContactService.saveContactFormTemplate(payload);
      toastSuccess(t('success.formTemplateEditedSuccess'));
      loadContactFormData();
      setIsEditing(false);
      setFields([]);
    } catch (error) {
      toastError(t('error.failedSaveForm'));
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    resetSalutationEditState(); // Reset salutation editing state to match API data
  };

  const handlePreview = async () => {
    try {
      setLoading(true);

      const salutationPayload = dynamicFormRef.current?.getSalutationPayload();
      const payload = generateContactFormPayload(fields, availableFieldTypes, salutationPayload);

      // Call the preview API
      const previewResponse =
        await ContactService.previewContactFormTemplate(payload);

      // Process the response and set it to preview data
      const processedPreviewFields = processFormFields(
        previewResponse.dynamicField,
        []
      );
      setPreviewData(processedPreviewFields);
      setPreviewSalutationData(previewResponse?.salutationData || null);
      setIsPreviewing(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      toastError(t('error.failedPreviewForm'));
    } finally {
      setLoading(false);
    }
  };

  const closePreview = () => {
    setIsPreviewing(false);
    setPreviewData([]);
  };

  const handleDelete = async () => {
    if (!formTemplateId) return;

    try {
      setIsDeleting(true);
      await ContactService.deleteContactFormTemplate(formTemplateId);
      toastSuccess('Form template deleted successfully');
      loadContactFormData();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      toastError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    await handleDelete();
    setIsDeleteModalOpen(false);
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
  };

  if (loading) {
    return (
      <>
        {/* Button Skeleton */}
        <div className="flex justify-end">
          <div className="h-10 w-[140px] animate-pulse rounded bg-muted"></div>
        </div>
        <UserCardSkeleton />
      </>
    );
  }

  if (error) {
    return (
      <ErrorCard
        title={t('error.contactSettingTitle')}
        message={error}
        buttonText={t('common.tryAgain')}
        onAction={loadContactFormData}
        Icon={Contact}
      />
    );
  }

  return (
    <div className='relative'>
      {!isEditing && (
        <>
        <div className={`mb-2 absolute z-[100] ${isRTL ? 'left-[10px]' : 'right-[10px]'} mt-[14px]`}>
              <Button variant="minimal" onClick={handleEditClick} className="p-1">
                <div className="flex items-center gap-1">
                  <Pencil className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                  <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                  {t('label.edit')}
                  </span>
                </div>
              </Button>
              {formTemplateId && (
                <Button
                  variant="minimal"
                  className="p-1"
                  onClick={handleDeleteClick}
                >
                  <div className="flex items-center gap-1">
                    <Trash2 className="h-4 w-4 text-red-500 transition-colors group-hover:text-red-600" />
                  </div>
                </Button>
              )}
        </div>
        </>
      )}
      <div className="space-y-4">
        {!isPreviewing && !isEditing && (

            <ContactForm dynamicFieldData={dynamicFields} salutationData={salutationData} />
        )}

        {isEditing && !isPreviewing && (
          <div className='relative'>
            <div className={`mb-2 flex justify-end gap-2 absolute z-[100] ${isRTL ? 'left-[10px]' : 'right-[10px]'} mt-[10px]`}>
              <Button variant="ghost" onClick={handlePreview} className="group">
                <div className="flex items-center gap-1">
                  <Eye className="h-5 w-5 text-blue-500 transition-colors group-hover:text-purple-600" />
                  <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                    {t('common.preview')}
                  </span>
                </div>
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="group mb-2"
              >
                {/* <div className="flex items-center gap-1"> */}
                  <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                    {t('confirm.cancel')}
                  </span>
                {/* </div> */}
              </Button>
            </div>

            <div className="rounded-lg border border-gray-100 dark:border-gray-800">
              <div
                className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                // onClick={() => toggleSection('dynamicFields')}
              >
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  <h3 className="font-medium">{t('title.editFields')}</h3>
                </div>
              </div>
              {/* {expandedSections.dynamicFields && ( */}
                <div className="border-t bg-muted/20 p-4">
                  <TemplateEditForm
                    ref={dynamicFormRef}
                    fields={fields}
                    setFields={setFields}
                    availableFieldTypes={availableFieldTypes}
                    showSalutation={true}
                    salutationFieldType={editingSalutationFieldType}
                    onSalutationFieldTypeChange={setEditingSalutationFieldType}
                    salutationFields={editingSalutationRequiredFields}
                    onSalutationFieldsChange={setEditingSalutationRequiredFields}
                    salutationEnabled={editingSalutationEnabled}
                    onSalutationToggle={setEditingSalutationEnabled}
                  />
                </div>
              {/* )} */}
            </div>

            <div className="flex justify-end gap-3 pt-6">
              <Button onClick={handleSave}>{t('confirm.saveSettings')}</Button>
            </div>
          </div>
        )}
        {isPreviewing && (
          <div className='relative'>
          <div className={`mb-2 absolute z-[100] ${isRTL ? 'left-[10px]' : 'right-[10px]'} mt-[13px]`}>
            <Button variant="outline" className="group" onClick={closePreview}>
              <div className="flex items-center gap-1">
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                 {t('confirm.closePreview')}
                </span>
              </div>
            </Button>
          </div>
          </div>
        )}

        {isPreviewing && (
          // <div className="rounded-lg border border-gray-100 dark:border-gray-800">
          //   <div className="border-t bg-muted/20 p-4">
              <DynamicForm
                formTitle={t('title.contactTemplate')}
                fields={convertToFormFields(previewData)}
                isLoading={false}
                isSubmitting={false}
                onSubmit={() => {}}
                onCancel={() => {}}
                initialValues={{}}
                isEditMode={false}
                viewOnly={true}
                salutationData={previewSalutationData}
              />
          //   </div>
          // </div>
        )}
      </div>
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title={t('confirm.areYouSure')}
        message={t('confirm.irreversible')}
        confirmText={t('confirm.delete')}
        cancelText={t('confirm.cancel')}
        isLoading={isDeleting}
        variant="danger"
      />
    </div>
  );
};

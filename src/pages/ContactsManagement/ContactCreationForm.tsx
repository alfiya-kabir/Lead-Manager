import { useEffect, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import GradientArrowLeft from "@/components/ui/GradientArrowLeft";
import { useToast } from '@/contexts/ToastContext';
import { useAuthStore } from '@/store';
import ContactService from '@/services/contact-service';
import type { FormField } from "@/types/forms";
import type { Contact } from "@/types/contact-types";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { FormSkeleton } from "@/components/ui/Skeleton";
import { toCamelCase } from "@/lib/utils";

interface Props {
  onContactCreated?: () => void;
  onCancel?: () => void;
  contactToEdit?: Contact | null;
  contactId?: number | null; // Add contactId prop
  isEditMode?: boolean; // Add isEditMode prop
}

export function ContactCreationForm({
  onContactCreated,
  onCancel,
  contactToEdit,
  contactId,
  isEditMode = false
}: Props) {
  const { t } = useTranslation('forms');
  const { success, error } = useToast();
  const user = useAuthStore(state => state.user);
  const [fields, setFields] = useState<FormField[]>([]);
  const [templateId, setTemplateId] = useState<number>(1);
  const [storedContactId, setStoredContactId] = useState<number | null>(null); // Store the contact ID for edit mode
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [salutationData, setSalutationData] = useState<any>(null);

  // Initialize form values from contactToEdit when available
  const [initialValues, setInitialValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        let apiResponse;

        if (isEditMode && contactId) {
          // For edit mode with contactId from URL
          apiResponse = await ContactService.getContactById(contactId);
        } else if (contactToEdit) {
          // For edit mode with contactToEdit prop (backward compatibility)
          apiResponse = await ContactService.getContactById(contactToEdit.id);
        } else {
          // For create mode, fetch the template
          apiResponse = await ContactService.getContactFormTemplate();
        }

        // Extract dynamic fields from API response
        let templateFields: FormField[] = [];

        if (apiResponse?.dynamicField && Array.isArray(apiResponse.dynamicField)) {
          templateFields = apiResponse.dynamicField;
        }

        setSalutationData(apiResponse?.salutationData || null);

        // Store the templateId from API response
        setTemplateId(apiResponse?.templateId || 1);

        // Store the contact ID for edit mode
        if (isEditMode) {
          if (contactId) {
            setStoredContactId(contactId);
          } else if (contactToEdit) {
            setStoredContactId(contactToEdit.id);
          }
        }

        const userTypeField = templateFields.find(f => toCamelCase(f.dynamicFieldName) === 'userType');
        const currentUserType = userTypeField?.value?.toLowerCase();

        // Store all fields for form rendering but separate for payload creation
        const processedFields = templateFields.map(field => {
          if (isEditMode && toCamelCase(field.dynamicFieldName) === 'userType' && (currentUserType === 'customer' || currentUserType === 'prospects')) {
            return { ...field, disabled: true };
          }
          return { ...field, salutation: (field as any).salutation };
        });
        setFields(processedFields);

        // For edit mode, set initial values from the response
        if (isEditMode && apiResponse?.dynamicField && Array.isArray(apiResponse.dynamicField)) {
          const values: Record<string, any> = {
            name: apiResponse.name || '',
            email: apiResponse.email || '',
            phoneNumber: apiResponse.phoneNumber || '',
            tags: apiResponse.tags || '',
            address: apiResponse.address || '',
            notes: apiResponse.notes || '',
            sourceType: apiResponse.sourceType || '',
            userType: apiResponse.userType || '',
            id: apiResponse.templateId || 1
          };

          // Add dynamic field values from the API response
          apiResponse.dynamicField.forEach((field: any) => {
            if (field.value !== undefined) {
              const fieldName = toCamelCase(field.dynamicFieldName);
              values[fieldName] = field.value;

              // If the field has a salutation, set its value in the form
              if (field.salutation && field.salutationValue) {
                values[`${fieldName}Salutation`] = field.salutationValue;
              }
            }
          });

          // This might be for a top-level salutation, keeping it for now
          if (apiResponse.salutation) {
            values.salutation = apiResponse.salutation;
          }

          setInitialValues(values);
        }

      } catch (err: any) {
        error("Error", "Could not load form data. Please try again.");
        setFields([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactId, contactToEdit?.id, isEditMode]); // Fetch data when contactId or modes change

  const handleSubmit = useCallback(async (data: { [key: string]: any }) => {
    if (!user) {
      error("Error", "User not authenticated");
      return;
    }

    setIsSubmitting(true);
    try {
      // Separate fields based on default property
      const defaultFields = fields.filter(field => field.default === true);
      const dynamicFields = fields.filter(field => field.default === false);

      // Separate fields based on default property for dynamic fields
      const dynamicFieldJson = dynamicFields.map(field => {
        const fieldName = toCamelCase(field.dynamicFieldName);
        const salutationFieldName = `${fieldName}Salutation`;
        const hasDynamicSalutation = field.salutation && data[salutationFieldName];
        let fieldValue;

        if (field.dynamicFieldType === 'BOOLEAN' || (field.dynamicFieldType === 'CHECKBOX' && (!field.dataItem || field.dataItem.length === 0))) {
          fieldValue = !!data[fieldName];
        } else if (field.dynamicFieldType === 'CHECKBOX' && field.dataItem && field.dataItem.length > 0) {
          fieldValue = data[fieldName] ? String(data[fieldName]) : '';
        } else if (field.dynamicFieldType === 'MULTISELECT') {
          fieldValue = data[fieldName] ? String(data[fieldName]) : '';
        } else {
          fieldValue = data[fieldName]?.toString() || '';
        }

        return {
          fieldId: field.dynamicFieldId,
          sortOrder: field.sortOrder,
          uiLabel: field.dynamicFieldName,
          value: fieldValue,
          salutationValue: hasDynamicSalutation ? data[salutationFieldName] : undefined,
          isSalutation: hasDynamicSalutation ? true : undefined,
        };
      }).filter(df => df.value !== '');

      let contactData: any = {
        firstName: data.firstName || '',
        middleName: data.middleName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phoneNumber: data.phone || '',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : data.tags || '',
        address: data.address || '',
        notes: data.notes || '',
        sourceType: data.sourceType || '',
        userType: data.userType || '',
        templateId: templateId,
        dynamicFieldJson,
      };

      // Handle static salutation for firstName
      const staticFirstNameField = fields.find(f => toCamelCase(f.dynamicFieldName) === 'firstName');
      if (staticFirstNameField && staticFirstNameField.salutation) {
        const salutationValue = data.firstNameSalutation;
        if (salutationValue) {
          contactData.staticSalutationValue = salutationValue;
        }
      }
      if (isEditMode) {
        // Only add the id field for updates, not for creates or copies
        const idToUse = storedContactId || contactId || (contactToEdit?.id);
        if (idToUse) {
          contactData.id = idToUse;
        }
      }

      if (isEditMode) {
        const idToUse = storedContactId || contactId || (contactToEdit?.id);
        if (!idToUse) {
          throw new Error("Contact ID is required for update");
        }
        await ContactService.updateContact(idToUse, contactData as Omit<Contact, 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>);
        success(t('success.title'), t('success.contactUpdated'));
      } else {
        await ContactService.createContact(contactData as Omit<Contact, 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>);
        success(t('success.title'), t('success.contactCreated'));
      }

      onContactCreated?.();
    } catch (err: any) {
      error(
        isEditMode ? t('error.failedToUpdateContact') : t('error.failedToCreateContact'),
        err.message || t('error.genericContactError')
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [onContactCreated, success, error, user, t, fields, contactToEdit, templateId, storedContactId, contactId, isEditMode]); // Added missing dependency: isCopyMode

  const getFormTitle = () => {
    if (isEditMode) return t('label.editContact', 'Edit Contact');
    return t('label.createNewContact');
  };
  const getSubmitButtonText = () => {
    if (isEditMode) return 'label.updateContact';
    return 'label.createContact';
  };


  return (
    <div className="w-full">

      {isLoading ? (
        <div className="mt-4">
          <FormSkeleton fieldCount={6} />
        </div>
      ) : (
        <DynamicForm
          formTitle={getFormTitle()}
          fields={fields}
          isLoading={isLoading}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={() => onContactCreated?.()}
          initialValues={initialValues}
          isEditMode={!!contactToEdit}
          submitButtonTranslationKey={getSubmitButtonText()}
          salutationData={salutationData}
        />
      )}
    </div>
  );
}
import { useState } from 'react';
import { FormBuilderService } from '@/services/form-builder-service';
import { useToast } from '@/contexts/ToastContext';
import { handleApiError } from '@/lib/api-client';
import { mergeFieldProperties } from '../utils';
import { generateFormHTML, generateEmbedJS } from '../utils/formGenerator';
import type { FormBuilderField } from '@/types/form-builder';

interface UseFormPublisherProps {
  formId?: string | number;
  fields: FormBuilderField[];
  formMetadata: {
    title: string;
    description: string;
    thankYouMessage: string;
  };
  formStyles: any;
  user: any;
  setIsDirty: (dirty: boolean) => void;
  onNavigateBack?: (shouldRefresh?: boolean) => void;
}

export const useFormPublisher = ({
  formId,
  fields,
  formMetadata,
  formStyles,
  user,
  setIsDirty,
  onNavigateBack
}: UseFormPublisherProps) => {
  const [loadingAction, setLoadingAction] = useState<'publish' | 'draft' | null>(null);
  const { success, error } = useToast();

  const generateFormPayload = () => {
    return {
      title: formMetadata.title,
      description: formMetadata.description,
      successMessage: formMetadata.thankYouMessage,
      formStyle: formStyles,
      fields: fields.map((field, index) => {
        // Get the original property schema from cache (set when PropertiesPanel fetched it)
        const targetId = field.configId || field.id;
        const cachedProps = FormBuilderService.getCachedProperties(targetId);
        
        // Merge current field values into the original schema for a complete API-ready properties list
        const properties = cachedProps ? mergeFieldProperties(cachedProps, field) : [];

        // If field.configId exists, it's an existing field from the API.
        // We use its value as 'fieldsId' in the payload.
        const fieldData: any = {
          type: field.type,
          sortOrder: index + 1,
          properties,
        };

        if (field.fieldsId) {
          fieldData.fieldsId = field.fieldsId;
        }

        return fieldData;
      })
    };
  };

  const handleSaveDraft = async () => {
    try {
      setLoadingAction('draft');
      const payload = {
        ...generateFormPayload(),
        isDraft: true
      };

      let formUuid;
      if (formId) {
       const response = await FormBuilderService.updateForm(formId, payload);
       formUuid = response?.formUuid;
      } else {
        const responseData = await FormBuilderService.publishForm(payload);
        formUuid = responseData?.formUuid;
      }
      
      if (formUuid) {
        const htmlContent = generateFormHTML(fields, formMetadata.title, formMetadata.description, formStyles, formMetadata.thankYouMessage, user?.tenantId, formUuid);
        const embedCode = generateEmbedJS(fields, formMetadata.title, formMetadata.description, formStyles, formMetadata.thankYouMessage, user?.tenantId, formUuid);
        await FormBuilderService.uploadFormFiles(
          formUuid,
          { htmlContent, jsContent: embedCode },
          true
        );
      }

      success('Draft saved successfully!');
      setIsDirty(false);
      onNavigateBack?.(true);
    } catch (err) {
      error(handleApiError(err as any));
    } finally {
      setLoadingAction(null);
    }
  };

  const handlePublish = async () => {
    try {
      setLoadingAction('publish');
      const payload = {
        ...generateFormPayload(),
        isDraft: false
      };

      let formUuid;
      if (formId) {
        const responseData = await FormBuilderService.updateForm(formId, payload);
        formUuid = responseData?.formUuid;
      } else {
        const responseData = await FormBuilderService.publishForm(payload);
        formUuid = responseData?.formUuid;
      }

      if (formUuid) {
        const htmlContent = generateFormHTML(fields, formMetadata.title, formMetadata.description, formStyles, formMetadata.thankYouMessage, user?.tenantId, formUuid);
        const embedCode = generateEmbedJS(fields, formMetadata.title, formMetadata.description, formStyles, formMetadata.thankYouMessage, user?.tenantId, formUuid);
        // downloadHTMLFile(embedCode, 'form-embed.js');
        await FormBuilderService.uploadFormFiles(
          formUuid,
          { htmlContent, jsContent: embedCode },
          false
        );
      }

      success('Form published successfully!');
      setIsDirty(false);
      onNavigateBack?.(true);
    } catch (err) {
      error(handleApiError(err as any));
    } finally {
      setLoadingAction(null);
    }
  };

  return {
    handleSaveDraft,
    handlePublish,
    loadingAction
  };
};

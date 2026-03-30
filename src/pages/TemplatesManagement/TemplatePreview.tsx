import { ChevronDown, ChevronUp, FileText, Loader2, Settings } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CommonFieldRenderer } from '@/components/forms/CommonFieldRenderer';
import type { DynamicField } from '@/types/lead-types';
import type { FormField } from '@/types/forms';
import { toCamelCase } from '@/lib/utils';

export interface PreviewDynamicField extends Partial<DynamicField> {
  fieldId?: number;
}

export interface TemplatePreviewData {
  dynamicFields: PreviewDynamicField[];
}


interface TemplatePreviewProps {
  previewData: TemplatePreviewData | null;
  isPreviewLoading: boolean;
  showOnlyDynamicFields?: boolean;
  availableFieldTypes?: any[]; // The list of all available fields with full definitions
}

export function TemplatePreview({
  previewData,
  isPreviewLoading,
  showOnlyDynamicFields = false,
  availableFieldTypes = [],
}: TemplatePreviewProps) {
  const { t } = useTranslation('forms');
  const [isBasicOpen, setIsBasicOpen] = useState(true);
  const [isAdditionalOpen, setIsAdditionalOpen] = useState(true);

  if (isPreviewLoading) {
    return (
      <div className="flex h-24 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!previewData || !previewData.dynamicFields?.length) {
    return (
      <p className="text-center text-sm text-gray-500">
        No preview available.
      </p>
    );
  }

  const fieldsToRender = (previewData.dynamicFields || [])
    .map(field => {
      let completeField: FormField | null = null;
      if (field.fieldId && !field.dynamicFieldName) {
        const fullFieldInfo = availableFieldTypes.find(f => f.id === field.fieldId);
        if (fullFieldInfo) {
          completeField = {
            dynamicFieldId: fullFieldInfo.id,
            dynamicFieldName: fullFieldInfo.categoryName,
            dynamicFieldType: fullFieldInfo.fieldType,
            dataItem: fullFieldInfo.dataItem || [],
            sortOrder: field.sortOrder as number,
            required: fullFieldInfo.required || false,
            default: false,
            isEditable: (field as any).isEditable ?? true,
          };
        }
      } else {
        completeField = {
          ...field,
          dynamicFieldId: field.dynamicFieldId || field.fieldId || 0,
          required: field.required || false,
          sortOrder: field.sortOrder as number,
          dynamicFieldName: field.dynamicFieldName as string,
          dynamicFieldType: field.dynamicFieldType as FormField['dynamicFieldType'],
          default: (field as any).default ?? false,
          isEditable: (field as any).isEditable ?? true,
        };
      }
      return completeField;
    })
    .filter((field): field is FormField => field !== null)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const previewValues: Record<string, any> = {};
  fieldsToRender.forEach(field => {
    const fieldName = toCamelCase(field.dynamicFieldName);
    previewValues[fieldName] = '';
  });

  const { control } = useForm({ defaultValues: previewValues });

  const basicFields = fieldsToRender.filter(f => f.default);
  const additionalFields = fieldsToRender.filter(f => !f.default);

  return (
    <div className="space-y-4">
      {/* Legend/Indicator for Editable Fields */}
      {/* <div className="flex items-center gap-3 px-4 py-2 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200 mb-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800 text-[10px] font-bold px-2 py-0 rounded-full">Editable</Badge>
            <span className="text-gray-600 dark:text-gray-400">Field is editable in lead form.</span>
          </div>
          <div className="flex items-center gap-2 border-l border-blue-100 dark:border-blue-800 pl-4">
            <Badge className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-[10px] font-bold px-2 py-0 border border-gray-200 dark:border-gray-700 rounded-full">Editable</Badge>
            <span className="text-gray-600 dark:text-gray-400">Field is not editable.</span>
          </div>
        </div>
      </div> */}

      {/* Basic Information Section */}
      {basicFields.length > 0 && (
        <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
          <div
            className="flex justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setIsBasicOpen(!isBasicOpen)}
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{t('label.basicInformation')}</h3>
            </div>
            {isBasicOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
          {isBasicOpen && (
            <div className="p-4 border-t bg-muted/20">
              {/* <p className="text-xs italic text-muted-foreground mb-2">{t('label.basicFieldsNonEditable')}</p> */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                {basicFields.map((field, index) => (
                  <CommonFieldRenderer
                    key={field.dynamicFieldId || index}
                    field={{ ...field, dataItem: field.dataItem || [] }}
                    control={control}
                    disabled={true}
                    isSubmitting={false}
                    isSubmitted={false}
                    showEditableStatus={false}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Additional Information Section */}
      {additionalFields.length > 0 && (
        <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
          <div
            className="flex justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setIsAdditionalOpen(!isAdditionalOpen)}
          >
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{t('label.additionalInformation')}</h3>
            </div>
            {isAdditionalOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
          {isAdditionalOpen && (
            <div className="p-4 border-t bg-muted/20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {additionalFields.map((field, index) => (
                <CommonFieldRenderer
                  key={field.dynamicFieldId || index}
                  field={{ ...field, dataItem: field.dataItem || [] }}
                  control={control}
                  disabled={true}
                  isSubmitting={false}
                  isSubmitted={false}
                  showEditableStatus={false}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {fieldsToRender.length === 0 && (
        <p className="text-center text-sm text-gray-500">
          No fields defined.
        </p>
      )}
    </div>
  );
}
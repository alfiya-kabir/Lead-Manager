/**
 * Utilities for processing and sorting form fields
 */

import { toCamelCase } from '@/lib/utils';
import type { FormField, DynamicFormPayload } from '@/types/forms';
import type { DynamicField, SourceTypeOption } from '@/types/lead-types';

/**
 * Separate fields into default and custom groups
 */
export const separateDefaultFields = (fields: FormField[]) => {
  const defaultFields = fields.filter((field) => field.default === true);
  const customFields = fields.filter((field) => field.default === false);
  return { defaultFields, customFields };
};

/**
 * Sort fields by sortOrder
 */
export const sortFieldsByOrder = (fields: FormField[]) => {
  return [...fields].sort((a, b) => a.sortOrder - b.sortOrder);
};

/**
 * Check if field is required
 * All fields are required EXCEPT email and phone
 */
export const isFieldRequired = (fieldType: string, fieldName: string) => {
  if (fieldType === 'EMAIL' || fieldType === 'PHONE') {
    return false;
  }
  return true;
};

/**
 * Generate placeholder text from field name
 */
export const generatePlaceholder = (fieldName: string) => {
  return `Enter ${fieldName.toLowerCase()}`;
};

/**
 * Process and prepare all fields for rendering
 */
export const processFormFields = (
  fields: FormField[],
  sourceTypeOptions: SourceTypeOption[]
) => {
  // Separate fields
  const { defaultFields, customFields } = separateDefaultFields(fields);

  // Sort both groups
  const sortedDefaultFields = sortFieldsByOrder(defaultFields);
  const sortedCustomFields = sortFieldsByOrder(customFields);

  // Combine and process
  const processedFields = [...sortedDefaultFields, ...sortedCustomFields].map(
    (field) => {
      // Normalize name to handle variations (e.g., "Source Type" or "SourceType")
      const normalizedName = field.dynamicFieldName
        .toLowerCase()
        .replace(/\s+/g, '');

      // Special handling for Source Type
      if (normalizedName === 'sourcetype' && field?.dataItem?.length === 0) {
        const sourceTypeDataItems = sourceTypeOptions.map((option, index) => ({
          sortOrder: index + 1,
          itemLabel: option.displayName, // what user sees
          itemValue: option.code, // what you send to backend on submit
        }));

        return {
          ...field,
          dataItem: sourceTypeDataItems,
        };
      }

      return field;
    }
  );

  return processedFields;
};

/**
 * Creates a payload structure for lead update based on field types
 */
export const dynamicFormCreatePayload = (
  formData: { [key: string]: any },
  fields: FormField[]
): DynamicFormPayload => {
  // Initialize the payload with dynamicFields array
  const payload: DynamicFormPayload = {
    dynamicFields: []
  };

  // Create a mapping from normalized field names to field objects for flexible matching
  const normalizedFieldMap: { [key: string]: FormField } = {};
  fields.forEach(field => {
    // Normalize the field name by removing spaces and converting to lowercase for comparison
    const normalizedKey = field.dynamicFieldName.replace(/\s+/g, '').toLowerCase();
    normalizedFieldMap[normalizedKey] = field;
  });

  // Process each form data entry
  Object.entries(formData).forEach(([key, value]) => {
    // Normalize the form data key for comparison
    const normalizedKey = key.replace(/\s+/g, '').toLowerCase();
    const field = normalizedFieldMap[normalizedKey];

    if (field && field.default === true) {
      // This is a static field (default=true), add directly to payload root
      // Convert field name to camelCase to match the format expected by the backend
      const camelCaseFieldName = toCamelCase(field.dynamicFieldName);

      payload[camelCaseFieldName] = value;
    } else if (field && field.default === false) {
      // This is a dynamic field (default=false), add to dynamicFields array
      payload.dynamicFields.push({
        uiLabel: field.dynamicFieldName,
        fieldType: field.dynamicFieldType || 'TEXT',
        value,
        sortOrder: field.sortOrder || 0,
      });
    } else {
      // If field doesn't exist in the fieldMap, we'll treat it as dynamic
      // This handles cases where the form data might have extra properties
      payload.dynamicFields.push({
        uiLabel: key,
        fieldType: 'TEXT',
        value,
        sortOrder: 0,
        defaultValue: false
      });
    }
  });

  return payload;
};

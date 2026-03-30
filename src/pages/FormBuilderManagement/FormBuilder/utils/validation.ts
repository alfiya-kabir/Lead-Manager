import type { FormBuilderField } from '@/types/form-builder';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates form fields for common constraints.
 * Currently checks if Read Only fields have a default value.
 */
export const validateFormFields = (fields: FormBuilderField[]): ValidationResult => {
  const errors: string[] = [];

  fields.forEach(field => {
    // If a field is Read Only, defaultValue is mandatory.
    // Purely hidden fields (not readOnly) defaultValue is optional not mandatory.
    if (field.readOnly && !field.defaultValue) {
      errors.push(`Field "${field.label}" is Read Only but has no Default Value.`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

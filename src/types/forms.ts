import type { DynamicFieldType } from './lead-types';

export interface FormFieldOption {
  sortOrder: number;
  itemLabel: string;
}

export interface FormFieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
}

export interface FormFieldLayout {
  colSpan?: 1 | 2;
}

export interface FormField {
  dynamicFieldId?: number;
  dynamicFieldType: DynamicFieldType;
  dynamicFieldName: string;
  required: boolean; // ← Backend determines required (not optional anymore)
  sortOrder: number;
  default?: boolean; // ← ONLY for sorting, NOT for validation
  dataItem?: FormFieldOption[];
  layout?: FormFieldLayout;
  validation?: FormFieldValidation;
  value?: any;
  disabled?: boolean;
  prefixComponent?: FormField;  // Can hold another field definition for prefix rendering for salutation
  salutation?: boolean;
  isEditable?: boolean;
  label?: string;
  formFieldName?: string;
  helperText?: string;
  dependsOn?: {
    field: string;
    value: any;
  };
}

export interface BaseFieldProps {
  field: FormField;
  value: any;
  error?: string;
  touched?: boolean;
  onChange: (fieldName: string, value: any) => void;
  onBlur: (fieldName: string) => void;
  disabled?: boolean;
}

/**
 * Common payload type for dynamic forms that can contain both static and dynamic fields
 */
export interface DynamicFormPayload {
  dynamicFields: Array<{
    uiLabel: string;
    fieldType: DynamicFieldType;
    value: any;
    sortOrder: number;
    defaultValue?: boolean;
  }>;
  [key: string]: any; // Allow additional properties for static fields
}


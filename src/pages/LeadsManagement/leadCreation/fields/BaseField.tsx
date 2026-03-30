/**
 * Base wrapper component for all form fields
 * Handles common layout, labels, validation errors, and required indicators
 */

import type { DynamicField } from '@/types/lead-types';
import { isFieldRequired } from '@/utils/lead-fields-utils';
import React from 'react';

interface BaseFieldProps {
  field: DynamicField;
  children: React.ReactNode;
  error?: string;
  touched?: boolean;
  required?: boolean;
}

export const BaseField: React.FC<BaseFieldProps> = ({
  field,
  children,
  error,
  touched = false,
  required,
}) => {
  // Determine if field should show required indicator
  const showRequiredIndicator = field?.required
    // required ?? isFieldRequired(field.dynamicFieldType, field.dynamicFieldName);

  // Determine if we should show error
  const showError = touched && error;

  return (
    <div className="space-y-2">
      {/* Label with required indicator */}
      <label className="block text-sm font-medium text-foreground">
        {field.dynamicFieldName}
        {showRequiredIndicator && <span className="ml-1 text-red-500">*</span>}
      </label>

      {/* Field content */}
      {children}

      {/* Error message */}
      {showError && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {/* Helper text (optional - can be added later) */}
      {/* {field.description && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )} */}
    </div>
  );
};

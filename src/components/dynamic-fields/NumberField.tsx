/**
 * Number input field component
 * Handles NUMBER dynamicFieldType with numeric validation
 */

import React from 'react';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';

export const NumberField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled,
}) => {
  const generatePlaceholder = useGeneratePlaceholder();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow empty values or valid numbers
    if (val === '' || /^\d+$/.test(val)) {
      onChange(field.dynamicFieldName, val);
    }
  };

  const handleBlur = () => {
    onBlur(field.dynamicFieldName);
  };

  return (
    <input
      type="number"
      value={value || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      disabled={disabled}
      min="0"
      step="1"
      placeholder={generatePlaceholder(field.dynamicFieldName)}
      className={`
        h-12 w-full rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 focus:bg-gray-50 dark:focus:bg-gray-900
        ${error ? 'border-red-500 focus:ring-red-500' : ''}
      `}
    />
  );
};
/**
 * Date input field component
 * Handles both DATETIME and DATE dynamicFieldTypes with date picker
 */

import React from 'react';
import { DatePicker } from '@/components/ui/DatePicker';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';

export const DateField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled,
}) => {
  const handleChange = (date: Date | null) => {
    if (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      onChange(field.dynamicFieldName, formattedDate);
    } else {
      onChange(field.dynamicFieldName, '');
    }
    onBlur(field.dynamicFieldName);
  };

  const generatePlaceholder = useGeneratePlaceholder();
  const dateValue = value ? new Date(value) : null;

  return (
    <DatePicker
      value={dateValue}
      onChange={handleChange}
      placeholder={generatePlaceholder(field.dynamicFieldName)}
      disabled={disabled}
      error={error}
    />
  );
};
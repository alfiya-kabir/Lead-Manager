/**
 * Time input field component
 * Handles TIME dynamicFieldType with time picker
 */

import React from 'react';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';
import { TimePicker } from '@/components/ui/TimePicker';

export const TimeField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled,
}) => {
  const generatePlaceholder = useGeneratePlaceholder();

  const handleChange = (time: string | null) => {
    onChange(field.dynamicFieldName, time);
    onBlur(field.dynamicFieldName);
  };

  return (
    <TimePicker
      value={value || null}
      onChange={handleChange}
      placeholder={generatePlaceholder(field.dynamicFieldName)}
      disabled={disabled}
      error={error}
    />
  );
};
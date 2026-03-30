/**
 * Text input field component
 * Handles TEXT dynamicFieldType with proper validation and styling
 */

import React from 'react';
import { Input } from '@/components/ui/Input';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';
// import { generatePlaceholder } from '@/utils/lead-fields-utils';


export const TextField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(field.dynamicFieldName, e.target.value);
  };

  const handleBlur = () => {
    onBlur(field.dynamicFieldName);
  };
  const generatePlaceholder = useGeneratePlaceholder();

  return (
    <Input
      type="text"
      value={value || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={field.placeholder || generatePlaceholder(field.dynamicFieldName)}
      disabled={disabled}
      className={`
        ${error && touched ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
      `}
    />
  );
};
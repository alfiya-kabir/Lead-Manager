/**
 * Email input field component
 * Handles EMAIL dynamicFieldType with email validation
 */

import React from 'react';
import { Input } from '@/components/ui/Input';
import type { BaseFieldProps } from '@/types/lead-types';
// import { generatePlaceholder } from '@/utils/lead-fields-utils';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';


export const EmailField: React.FC<BaseFieldProps> = ({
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
      type="email"
      value={value || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={generatePlaceholder(field.dynamicFieldName)}
      disabled={disabled}
      className={`
        ${error && touched ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
      `}
    />
  );
};
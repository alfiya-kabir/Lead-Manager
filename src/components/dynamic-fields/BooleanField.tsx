/**
 * Boolean/Checkbox field component
 * Handles BOOLEAN dynamicFieldType with single checkbox
 */

import React from 'react';
import { Switch } from '@/components/ui/switch';
import type { BaseFieldProps } from '@/types/lead-types';

export const BooleanField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled
}) => {
  const handleChange = (checked: boolean) => {
    onChange(field.dynamicFieldName, checked);
  };

  const fieldId = `switch-${field.dynamicFieldName}`;

  return (
    <div className="flex items-center pt-2">
      <Switch
        id={fieldId}
        checked={value || false}
        onCheckedChange={handleChange}
        disabled={disabled}
        className={`
          ${error && touched ? 'border-red-500 data-[state=checked]:bg-red-500' : ''}
        `}
      />
    </div>
  );
};
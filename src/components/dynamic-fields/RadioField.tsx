/**
 * Radio button group field component
 * Handles RADIO dynamicFieldType
 */

import React from 'react';
import { Label } from '@/components/ui/Label';
import type { BaseFieldProps } from '@/types/lead-types';

export const RadioField: React.FC<BaseFieldProps> = ({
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
    onBlur(field.dynamicFieldName);
  };

  const sortedOptions = [...(field.dataItem || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-2 pt-2">
      {sortedOptions.map((option) => (
        <div key={option.sortOrder} className="flex items-center space-x-2">
          <input
            type="radio"
            id={`${field.dynamicFieldName}-${option.itemLabel}`}
            name={field.dynamicFieldName}
            value={option.itemLabel}
            checked={value === option.itemLabel}
            onChange={handleChange}
            disabled={disabled}
            className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
          />
          <Label htmlFor={`${field.dynamicFieldName}-${option.itemLabel}`}>
            {option.itemLabel}
          </Label>
        </div>
      ))}
      {error && touched && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
};

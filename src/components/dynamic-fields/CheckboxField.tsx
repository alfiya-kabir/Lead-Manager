/**
 * Checkbox group field component
 * Handles CHECKBOX dynamicFieldType with multiple checkboxes
 */

import React from 'react';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import type { BaseFieldProps } from '@/types/lead-types';

export const CheckboxField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled
}) => {
  // Convert comma-separated string value to array for internal use
  const selectedValues = typeof value === 'string' ? value.split(', ').filter(v => v.trim() !== '') : [];

  const handleChange = (checked: boolean, optionValue: string) => {
    const newValues = checked
      ? [...selectedValues, optionValue]
      : selectedValues.filter((v) => v !== optionValue);
    // Convert array back to comma-separated string for form submission
    const newValue = newValues.join(', ');
    onChange(field.dynamicFieldName, newValue);
    onBlur(field.dynamicFieldName);
  };

  const sortedOptions = [...(field.dataItem || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-2 pt-2">
      {sortedOptions.map((option) => (
        <div key={option.sortOrder} className="flex items-center space-x-2">
          <Checkbox
            id={`${field.dynamicFieldName}-${option.itemLabel}`}
            checked={selectedValues.includes(option.itemLabel)}
            onCheckedChange={(checked) => handleChange(Boolean(checked), option.itemLabel)}
            disabled={disabled}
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

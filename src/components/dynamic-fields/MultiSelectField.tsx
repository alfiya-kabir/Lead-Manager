/**
 * Multi-select dropdown field component
 * Handles MULTISELECT dynamicFieldType with react-select
 */

import React from 'react';
import Select from 'react-select';
import type { BaseFieldProps } from '@/types/lead-types';
import type { FormFieldOption } from '@/types/forms';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';

// Define the type for react-select option
interface OptionType {
  value: string;
  label: string;
}

export const MultiSelectField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
  disabled,
}) => {
  const generatePlaceholder = useGeneratePlaceholder();

  // Convert comma-separated string value to array for internal use
  const selectedValues = typeof value === 'string' ? value.split(', ').filter(v => v.trim() !== '') : [];

  // The field.dataItem in lead-types is slightly different from forms.ts
  // But both have itemLabel property, so we can cast it
  const dataItem = field.dataItem as FormFieldOption[] || [];

  // Convert the dataItem to react-select options format
  const options: OptionType[] = dataItem
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(option => ({
      value: option.itemLabel,
      label: option.itemLabel
    }));

  // Create react-select compatible selected options
  const selectedOptions = options.filter(option =>
    selectedValues.includes(option.value)
  );

  const handleChange = (selected: any) => {
    // Extract the values from selected options
    const newValues = selected ? selected.map((option: OptionType) => option.value) : [];
    // Convert array back to comma-separated string for form submission
    const newValue = newValues.join(', ');
    onChange(field.dynamicFieldName, newValue);
  };

  // Custom styles for react-select to match Input component styling
  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      height: '48px', // Match the h-12 (48px) height
      minHeight: '48px',
      border: error
        ? '2px solid hsl(var(--destructive))' // border-red-500
        : '1px solid hsl(var(--border))',
      borderRadius: '0.5rem', // rounded-lg
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', // shadow-sm
      // backgroundColor: state.isDisabled
      //   ? 'hsl(var(--muted))' // bg-gray-100 equivalent for disabled state
      //   : 'hsl(var(--input))', // bg-gray-50 dark:bg-gray-900 to match textarea and other inputs
      backgroundColor: state.isDisabled
      ? 'hsl(var(--muted))'
      : 'hsl(var(--muted) / 0.6)',
      '&:hover': {
        border: error
          ? '2px solid hsl(var(--destructive))'
          : '1px solid hsl(var(--border))',
      },
      ...(state.isFocused && {
        border: error
          ? '2px solid hsl(var(--destructive))' // border-red-500
          : '2px solid hsl(var(--ring))', // focus:border-primary-500, focus:ring-primary-500
        boxShadow: '0 0 0 2px hsla(var(--ring), 0.3)', // focus:ring-2 focus:ring-primary-500 focus:ring-offset-0
      }),
      ...(state.isDisabled && {
        opacity: 0.5,
        cursor: 'not-allowed',
      }),
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--muted-foreground))', // text-gray-500 dark:text-gray-400 (placeholder:text-gray-500 dark:placeholder:text-gray-400)
      fontSize: '0.875rem', // text-sm
      opacity: 0.7,
    }),
    input: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--foreground))', // text-gray-900 dark:text-gray-100
      fontSize: '0.875rem', // text-sm
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--foreground))', // text-gray-900 dark:text-gray-100
      fontSize: '0.875rem', // text-sm
    }),
    menu: (provided: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--popover))', // bg-white dark:bg-gray-800
      border: '1px solid hsl(var(--border))',
      borderRadius: '0.5rem', // rounded-lg
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', // shadow-lg
      zIndex: 9999,
    }),
    menuList: (provided: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--popover))',
      padding: '0.25rem', // p-1
      '&::-webkit-scrollbar': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'hsl(var(--muted))',
      },
      '&::-webkit-scrollbar-thumb': {
        background: 'hsl(var(--border))',
        borderRadius: '4px',
      },
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? 'hsl(var(--primary))' // bg-primary
        : state.isFocused
          ? 'hsl(var(--accent))' // hover:bg-accent
          : 'hsl(var(--popover))', // bg-white dark:bg-gray-800
      color: state.isSelected
        ? 'hsl(var(--primary-foreground))' // text-primary-foreground
        : state.isFocused
          ? 'hsl(var(--accent-foreground))' // text-accent-foreground
          : 'hsl(var(--foreground))', // text-gray-900 dark:text-gray-100
      padding: '0.5rem 0.75rem', // py-2 px-3
      fontSize: '0.875rem', // text-sm
      borderRadius: '0.375rem', // rounded-md (inside menu)
      '&:active': {
        backgroundColor: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
      },
    }),
    multiValue: (provided: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--accent))', // bg-accent (matches dark mode background)
      color: 'hsl(var(--accent-foreground))', // text-accent-foreground
      borderRadius: '0.375rem', // rounded-md
      fontSize: '0.875rem', // text-sm
    }),
    multiValueLabel: (provided: any) => ({
      ...provided,
      color: 'hsl(var(--accent-foreground))', // text-accent-foreground
      fontSize: '0.875rem', // text-sm
    }),
    multiValueRemove: (provided: any) => ({
      ...provided,
      backgroundColor: 'hsl(var(--muted))', // bg-muted (for better dark mode compatibility)
      color: 'hsl(var(--muted-foreground))', // text-muted-foreground
      borderRadius: '0 0.375rem 0.375rem 0', // rounded-r-md
      ':hover': {
        backgroundColor: 'hsl(var(--destructive))',
        color: 'hsl(var(--destructive-foreground))',
      }
    }),
  };

  return (
    <Select
      isMulti
      options={options}
      value={selectedOptions}
      onChange={handleChange}
      onBlur={() => onBlur(field.dynamicFieldName)}
      isDisabled={disabled}
      styles={customStyles}
      placeholder={generatePlaceholder(field.dynamicFieldName, field.dynamicFieldType)}
      className={error && touched ? 'border-red-500' : ''}
    />
  );
};

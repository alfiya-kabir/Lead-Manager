import React from 'react';
import PhoneInput, { type Value } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { getCountryLabels } from '@/utils/stringUtils';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';
import { cn } from '@/lib/utils';

export const PhoneField: React.FC<BaseFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  disabled
}) => {
  // Generate labels with country calling codes (e.g., "India (+91)")
  const labels = React.useMemo(() => getCountryLabels(), []);

  const handleChange = (val: Value) => {
    onChange(field.dynamicFieldName, val || '');
  };

  const handleBlur = () => {
    onBlur(field.dynamicFieldName);
  };

  const generatePlaceholder = useGeneratePlaceholder();

  return (
    <PhoneInput
      international
      labels={labels}
      value={value as Value | undefined}
      onChange={handleChange}
      onBlur={handleBlur}
      disabled={disabled}
      placeholder={generatePlaceholder(field.dynamicFieldName)}
      className={cn(
        'flex h-12 w-full rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
        // Ensure the input inside is transparent and borderless
        '[&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:placeholder:text-gray-500 [&_.PhoneInputInput]:dark:placeholder:text-gray-400',
        // Style the country select
        '[&_.PhoneInputCountry]:mr-2',
        '[&_.PhoneInputCountrySelect]:bg-transparent [&_.PhoneInputCountrySelect]:dark:bg-gray-900 [&_.PhoneInputCountrySelect]:dark:text-white [&_.PhoneInputCountrySelect]:dark:[color-scheme:dark]'
      )}
    />
  );
};
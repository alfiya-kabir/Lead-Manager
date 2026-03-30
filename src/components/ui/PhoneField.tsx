import React from 'react';
import PhoneInput, { type Country, type Value, isValidPhoneNumber } from 'react-phone-number-input';  // Uses isPossiblePhoneNumber() - validates phone number length
import 'react-phone-number-input/style.css';
import { cn } from '@/lib/utils';
import { getCountryLabels } from '@/utils/stringUtils';

interface PhoneFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
  defaultCountry?: Country;
  className?: string;
  error?: string;
  required?: boolean;
  touched?: boolean;
}

const PhoneField: React.FC<PhoneFieldProps> = ({
  value,
  onChange,
  onBlur,
  placeholder,
  disabled = false,
  className,
  error,
  required = false,
  touched = false
}) => {
  const [isTouched, setIsTouched] = React.useState(touched);

  // Generate labels with country calling codes (e.g., "India (+91)")
  const labels = React.useMemo(() => getCountryLabels(), []);

  const handleChange = (newValue: Value | undefined) => {
    onChange?.(newValue || '');
  };

  const handleBlur = () => {
    setIsTouched(true);
    onBlur?.();
  };

  // Validate phone number using isValidPhoneNumber (same as dynamic form schema)
  const validatePhoneNumber = (phone: string) => {
    if (!phone || !phone.trim()) {
      return required ? 'Phone number required' : undefined;
    }
    if (!isValidPhoneNumber(phone)) {
      return 'Invalid phone number';
    }
    return undefined;
  };

  // Show error after touch for static forms
  const validationError = validatePhoneNumber(value || '');
  const displayError = isTouched ? (error || validationError) : undefined;

  return (
    <div className={cn('space-y-2', className)}>
      <PhoneInput
        international
        labels={labels}
        value={value as Value | undefined}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          'flex h-12 w-full rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
          displayError && 'border-red-500 focus-within:ring-red-500',
          '[&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:placeholder:text-gray-500 [&_.PhoneInputInput]:dark:placeholder:text-gray-400',
          '[&_.PhoneInputCountry]:mr-2',
          '[&_.PhoneInputCountrySelect]:bg-transparent [&_.PhoneInputCountrySelect]:dark:bg-gray-900 [&_.PhoneInputCountrySelect]:dark:text-white [&_.PhoneInputCountrySelect]:dark:[color-scheme:dark]',
          className
        )}
      />
      {displayError && <p className="text-red-500 text-xs mt-1">{displayError}</p>}
    </div>
  );
};

export { PhoneField };
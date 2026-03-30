import type { DynamicField } from '@/types/lead-types';
import { isFieldRequired } from './lead-fields-utils';

// Tenant Key Validation
export const validateTenantKey = (tenantKey: string): string | null => {
  if (!tenantKey.trim()) {
    return 'Subscriber key is required';
  }

  if (tenantKey.length < 3 || tenantKey.length > 50) {
    return 'Subscriber key must be between 3 and 50 characters';
  }

  // Check if starts with letter
  if (!/^[a-z]/.test(tenantKey)) {
    return 'Subscriber key must start with a lowercase letter';
  }

  // Check if contains only allowed characters
  if (!/^[a-z][a-z0-9]*$/.test(tenantKey)) {
    return 'Subscriber key must contain only lowercase letters and numbers';
  }

  return null;
};

/**
 * Validates and auto-formats a phone number (optional field).
 *
 * Rules:
 * - Optional: empty input is valid
 * - Allows digits, +, spaces, -, ()
 * - Supports international numbers
 * - Max 20 digits
 * - Returns { error: string | null, formatted: string }
 */
export function validatePhone(phone?: string): {
  error: string | null;
  formatted: string;
} {
  const trimmed = phone?.trim() || '';

  if (!trimmed) return { error: null, formatted: '' }; // optional → no error

  // Allow only digits, spaces, +, parentheses, -
  const allowedPattern = /^[0-9+\-\s()]+$/;
  if (!allowedPattern.test(trimmed)) {
    return {
      error:
        'Phone number can only contain digits, spaces, +, -, and parentheses',
      formatted: '',
    };
  }

  // Keep leading + if present, remove other non-digit characters
  const leadingPlus = trimmed.startsWith('+') ? '+' : '';
  const digitsOnly = trimmed.replace(/\D/g, '');
  const formatted = leadingPlus + digitsOnly;

  const digitCount = digitsOnly.length;

  if (digitCount < 6)
    return { error: 'Phone number seems too short', formatted };
  if (digitCount > 20)
    return {
      error: 'Phone number must have a maximum of 20 digits',
      formatted,
    };

  return { error: null, formatted };
}

export function validateEmail(email?: string): {
  error: string | null;
  formatted: string;
} {
  const trimmed = email?.trim() || '';

  if (!trimmed) return { error: 'Email is required', formatted: '' };

  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) {
    return { error: 'Please enter a valid email address', formatted: '' };
  }

  return { error: null, formatted: trimmed };
}

// Helper functions that return only the error string
export const validateEmailString = (email?: string): string => {
  return validateEmail(email).error || '';
};

export const validatePhoneString = (phone?: string): string => {
  return validatePhone(phone).error || '';
};

/**
 * Validate a single field
 */
export const validateField = (value: any, field: DynamicField): string => {
  const fieldName = field.dynamicFieldName;
  const fieldType = field.dynamicFieldType;

  // Check required fields
  if (isFieldRequired(fieldType, fieldName)) {
    if (value === null || value === undefined || value === '') {
      return `${fieldName} is required`;
    }

    // Handle array fields (multiselect, checkbox group)
    if (Array.isArray(value) && value.length === 0) {
      return `${fieldName} is required`;
    }
  }

  // Type-specific validation
  switch (fieldType) {
    case 'EMAIL':
      return validateEmailString(value);
    case 'PHONE':
      return validatePhoneString(value);
    case 'DROPDOWN':
    case 'RADIO':
      if (isFieldRequired(fieldType, fieldName) && !value) {
        return `${fieldName} is required`;
      }
      break;
    case 'MULTISELECT':
    case 'CHECKBOX':
      if (
        isFieldRequired(fieldType, fieldName) &&
        (!value || value.length === 0)
      ) {
        return `${fieldName} is required`;
      }
      break;
    default:
      break;
  }

  return '';
};

/**
 * Validate all form fields
 */
export const validateForm = (
  values: Record<string, any>,
  fields: DynamicField[]
): Record<string, string> => {
  const errors: Record<string, string> = {};

  fields.forEach((field) => {
    const fieldName = field.dynamicFieldName;
    const error = validateField(values[fieldName], field);
    if (error) {
      errors[fieldName] = error;
    }
  });

  return errors;
};

export function isPlatformUser(userType?: string): boolean {
  if (!userType) return false;
  return userType.toUpperCase().startsWith('PLATFORM');
}


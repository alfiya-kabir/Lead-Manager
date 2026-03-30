import React from 'react';
import type { BaseFieldProps } from '@/types/lead-types';
import { TextField } from './TextField';

export const CurrencyField: React.FC<BaseFieldProps> = (props) => {
  // For now, we'll render it as a TextField.
  // In the future, this can be extended with currency-specific formatting,
  // validation, and a more specialized input component.
  return <TextField {...props} />;
};

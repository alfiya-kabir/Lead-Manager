/**
 * Main field router component
 * Renders the appropriate field component based on dynamicFieldType
 */

import React from 'react';
import { BaseField } from './BaseField';
import type { BaseFieldProps } from '@/types/lead-types';
import { TextField } from '@/components/dynamic-fields/TextField';
import { EmailField } from '@/components/dynamic-fields/EmailField';
import { PhoneField } from '@/components/dynamic-fields/PhoneField';
import { DropdownField } from '@/components/dynamic-fields/DropdownField';
import { DateField } from '@/components/dynamic-fields/DateField';
import { BooleanField } from '@/components/dynamic-fields/BooleanField';
import { TextareaField } from '@/components/dynamic-fields/TextareaField';
import { CheckboxField } from '@/components/dynamic-fields/CheckboxField';
import { RadioField } from '@/components/dynamic-fields/RadioField';
import { MultiSelectField } from '@/components/dynamic-fields/MultiSelectField';
import { CurrencyField } from '@/components/dynamic-fields/CurrencyField';
import { NumberField } from '@/components/dynamic-fields/NumberField';
import { DecimalField } from '@/components/dynamic-fields/DecimalField';

export const FieldRenderer: React.FC<BaseFieldProps> = (props) => {
  const { field, value, error, touched, onChange, onBlur, disabled } = props;

  // Render the appropriate field component based on type
  const renderFieldComponent = () => {
    switch (field.dynamicFieldType) {
      case 'TEXT':
        return <TextField {...props} />;

      case 'EMAIL':
        return <EmailField {...props} />;

      case 'PHONE':
        return <PhoneField {...props} />;

      case 'DROPDOWN':
        return <DropdownField {...props} />;

      case 'DATETIME':
      case 'DATE':
        return <DateField {...props} />;

      case 'BOOLEAN':
        return <BooleanField {...props} />;

      case 'TEXTAREA':
        return <TextareaField {...props} />;
      case 'CHECKBOX':
        return <CheckboxField {...props} />;
      case 'RADIO':
        return <RadioField {...props} />;
      case 'MULTISELECT':
        return <MultiSelectField {...props} />;
      case 'CURRENCY':
        return <CurrencyField {...props} />;
      case 'NUMBER':
        return <NumberField {...props} />;
      case 'DECIMAL':
        return <DecimalField {...props} />;

      default:
        // Fallback to text field for unknown types
        return <TextField {...props} />;
    }
  };

  return (
    <BaseField field={field} error={error} touched={touched}>
      {renderFieldComponent()}
    </BaseField>
  );
};

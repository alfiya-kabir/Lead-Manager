import React from 'react';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { FormField, FormFieldOption } from '@/types/forms';
import type { DynamicField } from '@/types/lead-types';

// Import the specific, specialized field components
import { BaseField } from '@/components/forms/BaseField';
import { TextField } from '@/components/dynamic-fields/TextField';
import { EmailField } from '@/components/dynamic-fields/EmailField';
import { PhoneField } from '@/components/dynamic-fields/PhoneField';
import { DropdownField } from '@/components/dynamic-fields/DropdownField';
import { DateField } from '@/components/dynamic-fields/DateField';
import { BooleanField } from '@/components/dynamic-fields/BooleanField';
import { TextareaField } from '@/components/dynamic-fields/TextareaField';
import { MultiSelectField } from '@/components/dynamic-fields/MultiSelectField';
import { CheckboxField } from '@/components/dynamic-fields/CheckboxField';
import { CurrencyField } from '@/components/dynamic-fields/CurrencyField';
import { NumberField } from '@/components/dynamic-fields/NumberField';
import { DecimalField } from '@/components/dynamic-fields/DecimalField';
import { TimeField } from '@/components/dynamic-fields/TimeField';
import { RadioField } from '@/components/dynamic-fields/RadioField';
import { UrlField } from '@/components/dynamic-fields/UrlField';

interface Props {
  field: DynamicField;
  control: Control<any>;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  isSubmitting?: boolean;
  isSubmitted?: boolean;
  hideLabel?: boolean;
  showEditableCheckbox?: boolean;
  isEditable?: boolean;
  onEditableChange?: (checked: boolean) => void;
  showEditableStatus?: boolean;
  hasEditableProperty?: boolean;
}

import { toCamelCase } from '@/lib/utils';

// Helper to convert "Field Name" to "fieldName" for react-hook-form

export const CommonFieldRenderer: React.FC<Props> = ({
  field,
  control,
  error,
  disabled,
  isSubmitting,
  isSubmitted,
  hideLabel,
  showEditableCheckbox,
  isEditable,
  onEditableChange,
  showEditableStatus,
  hasEditableProperty
}) => {
  const { t } = useTranslation();
  const fieldName = field?.formFieldName || toCamelCase(field.dynamicFieldName);

  return (
    <Controller
      name={fieldName}
      control={control}
      render={({ field: formField, fieldState }) => {
        // This object contains all the props that the specialized field components expect
        const commonProps = {
          field: field,
          value: formField.value,
          error: error,
          touched: fieldState.isTouched,
          onChange: (name: string, value: any) => formField.onChange(value),
          onBlur: (name: string) => formField.onBlur(),
          disabled: disabled,
        };

        const renderSpecificField = () => {
          switch (field.dynamicFieldType) {
            case 'TEXT':
              return <TextField {...commonProps} />;
            case 'EMAIL':
              return <EmailField {...commonProps} />;
            case 'PHONE':
              return <PhoneField {...commonProps} />;
            case 'DROPDOWN':
              return <DropdownField {...commonProps} />;
            case 'DROPDOWN_URL':
            case 'TRANSITION_DROPDOWN_URL':
              return <DropdownField {...commonProps} />;
            case 'DATETIME':
            case 'DATE':
              return <DateField {...commonProps} />;
            case 'BOOLEAN':
              return <BooleanField {...commonProps} />;
            case 'CHECKBOX':
              return <CheckboxField {...commonProps} />;
            case 'TEXTAREA':
              return <TextareaField {...commonProps} />;
            case 'MULTISELECT':
              return <MultiSelectField {...commonProps} />;
            case 'CURRENCY':
              return <CurrencyField {...commonProps} />;
            case 'NUMBER':
              return <NumberField {...commonProps} />;
            case 'DECIMAL':
              return <DecimalField {...commonProps} />;
            case 'TIME':
              return <TimeField {...commonProps} />;
            case 'RADIO':
              return <RadioField {...commonProps} />;
            case 'URL':
              return <UrlField {...commonProps} />;
            default:
              return <TextField {...commonProps} />; // Fallback to TextField
          }
        };

        // The BaseField wrapper provides consistent layout and labels
        return (
          <BaseField
            field={field as FormField}
            error={error}
            touched={fieldState.isTouched}
            isSubmitting={isSubmitting}
            isSubmitted={isSubmitted}
            hideLabel={hideLabel}
            showEditableCheckbox={showEditableCheckbox}
            isEditable={isEditable}
            onEditableChange={onEditableChange}
            showEditableStatus={showEditableStatus}
            hasEditableProperty={hasEditableProperty}
            disabled={disabled}
          >
            {renderSpecificField()}
          </BaseField>
        );
      }}
    />
  );
};
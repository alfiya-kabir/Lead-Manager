import React from 'react';
import type { BaseFieldProps } from '@/types/lead-types';
import { Textarea } from '@/components/ui';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';
import { useTranslation } from 'react-i18next';

export const TextareaField: React.FC<BaseFieldProps> = ({
  field,
  value,
  error,
  onChange,
  onBlur,
  disabled,
}) => {
  const generatePlaceholder = useGeneratePlaceholder();
  const { t } = useTranslation('forms');
  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(field.dynamicFieldName, event.target.value);
  };

  const handleBlur = () => {
    onBlur(field.dynamicFieldName);
  };

  return (
    <Textarea
      placeholder={field.dynamicFieldName.toLowerCase().includes('tags')
        ? t('placeholder.enterTag')  // Use translation key for tags
        : generatePlaceholder(field.dynamicFieldName)}
      error={error}
      required={(field as any).required}
      disabled={disabled}
      value={value || ''}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
};

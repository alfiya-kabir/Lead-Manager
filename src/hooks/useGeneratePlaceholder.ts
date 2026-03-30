import { useTranslation } from 'react-i18next';


export const useGeneratePlaceholder = () => {
  const { t } = useTranslation('forms');

  // Returns a function that generates translated placeholder
  return (fieldKey: string, fieldType?: string) => {
    if (!fieldKey) return '';

    const translatedLabel = fieldKey;

    // Check if field type is multiselect or dropdown
    const isSelectType = fieldType &&
      ['MULTISELECT', 'DROPDOWN'].includes(fieldType.toUpperCase());

    const action = isSelectType ? t('placeholder.select') : t('placeholder.enter');

    // Check if label is an abbreviation (all uppercase letters/numbers) then keep it as is, otherwise convert to lowercase
    const isAbbreviation = translatedLabel === translatedLabel.toUpperCase();

    const formattedLabel = isAbbreviation
      ? translatedLabel
      : translatedLabel.toLowerCase();

    return `${action} ${formattedLabel}`;
  };
};

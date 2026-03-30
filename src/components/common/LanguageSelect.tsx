import React from 'react';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import UserService from '@/services/user-service';
import { useTranslation } from 'react-i18next';

interface LanguageSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  value,
  onChange,
  placeholder,
  className,
  disabled = false,
}) => {
  const { t } = useTranslation('forms');
  const [initialOptions, setInitialOptions] = React.useState<{ value: string; label: string }[]>([]);

  const handleSearch = async (searchTerm: string) => {
    try {
      const results = await UserService.searchLanguages(searchTerm);
      const mapped = results.map(lang => ({
        value: lang.code,
        label: `${lang.label} (${lang.code})`,
      }));
      return mapped;
    } catch (error) {
      return [];
    }
  };

  React.useEffect(() => {
    const loadInitial = async () => {
      const results = await handleSearch('');
      
      if (value && !results.some(opt => opt.value === value)) {
        const specificResult = await handleSearch(value);
        if (specificResult.length > 0) {
          const merged = [...results, ...specificResult.filter(sr => !results.some(r => r.value === sr.value))];
          setInitialOptions(merged);
        } else {
          setInitialOptions(results);
        }
      } else {
        setInitialOptions(results);
      }
    };
    loadInitial();
  }, [value]);

  return (
    <SearchableSelect
      options={initialOptions}
      value={value}
      onChange={onChange}
      placeholder={placeholder || t('placeholder.selectLanguage')}
      className={className}
      searchPlaceholder={t('placeholder.searchLanguage')}
      onSearch={handleSearch}
      disabled={disabled}
    />
  );
};

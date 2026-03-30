import React from 'react';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import UserService from '@/services/user-service';
import { useTranslation } from 'react-i18next';

interface TimezoneSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const TimezoneSelect: React.FC<TimezoneSelectProps> = ({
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
      const results = await UserService.searchTimezones(searchTerm);
      const mapped = results.map(tz => ({
        value: tz.code,
        label: tz.label,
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
      placeholder={placeholder || t('placeholder.selectTimezone')}
      className={className}
      searchPlaceholder={t('placeholder.searchTimezone')}
      onSearch={handleSearch}
      disabled={disabled}
    />
  );
};

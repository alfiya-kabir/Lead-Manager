import React from 'react';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import UserService from '@/services/user-service';
import { useTranslation } from 'react-i18next';

interface CurrencySelectProps {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (currency: { value: string; label: string; symbol?: string }) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const CurrencySelect: React.FC<CurrencySelectProps> = ({
  value,
  onChange,
  onSelect,
  placeholder,
  className,
  disabled = false,
}) => {
  const { t } = useTranslation('forms');
  const [initialOptions, setInitialOptions] = React.useState<{ value: string; label: string; symbol?: string }[]>([]);
  // Use a ref to store all seen options for lookup
  const allOptionsRef = React.useRef<Map<string, { value: string; label: string; symbol?: string }>>(new Map());

  const handleSearch = async (searchTerm: string) => {
    try {
      const results = await UserService.searchCurrencies(searchTerm);
      const mapped = results.map(curr => ({
        value: curr.code,
        label: `${curr.label} (${curr.code})`,
        symbol: curr.symbol,
      }));
      
      // Update our lookup cache
      mapped.forEach(opt => allOptionsRef.current.set(opt.value, opt));
      
      return mapped;
    } catch (error) {
      return [];
    }
  };

  // To update the currencySymbol field when a currency is selected,
  const handleValueChange = (newValue: string) => {
    onChange(newValue);
    if (onSelect) {
      // Look up in our comprehensive cache instead of just initialOptions
      const selected = allOptionsRef.current.get(newValue) || initialOptions.find(opt => opt.value === newValue);
      if (selected) {
        onSelect(selected);
      }
    }
  };

  React.useEffect(() => {
    const loadInitial = async () => {
      // Fetch initial options
      const results = await handleSearch('');
      
      // If we have a value and it's not in the initial results, search for it specifically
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
      onChange={handleValueChange}
      placeholder={placeholder || t('placeholder.selectCurrency')}
      className={className}
      searchPlaceholder={t('placeholder.searchCurrency')}
      onSearch={handleSearch}
      disabled={disabled}
    />
  );
};

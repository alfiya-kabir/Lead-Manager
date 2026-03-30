import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import type { InlineEditProps } from '@/types/lead-types';
import { useLeadStore } from '@/store';
import { useTranslation } from 'react-i18next';
import { SearchableSelect } from '@/components/ui/SearchableSelect';

export const StatusEditor: React.FC<InlineEditProps> = ({ 
  value, 
  leadId, 
  field, 
  onSave, 
  onCancel 
}) => {
  const { t } = useTranslation('forms');
  const [currentValue, setCurrentValue] = useState(value || '');
  const { statuses, fetchStatuses } = useLeadStore();

  useEffect(() => {
    fetchStatuses();
  }, [fetchStatuses]);

  useEffect(() => {
    setCurrentValue(value || '');
  }, [value]);

  // Normalize the value to match status keys
  const normalizeValue = (val: string) => {
    if (!val) return '';
    
    // Convert to uppercase and replace hyphens/spaces with underscores
    return val.toUpperCase()
      .replace(/-/g, '_')
      .replace(/ /g, '_');
  };

  const handleChange = (newValue: string) => {
    setCurrentValue(newValue);
    onSave(leadId, field, newValue);
  };

  // Find the display name for the current value
  const getDisplayValue = () => {
    if (!currentValue) return t('placeholder.selectStatus');
    
    const normalizedCurrent = normalizeValue(currentValue);
    const status = statuses?.find(s => s.key === normalizedCurrent);
    return status?.displayName || currentValue;
  };

  return (
<SearchableSelect
  options={[
    { value: 'all', label: t('common.allStatuses') },
    ...(statuses?.map(status => ({
      value: status.key,
      label: status.displayName,
    })) ?? []),
  ]}
  value={normalizeValue(currentValue)}
  onChange={handleChange}
  placeholder={t('placeholder.selectStatus')}
  className="w-[160px] h-8"
/>

  );
};
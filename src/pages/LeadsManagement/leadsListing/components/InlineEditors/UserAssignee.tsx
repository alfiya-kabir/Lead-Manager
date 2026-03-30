import React, { useEffect, useState } from 'react';
import { UserSearchableSelect } from '@/components/common/UserSearchableSelect';
import type { InlineEditProps } from '@/types/lead-types';
import { useLeadStore } from '@/store';
import { useTranslation } from 'react-i18next';

export const UserAssignee: React.FC<InlineEditProps> = ({
  value,
  leadId,
  field,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('forms');
  const [currentValue, setCurrentValue] = useState(value ? String(value) : '');
  const { leadUsers, fetchLeadUsers } = useLeadStore();

  useEffect(() => {
    setCurrentValue(value ? String(value) : '');
  }, [value]);

  const handleChange = (newValue: string) => {
    setCurrentValue(newValue);
    // Auto-save on change - convert back to number for API
    if (newValue !== 'all') {
      onSave(leadId, field, Number(newValue));
    }
  };

  useEffect(() => {
    fetchLeadUsers(true);
  }, [fetchLeadUsers]);

  return (
    <UserSearchableSelect
      value={currentValue}
      onChange={handleChange}
      userOptions={leadUsers}
      className="h-8 text-sm"
      showAllOption={false}
    />
  );
};
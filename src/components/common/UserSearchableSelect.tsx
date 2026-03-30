import React from 'react';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { LeadsService } from '@/services/leads-service';
import type { LeadUser } from '@/types/lead-types';
import { useTranslation } from 'react-i18next';

interface UserSearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  userOptions: LeadUser[];
  showAllOption?: boolean; // Whether to show the "All Users" option
  showClear?: boolean;
}

export const UserSearchableSelect: React.FC<UserSearchableSelectProps> = ({
  value,
  onChange,
  placeholder,
  className,
  userOptions,
  showAllOption = true, // Default to true to maintain backward compatibility
  showClear = false,
}) => {
  const { t } = useTranslation('modules');

  const handleUserSearch = async (searchTerm: string) => {
    try {
      // If search term is empty → return all users
      if (!searchTerm || searchTerm.trim() === '') {
        const baseOptions = userOptions.map(option => ({
          value: option.id.toString(),
          label: option.username,
        }));
        
        return showAllOption 
          ? [{ value: 'all', label: t('common.allUsers') }, ...baseOptions]
          : baseOptions;
      }

      // API call for searching users
      const filteredUsers = await LeadsService.getLeadUsers(searchTerm);

      const baseOptions = filteredUsers.map(user => ({
        value: user.id.toString(),
        label: user.username,
      }));

      return showAllOption
        ? [{ value: 'all', label: t('common.allUsers') }, ...baseOptions]
        : baseOptions;
    } catch (error) {
      // Fallback to existing options
      const baseOptions = userOptions.map(option => ({
        value: option.id.toString(),
        label: option.username,
      }));

      return showAllOption
        ? [{ value: 'all', label: t('common.allUsers') }, ...baseOptions]
        : baseOptions;
    }
  };

  const baseOptions = userOptions.map(option => ({ 
    value: option.id.toString(), 
    label: option.username 
  }));

  return (
    <SearchableSelect
      options={
        showAllOption
          ? [{ value: 'all', label: t('common.allUsers') }, ...baseOptions]
          : baseOptions
      }
      value={value}
      onChange={onChange}
      placeholder={showAllOption ? (placeholder || t('common.allUsers')) : (placeholder || t('placeholder.selectUser', { ns: 'forms' }))}
      className={className}
      searchPlaceholder={t('common.search')}
      onSearch={handleUserSearch}
      showClear={showClear}
      defaultValue="all"
    />
  );
};
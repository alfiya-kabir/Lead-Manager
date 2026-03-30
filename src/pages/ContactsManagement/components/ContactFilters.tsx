import React from 'react';
import { Input } from '@/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ContactFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  sortDirection: string;
  setSortDirection: (value: string) => void;
}

export const ContactFilters: React.FC<ContactFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  sortDirection,
  setSortDirection,
}) => {
  const { t } = useTranslation('modules');

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="relative w-full sm:w-auto">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Search className="h-4 w-4 text-muted-foreground" />
        </div>
        <Input
          placeholder={t('contacts.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 sm:w-64"
        />
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={sortDirection}
          onValueChange={setSortDirection}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t('tenant.sort')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="asc">
              {t('tenant.sortAsc')}
            </SelectItem>
            <SelectItem value="desc">
              {t('tenant.sortDesc')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

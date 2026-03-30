/**
 * Dropdown select field component
 * Handles DROPDOWN dynamicFieldType with searchable select options using Popover + Command
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Check, ChevronDown, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { BaseFieldProps } from '@/types/lead-types';
import { useGeneratePlaceholder } from '@/hooks/useGeneratePlaceholder';
import { apiClient } from '@/lib/api-client';

interface DropdownFieldProps extends BaseFieldProps {
  isUrlBased?: boolean;
  prefetchedOptions?: Option[];
}

interface Option {
  id: any;
  value: string;
  label: string;
}

export const DropdownField: React.FC<DropdownFieldProps> = ({
  field,
  value,
  error,
  onChange,
  onBlur,
  disabled,
  isUrlBased = false,
  prefetchedOptions
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [allOptions, setAllOptions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const generatePlaceholder = useGeneratePlaceholder();

  const isUrlBasedField = !prefetchedOptions && (isUrlBased || field.dynamicFieldType === 'DROPDOWN_URL' || field.dynamicFieldType === 'TRANSITION_DROPDOWN_URL');

  // Helper to find option by ID with type mismatch handling
  const findOptionById = useCallback((id: any): Option | undefined => {
    if (!id) return undefined;

    const stringId = String(id);

    // Search in current options first, then all options
    const searchIn = (arr: Option[]) =>
      arr.find(opt => opt.id === id) || arr.find(opt => String(opt.id) === stringId);

    return searchIn(options) || searchIn(allOptions);
  }, [options, allOptions]);

  // Get display value
  const displayValue = useMemo(() => {
    if (!value) return field.placeholder || generatePlaceholder(field.dynamicFieldName, field.dynamicFieldType);
    
    // Fallback to placeholder instead of technical ID while loading
    return findOptionById(value)?.value || field.placeholder || generatePlaceholder(field.dynamicFieldName, field.dynamicFieldType);
  }, [value, field, generatePlaceholder, findOptionById]);

  // Merge new options with existing ones, removing duplicates
  const mergeOptions = useCallback((newOptions: Option[]) => {
    setOptions(newOptions);
    setAllOptions(prev => {
      const merged = [...prev, ...newOptions];
      return Array.from(new Map(merged.map(item => [String(item.id), item])).values());
    });
  }, []);

  // Process API response into options
  const processApiResponse = useCallback((response: any): Option[] => {
    // Handle { success: true, data: [...] } format
    if (response?.success && Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        id: item.id || item.code || item.key,
        value: String(item.value || item.label || item.title || ""),
        label: String(item.title || item.label || item.value),
      }));
    }

    // Handle direct array response (e.g. from prefetchedOptions)
    if (Array.isArray(response)) {
      return response.map(item => {
        if (typeof item === 'string') {
          return { id: item, value: item, label: item };
        }

        // Ensure prefetchedOptions map correctly: 'key' -> id, 'value' -> label for field mapping API
        return {
          id: item.id || item.code || item.key,
          value: String(item.value || item.label || item.name || item.key),
          label: String(item.title || item.label || item.value || item.name || item.key),
        };
      });
    }

    // Handle { data: [...] } legacy format
    if (response?.data && Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        id: typeof item === 'string' ? item : item.id || item.value,
        value: typeof item === 'string' ? item : item.value || item.label || item.name,
        label: typeof item === 'string' ? item : item.label || item.value || item.name,
      }));
    }

    return [];
  }, []);

  // Load manual options if provided
  useEffect(() => {
    if (prefetchedOptions && Array.isArray(prefetchedOptions)) {
      // Run the manual options through processApiResponse so we get the benefit of its
      // flexible mapping logic (converting { key, value } to { id, value, label }, etc.)
      const processedOptions = processApiResponse(prefetchedOptions);
      mergeOptions(processedOptions);
    }
  }, [prefetchedOptions, mergeOptions, processApiResponse]);

  // Load static options
  useEffect(() => {
    // If prefetchedOptions are provided by the parent, they take full precedence
    if (prefetchedOptions !== undefined) return;

    if (!isUrlBasedField && field.dataItem) {
      if (Array.isArray(field.dataItem)) {
        const sortedOptions = [...field.dataItem].sort((a, b) => a.sortOrder - b.sortOrder);
        const staticOptions = sortedOptions.map(item => ({
          id: item.itemLabel,
          value: item.itemLabel,
          label: item.itemLabel,
        }));
        mergeOptions(staticOptions);
      }
    }
  }, [field.dataItem, isUrlBasedField, mergeOptions, prefetchedOptions]);

  // Build API URL with search param
  // const buildApiUrl = useCallback((baseUrl: string, search: string): string => {
  //   const trimmedSearch = search.trim();
  //   if (!trimmedSearch) return baseUrl;

  //   const url = new URL(baseUrl, window.location.origin);
  //   url.searchParams.set('search', trimmedSearch);
  //   return url.pathname + url.search;
  // }, []);
  const buildApiUrl = useCallback((baseUrl: string, search: string): string => {
    const formId = localStorage.getItem("formId");

    // General handling for TRANSITION_DROPDOWN_URL
    if (field.dynamicFieldType === 'TRANSITION_DROPDOWN_URL' && formId) {
      if (baseUrl.includes('=')) {
        let finalUrl = `${baseUrl}${formId}`;

        if (search.trim()) {
          const separator = finalUrl.includes('?') ? '&' : '?';
          finalUrl = `${finalUrl}${separator}search=${encodeURIComponent(search.trim())}`;
        }

        try {
          const urlObj = new URL(finalUrl, window.location.origin);
          return urlObj.pathname + urlObj.search;
        } catch (e) {
          return finalUrl;
        }
      }
    }

    const url = new URL(baseUrl, window.location.origin);

    //  Add search if present
    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      url.searchParams.set('search', trimmedSearch);
    }

    //  Add formId ONLY for TRANSITION_DROPDOWN_URL
    if (field.dynamicFieldType === 'TRANSITION_DROPDOWN_URL') {
      if (formId) {
        url.searchParams.set('form', formId); // or 'formId' based on backend
      }
    }

    // ⚠️ keep existing behavior (relative URL)
    return url.pathname + url.search;

  }, [field.dynamicFieldType]);

  // Load options from API
  const loadOptions = useCallback(async (search: string) => {
    if (!isUrlBasedField) return;

    setIsLoading(true);
    try {
      const apiUrl = Array.isArray(field.dataItem) && field.dataItem[0]?.itemLabel
        ? field.dataItem[0].itemLabel
        : field.dataItem;

      if (!apiUrl || typeof apiUrl !== 'string') {
        setOptions([]);
        return;
      }

      const fullUrl = buildApiUrl(apiUrl, search);
      const response = await apiClient.get(fullUrl);
      const processedOptions = processApiResponse(response);

      mergeOptions(processedOptions);
    } catch (error) {
      setOptions([]);
    } finally {
      setIsLoading(false);
    }
  }, [isUrlBasedField, field.dataItem, buildApiUrl, processApiResponse, mergeOptions]);

  // Debounced search for URL-based fields
  useEffect(() => {
    if (!isUrlBasedField) return;

    const timeoutId = setTimeout(() => loadOptions(searchTerm), 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, isUrlBasedField, loadOptions]);

  const handleSelect = (selectedOption: Option) => {
    onChange(field.dynamicFieldName, selectedOption.id);
    setOpen(false);
    setSearchTerm('');
    setTimeout(() => onBlur(field.dynamicFieldName), 0);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) onBlur(field.dynamicFieldName);
  };

  // View mode
  if (disabled) {
    return (
      <div className="h-12 w-full rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm flex items-center opacity-50 cursor-not-allowed">
        {displayValue}
      </div>
    );
  }

  // Edit mode
  return (
    <Popover 
      open={open} 
      onOpenChange={handleOpenChange} 
      modal={true} // ensures the dropdown doesn't conflict with its parent Sheet/Drawer's scroll locks
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'flex h-12 w-full items-center justify-between rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm font-normal hover:bg-gray-50 dark:hover:bg-gray-900',
            !value && 'text-gray-500 dark:text-gray-400',
            error && 'border-red-500 focus:ring-red-500',
            'focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <span className={cn(value && "truncate")}>
            {displayValue}
          </span>
          <div className="flex items-center gap-1">
            {value && (
              <div
                role="button"
                className="p-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange(field.dynamicFieldName, null);
                  setTimeout(() => onBlur(field.dynamicFieldName), 0);
                }}
              >
                <X className="h-3 w-3 text-gray-500" />
              </div>
            )}
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[100px] p-0 border border-gray-200 dark:border-gray-800 rounded-md shadow-md bg-white dark:bg-gray-900">
        <Command shouldFilter={!isUrlBasedField}>
          <CommandInput
            placeholder={(field.dynamicFieldName || "").toLowerCase().includes('salutation') ? 'Search ' : `Search ${(field.dynamicFieldName || "").toLowerCase()}...`}
            value={searchTerm}
            onValueChange={setSearchTerm}
          />

          {/* Stop wheel propagation to prevent the background ScrollArea from intercepting the event */}
          <CommandList onWheel={(e) => e.stopPropagation()}>
            {isLoading ? (
              <CommandEmpty>
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Loading...
                </div>
              </CommandEmpty>
            ) : (
              <>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {options.length > 0 ? (
                    options.map(option => (
                      <CommandItem
                        key={String(option.id)}
                        value={option.label}
                        onSelect={() => handleSelect(option)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center w-full min-w-0">
                          <Check
                            className={cn(
                              'flex-shrink-0 mr-2 h-4 w-4 text-primary',
                              value && findOptionById(value)?.id === option.id ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                          <span className="truncate flex-1">{option.label}</span>
                        </div>
                      </CommandItem>
                    ))
                  ) : (
                    <CommandItem value="no-options" disabled>
                      {isUrlBasedField && searchTerm
                        ? 'No results found.'
                        : generatePlaceholder(field.dynamicFieldName, field.dynamicFieldType)
                      }
                    </CommandItem>
                  )}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
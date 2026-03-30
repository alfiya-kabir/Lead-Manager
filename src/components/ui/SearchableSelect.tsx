'use client';

import * as React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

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
import { useEffect } from 'react';

interface SearchableSelectProps {
  options: {
    value: string;
    label: string;
  }[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  onSearch?: (searchTerm: string) => Promise<{ value: string; label: string }[]>;
  showClear?: boolean;
  defaultValue?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Search...',
  emptyText = 'No results found.',
  disabled = false,
  className,
  onSearch,
  showClear = false,
  defaultValue = 'all',
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filteredOptions, setFilteredOptions] = React.useState(options);
  const [isLoading, setIsLoading] = React.useState(false);

  // Calculate the selected option properly. 
  // If the value is not in current 'options', we should try to keep it in filteredOptions or handle it as a special case.
  const [selectedLabel, setSelectedLabel] = React.useState<string>('');

  useEffect(() => {
    const found = options.find((opt) => opt.value === value);
    if (found) {
      setSelectedLabel(found.label);
    } else if (value && value !== defaultValue) {
      // If we have a value but no label in options yet, we might have it in filteredOptions from a search
      const filteredFound = filteredOptions.find((opt) => opt.value === value);
      if (filteredFound) {
        setSelectedLabel(filteredFound.label);
      } else if (!selectedLabel) {
        // Fallback to the value itself if we really can't find a label
        setSelectedLabel(value);
      }
    } else {
      setSelectedLabel('');
    }
  }, [value, options, filteredOptions, defaultValue]);

  React.useEffect(() => {              // Handle api search functionality
    if (onSearch) {
      if (searchTerm) {
        const loadOptions = async () => {
          setIsLoading(true);
          try {
            const results = await onSearch(searchTerm);
            setFilteredOptions(results);
          } catch (error) {
            setFilteredOptions([]);
          } finally {
            setIsLoading(false);
          }
        };

        const timeoutId = setTimeout(() => {
          loadOptions();
        }, 300); // Debounce search

        return () => clearTimeout(timeoutId);
      } else {
        // Reset to original options when search is cleared
        setFilteredOptions(options);
      }
    } else {
      // Use original options if no onSearch function
      setFilteredOptions(options);
    }
  }, [searchTerm, onSearch, options]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'flex h-12 w-full items-center justify-between rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm',
            !selectedLabel && 'text-gray-500 dark:text-gray-400',
            className
          )}
        >
          <span className="flex-1 truncate text-left">
            {selectedLabel || placeholder}
          </span>

          <div className="flex items-center gap-1">
            {showClear && value && value !== defaultValue && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(defaultValue);
                }}
                className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
                aria-label="Clear selection"
              >
                <X className="h-3 w-3 text-gray-500" />
              </button>
            )}
            <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>

      </PopoverTrigger>

      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0 border border-gray-200 dark:border-gray-800 rounded-md shadow-md bg-white dark:bg-gray-900 overflow-hidden flex flex-col"
        align="start"
        sideOffset={4}
        // collisionPadding and maxHeight ensure the dropdown fits within the viewport when it flips (dropup)
        collisionPadding={10}
        style={{ maxHeight: 'var(--radix-popover-content-available-height)' }}
        // stopPropagation on wheel prevents parent components (like Drawers/Modals) from blocking mouse scroll
        onWheel={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={!onSearch} className="flex flex-col min-h-0">
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchTerm}
            onValueChange={setSearchTerm}
          />
          <CommandList className="flex-1 overflow-y-auto min-h-0">
            {isLoading ? (
              <CommandEmpty>Loading...</CommandEmpty>
            ) : (
              <>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                  {filteredOptions.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      className="cursor-default select-none rounded-sm py-1.5 pl-2 pr-2 text-sm focus:bg-gray-100 dark:focus:bg-gray-800 focus:text-gray-900 dark:focus:text-gray-100"
                      onSelect={() => {
                        onChange(option.value);
                        setOpen(false);
                        setSearchTerm(''); // Clear search term after selection
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4 text-primary shrink-0',
                          value === option.value ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      <span className="break-all flex-1 min-w-0 leading-normal">
                         {option.label}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

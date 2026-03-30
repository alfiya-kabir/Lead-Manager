
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/Tooltip';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Filter, X, Plus } from 'lucide-react';
import LeadsService from '@/services/leads-service';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/Select';
import { useTranslation } from 'react-i18next';
import type { FormField } from '@/types/forms';

interface AdditionalFiltersProps {
    onFilterChange: (
        filters: { field: string; value: string | boolean }[]
    ) => void;
}

export const AdditionalFilters = ({
    onFilterChange,
}: AdditionalFiltersProps) => {
    const { t } = useTranslation('modules');
    const [open, setOpen] = useState(false);
    const [availableFields, setAvailableFields] = useState<FormField[]>([]);
    const [selectedFields, setSelectedFields] = useState<FormField[]>([]);
    const [filterValues, setFilterValues] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);

    // Fetch available fields on mount
    useEffect(() => {
        const fetchFields = async () => {
            setLoading(true);
            try {
                const response = await LeadsService.getDynamicFilterFields();
                if (response.success && Array.isArray(response.data)) {
                    setAvailableFields(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch filter fields', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFields();
    }, []);



    const handleAddField = (fieldName: string) => {
        if (selectedFields.length >= 3) return;
        if (selectedFields.find((f) => f.dynamicFieldName === fieldName))
            return;

        const field = availableFields.find(f => f.dynamicFieldName === fieldName);
        if (field) {
            setSelectedFields([...selectedFields, field]);
            // We don't trigger onChange here, only when value is set?
            // Or we can trigger with undefined?
            // Let's wait for value input.
            setOpen(false);
        }
    };

    const handleRemoveField = (fieldName: string) => {
        const newSelectedFields = selectedFields.filter(
            (f) => f.dynamicFieldName !== fieldName
        );
        setSelectedFields(newSelectedFields);
        const newValues = { ...filterValues };
        delete newValues[fieldName];
        setFilterValues(newValues);

        const advanceFilter = newSelectedFields
            .map((field) => ({
                field: field.dynamicFieldName,
                value: newValues[field.dynamicFieldName],
            }))
            .filter((f) => f.value !== undefined && f.value !== null && f.value !== '');
        onFilterChange(advanceFilter);
    };

    const handleValueChange = (fieldName: string, value: any) => {
        const newValues = { ...filterValues, [fieldName]: value };
        setFilterValues(newValues);

        const advanceFilter = selectedFields
            .map((field) => ({
                field: field.dynamicFieldName,
                value: newValues[field.dynamicFieldName],
            }))
            .filter((f) => f.value !== undefined && f.value !== null && f.value !== '');

        onFilterChange(advanceFilter);
    };

    const clearAll = () => {
        setSelectedFields([]);
        setFilterValues({});
        onFilterChange([]);
    };

    const renderFieldInput = (field: FormField) => {
        const value = filterValues[field.dynamicFieldName] ?? '';
        const options = field.dataItem?.map(opt => ({ label: opt.itemLabel, value: opt.itemLabel })) ||
            [{ label: t('common.yes'), value: 'true' }, { label: t('common.no'), value: 'false' }];

        return (
            <Select
                value={value.toString()}
                onValueChange={(val) => handleValueChange(field.dynamicFieldName, val === 'true' || val === 'false' ? val === 'true' : val)}
            >
                <SelectTrigger className="h-8 w-full">
                    <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        );
    };

    // Filter available fields to exclude already selected ones
    const unselectedAvailableFields = availableFields.filter(
        (field) => !selectedFields.find((f) => f.dynamicFieldName === field.dynamicFieldName)
    );

    return (
        <Popover>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="border-dashed  w-full min-w-0">
                                <Filter className="mr-2 h-4" /> 
                                {/* <span className="text-foreground">More Filters</span>  */}
                                {t('leads.additionalFilters', '')}
                                {(() => {
                                    const count = Object.values(filterValues).filter(v => v !== undefined && v !== null && v !== '').length;
                                    return count >= 0 ? (
                                        <span className="ml-1 rounded-sm bg-primary px-1 text-xs text-primary-foreground">
                                            {count}
                                        </span>
                                    ) : null;
                                })()}

                            </Button>
                        </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{t('leads.advancedFilter', 'Advanced filter')}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <PopoverContent className="w-80 p-0" align="start" sideOffset={5}>
                <div className="max-h-[350px] overflow-y-auto">
                    <div className="p-4 space-y-4">
                        <div className="space-y-2">
                            <h4 className="font-medium leading-none">{t('leads.filters', 'Filters')}</h4>
                            <p className="text-sm text-muted-foreground">
                                {t('leads.maxFilters', 'Select up to 3 additional filters.')}
                            </p>
                        </div>

                        

                        {/* Add Filter Selection */}
                        {selectedFields.length < 3 && (
                            <div className="pt-2 border-t">
                                <Command>
                                    <CommandInput placeholder={t('leads.searchFilters', 'Search filters...')} />
                                    <CommandList>
                                        <CommandEmpty>No filter found.</CommandEmpty>
                                        <CommandGroup heading="Available Filters" className="max-h-40 overflow-y-auto">
                                            {unselectedAvailableFields.map((field) => (
                                                <CommandItem
                                                    key={field.dynamicFieldName}
                                                    value={field.dynamicFieldName}
                                                    onSelect={() => handleAddField(field.dynamicFieldName)}
                                                >
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    {field.dynamicFieldName}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </div>
                        )}
                        {/* List of active filters */}
                        {selectedFields.length > 0 && (
                            <div className="space-y-3">
                                {selectedFields.map((field) => (
                                    <div key={field.dynamicFieldName} className="space-y-1">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="font-medium">{field.dynamicFieldName}</span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-auto p-0 text-muted-foreground hover:text-foreground"
                                                onClick={() => handleRemoveField(field.dynamicFieldName)}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        {renderFieldInput(field)}
                                    </div>
                                ))}

                                <div className="pt-2 pb-2 flex justify-end">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearAll}
                                        className="h-auto p-0 text-xs text-muted-foreground hover:text-destructive"
                                    >
                                        {t('common.clearAll', 'Clear all')}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
};

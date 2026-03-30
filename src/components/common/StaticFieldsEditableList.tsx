import React, { useState, useEffect } from 'react';
import { Switch } from '@/components/ui';
import { Checkbox } from '@/components/ui/Checkbox';
import { cn } from '@/lib/utils';
import type { DynamicFieldType } from '@/types/lead-types';

interface StaticFieldWithEditable {
    dynamicFieldId?: number;
    dynamicFieldName: string;
    dynamicFieldType: DynamicFieldType;
    sortOrder: number;
    required?: boolean | string;
    isEditable?: boolean;
    default?: boolean | string | number;
}

interface StaticFieldsEditableListProps {
    staticFields: any[];
    onFieldsChange: (fields: StaticFieldWithEditable[]) => void;
    viewOnly?: boolean;
}

export const StaticFieldsEditableList: React.FC<StaticFieldsEditableListProps> = ({
    staticFields,
    onFieldsChange,
    viewOnly = false,
}) => {
    const [fields, setFields] = useState<StaticFieldWithEditable[]>([]);

    useEffect(() => {
        // Initialize fields with isEditable defaulting to true if not set
        const initializedFields = staticFields.map((field) => ({
            ...field,
            isEditable: field.isEditable ?? true,
        }));
        setFields(initializedFields);
    }, [staticFields]);

    const handleEditableChange = (index: number, value: boolean) => {
        const updatedFields = fields.map((field, i) =>
            i === index ? { ...field, isEditable: value } : field
        );
        setFields(updatedFields);
        onFieldsChange(updatedFields);
    };

    if (fields.length === 0) {
        return (
            <div className="text-sm text-muted-foreground p-4">
                No static fields available
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 px-4 text-sm font-medium text-muted-foreground">
                <label className="w-10 text-center">Editable</label>
                <label>Field Name</label>
                <label className="w-20 text-center">Field Type</label>
                <label className="w-20 text-center">Required</label>
            </div>

            {/* Field Rows */}
            <div className="space-y-2">
                {fields.map((field, index) => (
                    <div
                        key={field.dynamicFieldName || index}
                        className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 rounded-lg border bg-gray-50/50 p-3 dark:bg-gray-800/20"
                    >
                        <div className="flex items-center justify-center w-10">
                            <Checkbox
                                checked={field.isEditable ?? true}
                                onCheckedChange={(value) => handleEditableChange(index, value)}
                                disabled={viewOnly}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {field.dynamicFieldName}
                            </span>
                        </div>

                        <div className="flex items-center justify-center w-20 text-xs text-muted-foreground">
                            {field.dynamicFieldType}
                        </div>

                        <div className="flex items-center justify-center w-20">
                            <Switch
                                checked={
                                    String(field.required) === 'true' || field.required === true
                                }
                                disabled={true}
                                className="opacity-50 cursor-not-allowed"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

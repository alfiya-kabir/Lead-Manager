import React from 'react';
import { useFieldArray } from 'react-hook-form';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    arrayMove,
} from '@dnd-kit/sortable';
import { Button } from '@/components/ui/Button';
import { Plus } from 'lucide-react';
import { SortableFieldItem } from './SortableFieldItem';
import type { Control, UseFormSetValue } from 'react-hook-form';
import type { FieldDefinitionRequest } from '@/types';
import { cn } from '@/lib/utils';

interface DynamicFieldsSectionProps {
    control: Control<any>;
    isViewMode: boolean;
    availableFieldTypes: any[];
    invalidFieldIds: string[];
    setValue: UseFormSetValue<any>;
}

export const DynamicFieldsSection: React.FC<DynamicFieldsSectionProps> = ({
    control,
    isViewMode,
    availableFieldTypes,
    invalidFieldIds,
    setValue,
}) => {
    const { fields, append, remove, move } = useFieldArray({
        control,
        name: 'fields',
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = fields.findIndex((field) => field.id === active.id);
            const newIndex = fields.findIndex((field) => field.id === over.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                move(oldIndex, newIndex);

                // Update sortOrder for all fields
                const reorderedFields = arrayMove(fields, oldIndex, newIndex);
                reorderedFields.forEach((_, index) => {
                    setValue(`fields.${index}.sortOrder`, index + 1);
                });
            }
        }
    };

    const handleFieldChange = (
        index: number,
        fieldName: keyof FieldDefinitionRequest,
        value: any
    ) => {
        setValue(`fields.${index}.${fieldName}`, value);

        if (fieldName === 'key') {
            const selectedField = availableFieldTypes.find(
                (f) => f.id === Number(value)
            );
            if (selectedField) {
                setValue(`fields.${index}.type`, selectedField.categoryKey);
                setValue(`fields.${index}.label`, selectedField.categoryName);
            }
        }
    };

    return (
        <div className="space-y-4">
            <div className="space-y-3">
                {fields.length > 0 && (
                    <div
                        className={cn(
                            'grid items-center gap-4 px-4 text-sm font-medium text-muted-foreground',
                            isViewMode
                                ? 'grid-cols-[1fr_auto] border-b pb-2'
                                : 'grid-cols-[auto_1fr_auto_auto_auto]'
                        )}
                    >
                        {!isViewMode && <div />}
                        <label>Field Name</label>
                        <label className={cn(!isViewMode && 'w-24 text-center')}>Field Type</label>
                        {!isViewMode && <label className="w-10 text-center">Required</label>}
                        {!isViewMode && <label className="w-10 text-center">Remove</label>}
                    </div>
                )}
                <div className="max-h-96 overflow-y-auto">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={fields.map((f) => f.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            {fields.map((field, index) => (
                                <SortableFieldItem
                                    key={field.id}
                                    field={field as any}
                                    index={index}
                                    availableFieldTypes={availableFieldTypes}
                                    onFieldChange={handleFieldChange}
                                    onRemove={() => remove(index)}
                                    isViewMode={isViewMode}
                                    isInvalid={invalidFieldIds.includes((field as any).key)}
                                    control={control}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>
            </div>
            {!isViewMode && (
                <div className="flex justify-end">
                    <Button
                        onClick={() => append({ key: '', type: '', label: '', sortOrder: fields.length + 1 })}
                        variant="outline"
                        className="group"
                        type="button"
                    >
                        <div className="flex items-center gap-1">
                            <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                            <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                                Add Dynamic Field
                            </span>
                        </div>
                    </Button>
                </div>
            )}
        </div>
    );
};
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { Badge } from '@/components/ui/Badge';
import type { FieldDefinitionRequest } from '@/types';
import type { Control } from 'react-hook-form';
import { Controller } from 'react-hook-form';

interface SortableFieldItemProps {
  field: FieldDefinitionRequest & { id: string };
  index: number;
  availableFieldTypes: any[];
  onFieldChange: (
    index: number,
    field: keyof FieldDefinitionRequest,
    value: any
  ) => void;
  onRemove: (index: number) => void;
  isViewMode?: boolean;
  isInvalid?: boolean;
  control: Control<any>;
}

export function SortableFieldItem({
  field,
  index,
  availableFieldTypes,
  onFieldChange,
  onRemove,
  isViewMode,
  isInvalid,
  control,
}: SortableFieldItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  if (isInvalid) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="p-3 space-y-2"
      >
        <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </div>

          <Controller
            control={control}
            name={`fields.${index}.key`}
            render={({ field: { value, onChange } }) => (
              <SearchableSelect
                value={value}
                onChange={(val: any) => {
                  onChange(val);
                  onFieldChange(index, 'key', val);
                }}
                options={availableFieldTypes.map((type) => ({
                  value: String(type.id),
                  label: type.categoryName,
                }))}
                placeholder="Select a field"
                searchPlaceholder="Search fields..."
                emptyText="No fields found."
              />
            )}
          />

          <div className="w-24 text-center text-sm text-gray-600 dark:text-gray-400">
            <Controller
              control={control}
              name={`fields.${index}.key`}
              render={({ field: { value } }) => {
                const type = availableFieldTypes.find(f => f.id === Number(value));
                return <>{type?.fieldType || 'N/A'}</>;
              }}
            />
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(index)}
            className="mx-auto"
            type="button"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
        <div className="flex items-center gap-2 pl-8">
          <p className="text-xs text-red-600">
            This dynamic field belongs to a specific tenant and cannot be viewed. To copy or reuse, select an accessible dynamic field from the dropdown.
          </p>
        </div>
      </div>
    );
  }

  if (isViewMode) {
    return (
      <div
        className="grid grid-cols-[1fr_auto] items-center gap-4 rounded-lg border bg-gray-50/50 p-4 dark:bg-gray-800/20"
      >
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{field.label}</p>
        <Badge variant="outline" className="text-xs font-normal">{field.type || 'N/A'}</Badge>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 rounded-lg border bg-gray-50/50 p-3 dark:bg-gray-800/20"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5 text-gray-400 hover:text-gray-600" />
      </div>

      <Controller
        control={control}
        name={`fields.${index}.key`}
        render={({ field: { value, onChange } }) => (
          <SearchableSelect
            value={value}
            onChange={(val: any) => {
              onChange(val);
              onFieldChange(index, 'key', val);
            }}
            options={availableFieldTypes.map((type) => ({
              value: String(type.id),
              label: type.categoryName,
            }))}
            placeholder="Select a field"
            searchPlaceholder="Search fields..."
            emptyText="No fields found."
          />
        )}
      />

      <div className="w-24 text-center text-sm text-gray-600 dark:text-gray-400">
        <Controller
          control={control}
          name={`fields.${index}.key`}
          render={({ field: { value } }) => {
            const type = availableFieldTypes.find(f => f.id === Number(value));
            return <>{type?.fieldType || 'N/A'}</>;
          }}
        />
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(index)}
        className="mx-auto"
        type="button"
      >
        <Trash2 className="h-4 w-4 text-red-500" />
      </Button>
    </div>
  );
}

/**
 * Dynamic Fields Edit/view comp
 * Users can manage already added dynamic fields here for template creation
 */

import React, { forwardRef, useImperativeHandle, useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { GripVertical, Plus, Trash2, User } from 'lucide-react';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { Badge } from '@/components/ui/Badge';
import { CommonTooltip } from '@/components/ui/CommonTooltip';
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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { FieldDefinitionRequest, SalutationData } from '@/types';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from "@/components/ui/Label";
import { useTranslation } from "react-i18next";
import { MultiSelect } from '@/components/ui/MultiSelect';
import { Switch } from '../ui';
import { cn } from '@/lib/utils';
import InfoBanner from './InfoBanner';


interface SortableFieldItemProps {
  field: FieldDefinitionRequest;
  index: number;
  availableFieldTypes: any[];
  onFieldChange: (
    index: number,
    field: keyof FieldDefinitionRequest,
    value: any
  ) => void;
  onRemove: (index: number) => void;
  isViewMode?: boolean;
  showEditableCheckbox?: boolean;
}

function SortableFieldItem({
  field,
  index,
  availableFieldTypes,
  onFieldChange,
  onRemove,
  isViewMode,
  showEditableCheckbox = false,
}: SortableFieldItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `${field.key}-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const selectedField = availableFieldTypes.find(
    (f) => f.id === Number(field.key)
  );

  if (isViewMode) {
    return (
      <>
        <div className="flex items-center py-1">
          <div className={cn(
            "flex items-center gap-2",
            field.isEditable ? "text-green-600 dark:text-green-400 font-semibold" : "text-gray-800 dark:text-gray-200"
          )}>
            <p className="text-sm font-medium">
              {field.label}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs font-normal">
          {field.type || 'N/A'}
        </Badge>
      </>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "grid items-center gap-4 rounded-lg border bg-gray-50/50 p-3 dark:bg-gray-800/20",
        showEditableCheckbox
          ? "grid-cols-[40px_1fr_120px_80px_100px_auto]"
          : "grid-cols-[40px_1fr_120px_80px_auto]"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5 text-gray-400 hover:text-gray-600" />
      </div>

      <div className="flex items-center gap-2 flex-1">
        {/* Removed checkbox from here */}
        <div className="flex-1">
          <SearchableSelect
            value={field.key}
            onChange={(value: any) => onFieldChange(index, 'key', value)}
            options={availableFieldTypes
              .filter((type) => type.id !== null && String(type.id) !== '')
              .map((type) => ({
                value: String(type.id),
                label: type.categoryName,
              }))
            }
            placeholder="Select a field"
            searchPlaceholder="Search fields..."
            emptyText="No fields found."
          />
        </div>
      </div>

      <div className="text-center text-sm text-gray-600 dark:text-gray-400">
        {selectedField?.fieldType || 'N/A'}
      </div>
      <div className="flex items-center justify-center">
        <Switch
          checked={field.required}
          onCheckedChange={(value) => onFieldChange(index, 'required', value)}
        />
      </div>

      {showEditableCheckbox && (
        <div className="flex items-center justify-center">
          <CommonTooltip
            content={
              field.isEditable ?? true
                ? "Click to make non-editable"
                : "Click to make editable"
            }
            side="top"
          >
            <div
              onClick={() => onFieldChange(index, 'isEditable', !(field.isEditable ?? true))}
              className="cursor-pointer active:scale-95 transition-all"
            >
              <Badge
                className={cn(
                  "text-[10px] font-bold px-2.5 py-0.5 border-none rounded-full transition-all duration-300 shadow-sm",
                  (field.isEditable ?? true)
                    ? "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800 hover:opacity-90"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                )}
              >
                Editable
              </Badge>
            </div>
          </CommonTooltip>
        </div>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(index)}
        className="mx-auto"
      >
        <Trash2 className="h-4 w-4 text-red-500" />
      </Button>
    </div >
  );
}
interface DynamicFieldsFormProps {
  fields: FieldDefinitionRequest[];
  setFields: (fields: FieldDefinitionRequest[]) => void;
  availableFieldTypes: any[];
  showSalutation?: boolean;
  salutationFieldType?: SalutationData;
  onSalutationFieldTypeChange?: (value?: SalutationData) => void;
  salutationEnabled?: boolean;
  onSalutationToggle?: (value: boolean) => void;
  viewOnly?: boolean;
  salutationFields?: string[];
  onSalutationFieldsChange?: (fields: string[]) => void;
  showEditableCheckbox?: boolean;
}

export interface DynamicFieldsFormRef {
  handleAddField: () => void;
  getSalutationPayload: () => {
    salutationData: SalutationData | null;
    salutationRequiredFields: any[];
  };
}

export const TemplateEditForm = forwardRef<
  DynamicFieldsFormRef,
  DynamicFieldsFormProps
>(({ fields, setFields, availableFieldTypes, showSalutation, salutationFieldType, onSalutationFieldTypeChange, salutationEnabled: propSalutationEnabled, onSalutationToggle, viewOnly, salutationFields: propSalutationFields, onSalutationFieldsChange, showEditableCheckbox = false }, ref) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  const { t } = useTranslation('forms');
  // Internal state for salutation enabled toggle
  const [salutationEnabledState, setSalutationEnabledState] = useState(propSalutationEnabled ?? false);
  // Internal state for salutation field type and fields
  const [internalSalutationFieldType, setInternalSalutationFieldType] = useState<SalutationData | undefined>(salutationFieldType);
  const [internalSalutationFields, setInternalSalutationFields] = useState<string[]>(propSalutationFields ?? []);

  // Sync internal state with props when they change
  useEffect(() => {
    if (propSalutationEnabled !== undefined) {
      setSalutationEnabledState(propSalutationEnabled);
    }
  }, [propSalutationEnabled]);

  useEffect(() => {
    setInternalSalutationFieldType(salutationFieldType);
  }, [salutationFieldType]);

  useEffect(() => {
    setInternalSalutationFields(propSalutationFields ?? []);
  }, [propSalutationFields]);


  const handleSalutationToggle = (value: boolean) => {
    setSalutationEnabledState(value);
    onSalutationToggle?.(value);
  }

  const handleSalutationFieldTypeChange = (value: string) => {
    if (!value) {
      setInternalSalutationFieldType(undefined);
      onSalutationFieldTypeChange?.(undefined);
      return;
    }

    const selectedField = availableFieldTypes.find(f => String(f.id) === value);
    if (selectedField) {
      const newSalutationData: SalutationData = {
        fieldName: selectedField.categoryName,
        fieldId: selectedField.id,
        fieldType: selectedField.categoryKey
      };
      setInternalSalutationFieldType(newSalutationData);
      onSalutationFieldTypeChange?.(newSalutationData);
    }
  }

  const handleSalutationFieldsChange = (value: string[]) => {
    setInternalSalutationFields(value);
    onSalutationFieldsChange?.(value);
  };

  const handleAddField = () => {
    setFields([
      ...fields,
      { key: '', type: '', label: '', sortOrder: fields.length + 1, isEditable: false },
    ]);
  };

  const getSalutationPayload = () => {
    if (!showSalutation || !salutationEnabledState) {
      return {
        salutationData: null,
        salutationRequiredFields: []
      };
    }

    const salutationData = internalSalutationFieldType;

    // Create salutation required fields by matching selected fields with dynamic fields
    const salutationRequiredFields = internalSalutationFields
      .map(fieldKey => {
        // Handle the static "First Name" option
        if (fieldKey === 'first_name_static' && salutationData) {
          return {
            fieldName: 'First Name',
          };
        }

        // Handle regular dynamic fields
        const field = fields.find(f => f.key === fieldKey);
        if (field && salutationData) {
          return {
            fieldName: field.label,
            fieldId: salutationData.fieldId,
            fieldType: salutationData.fieldType,
          };
        }
        return null;
      })
      .filter(Boolean);

    return {
      salutationData: salutationData || null,
      salutationRequiredFields
    };
  };

  useImperativeHandle(ref, () => ({
    handleAddField,
    getSalutationPayload,
  }));

  const handleRemoveField = (index: number) => {
    const updatedFields = fields
      .filter((_, i) => i !== index)
      .map((field, idx) => ({
        ...field,
        sortOrder: idx + 1,
      }));
    setFields(updatedFields);
  };

  const handleFieldChange = (
    index: number,
    field: keyof FieldDefinitionRequest,
    value: any
  ) => {
    const newFields = fields.map((item, i) => {
      if (i === index) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'key') {
          const selectedField = availableFieldTypes.find(
            (f) => f.id === Number(value)
          );
          if (selectedField) {
            updatedItem.type = selectedField.categoryKey;
            updatedItem.label = selectedField.categoryName;
          }
        }
        return updatedItem;
      }
      return item;
    });
    setFields(newFields);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex(
        (field, i) => `${field.key}-${i}` === active.id
      );
      const newIndex = fields.findIndex(
        (field, i) => `${field.key}-${i}` === over.id
      );

      const reorderedFields = arrayMove(fields, oldIndex, newIndex);

      const updatedFields = reorderedFields.map((field, index) => ({
        ...field,
        sortOrder: index + 1,
      }));

      setFields(updatedFields);
    }
  };

  return (
    <>
      <div className="space-y-4">
        <div className="space-y-3">
          {fields.length > 0 && (
            <div className={cn(
              "grid items-center gap-4 px-4 text-sm font-medium text-muted-foreground",
              showEditableCheckbox
                ? "grid-cols-[40px_1fr_120px_80px_100px_auto]"
                : "grid-cols-[40px_1fr_120px_80px_auto]"
            )}>
              <div />
              <label>Field Name</label>
              <label className="text-center">Field Type</label>
              <label className="text-center">Required</label>
              {showEditableCheckbox && <label className="text-center">Editable</label>}
              <label className="text-center">Remove</label>
            </div>
          )}
          <div className="max-h-96 overflow-y-auto">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={fields.map((f, i) => `${f.key}-${i}`)}
                strategy={verticalListSortingStrategy}
              >
                {fields.map((field, index) => (
                  <SortableFieldItem
                    key={`${field.key}-${index}`}
                    field={field}
                    index={index}
                    availableFieldTypes={availableFieldTypes}
                    onFieldChange={handleFieldChange}
                    onRemove={handleRemoveField}
                    isViewMode={false}
                    showEditableCheckbox={showEditableCheckbox}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleAddField} variant="outline" className="group">
            <div className="flex items-center gap-1">
              <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
              {/* <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
              Add Dynamic Field
            </span> */}
            </div>
          </Button>
        </div>
      </div>
      {showSalutation && (
        <div className=" rounded-lg mb-4 rounded-lg border bg-gray-50/50 p-3 dark:bg-gray-800/20 mt-4">
          <div className="relative -mx-3 px-3 pb-3 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-foreground font-medium flex items-center gap-2"><User className="h-5 w-5 text-primary" />{t('label.salutationSettings', 'Salutation Settings')}</h4>
          </div>
          <div className="flex flex-row items-center justify-between rounded-lg border border-gray-200 p-4 shadow-sm dark:border-gray-800 dark:bg-transparent mt-4">
            <div className="space-y-0.5">
              <Label htmlFor="salutation-toggle" className="text-base font-medium text-gray-900 dark:text-gray-100">{t('label.enableSalutation', 'Enable Salutation')}</Label>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Enable to add salutation to the template.
              </div>
            </div>
            <Switch
              id="salutation-toggle"
              checked={salutationEnabledState}
              onCheckedChange={handleSalutationToggle}
              disabled={viewOnly}
            />
          </div>
          {salutationEnabledState && (
            <>
              {/* <p className="text-xs text-muted-foreground mb-3 ml-1 italic pt-4">
                {t('label.salutationDescription', 'Salutation will be common for all the fields choosen here (eg. Mr.John Doe).')}
              </p> */}
              <InfoBanner message={t('label.salutationDescription', 'Salutation will be common for all the fields chosen here (eg. Mr.John Doe).')} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <Label className="mb-2 font-small text-muted-foreground">{t('label.salutationFieldType', 'Salutation Field')}</Label>
                  <SearchableSelect
                    value={internalSalutationFieldType ? String(internalSalutationFieldType.fieldId) : ''}
                    onChange={handleSalutationFieldTypeChange}
                    options={availableFieldTypes
                      .filter(
                        (fieldType) =>
                          fieldType.id !== null && String(fieldType.id) !== ''
                      )
                      .map((fieldType) => ({
                        value: String(fieldType.id),
                        label: fieldType.categoryName,
                      }))
                    }
                    placeholder={t('placeholder.selectFieldType', 'Select field')}
                    searchPlaceholder={t(
                      'placeholder.searchFieldTypes',
                      'Search field types...'
                    )}
                    emptyText={t(
                      'emptyText.noFieldTypesFound',
                      'No field types found.'
                    )}
                    disabled={viewOnly}
                  />
                </div>
                <div>
                  <Label className="mb-2 font-small text-muted-foreground mb-2">{t('label.salutationFields', 'Required Fields')}</Label>
                  <MultiSelect
                    options={[
                      // Add static "First Name" option for salutation selection
                      {
                        value: 'first_name_static',
                        label: 'First Name'
                      },
                      // Add all dynamic fields that are not already added
                      ...fields
                        .sort((a, b) => a.sortOrder - b.sortOrder)
                        .filter(field => field.key !== 'first_name_static') // Prevent duplicates
                        .map(field => ({
                          value: field.key,
                          label: field.label
                        }))
                    ]}
                    value={internalSalutationFields}
                    onChange={onSalutationFieldsChange ? onSalutationFieldsChange : setInternalSalutationFields}
                    disabled={viewOnly}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
});

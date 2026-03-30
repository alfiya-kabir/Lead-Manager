import React, { useState, useEffect } from 'react';
import {
  DndContext,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  PointerSensor,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { FieldPalette } from './components/FieldPalette';
import { FormCanvas } from './components/FormCanvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ActionBar } from './components/ActionBar';
import { DragOverlayComponent } from './components/DragOverlay';
import type { FormBuilderField, FieldCategory } from '@/types/form-builder';
import { generateFormHTML, generateEmbedJS } from './utils/formGenerator';
import { downloadHTMLFile } from './utils/fileDownloader';
import { FormBuilderService } from '@/services/form-builder-service';
import { useToast } from '@/contexts/ToastContext';
import { handleApiError } from '@/lib/api-client';
import { sortFieldCategories, mergeFieldProperties, generateDuplicateFieldLabel } from './utils';
import { Skeleton } from '@/components';
import { PreviewDrawer } from './components/PreviewDrawer';
import { validateFormFields } from './utils/validation';

import { mapApiToFields } from './utils/mapApiToFields';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { useQuery } from '@tanstack/react-query';
import { useFormPublisher } from './hooks/useFormPublisher';

interface FormBuilderProps {
  formId?: string | number;
  formUuid?: string;
  onNavigateBack?: (shouldRefresh?: boolean) => void;
}

export const FormBuilder: React.FC<FormBuilderProps> = ({
  formId: propFormId,
  onNavigateBack,
  formUuid
}) => {
  const [searchParams] = useSearchParams();
  const urlFormId = searchParams.get('id');

  // Use URL formId if prop formId is not provided
  const formId =
    propFormId || (urlFormId ? parseInt(urlFormId, 10) : undefined);
  const [fields, setFields] = useState<FormBuilderField[]>([]);
  const [formMetadata, setFormMetadata] = useState({
    title: 'Contact Us Form',
    description: "Please fill out this form and we'll get back to you shortly.",
    thankYouMessage: 'Thank you for reaching out!'
  });

  const { success, error } = useToast()
  
  const [formStyles, setFormStyles] = useState({
    backgroundColor: '#ffffff',
    textPrimaryColor: '#000000',
    textSecondaryColor: '#666666',
    buttonBgColor: '#000000',
  });

  // Drag state
  const [activeId, setActiveId] = useState<string | number | null>(null);
  const [activeItem, setActiveItem] = useState<any>(null);

  // Preview state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [dragWidth, setDragWidth] = useState<number | undefined>(undefined);

  const [isDirty, setIsDirty] = useState(false);

  const { user } = useAuthStore();

  // Form Publisher Hook
  const { handleSaveDraft, handlePublish, loadingAction } = useFormPublisher({
    formId,
    fields,
    formMetadata,
    formStyles,
    user,
    setIsDirty,
    onNavigateBack
  });

  const { data: categoriesData, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['fieldConfigs'],
    queryFn: () => FormBuilderService.getFieldConfigs(),
    staleTime: 5 * 60 * 1000,
  });

  const fieldCategories = categoriesData ? sortFieldCategories(categoriesData) : [];

  const { data: formData, isLoading: isFormLoading, error: formError } = useQuery({
    queryKey: ['form', formId],
    queryFn: () => FormBuilderService.getFormById(formId as number),
    enabled: !!formId,
  });

  const isLoading = isCategoriesLoading || (!!formId && isFormLoading);

  useEffect(() => {
    if (formError) {
      error(handleApiError(formError as any));
    }
  }, [formError, error]);

  useEffect(() => {
    if (formId && formData) {
      setFormMetadata({
        title: formData.title || '',
        description: formData.description || '',
        thankYouMessage: formData.successMessage || ''
      });

      if (formData.formStyle) {
        setFormStyles({
          backgroundColor: formData.formStyle.backgroundColor || '#ffffff',
          textPrimaryColor: formData.formStyle.textPrimaryColor || '#000000',
          textSecondaryColor: formData.formStyle.textSecondaryColor || '#666666',
          buttonBgColor: formData.formStyle.buttonBgColor || '#000000'
        });
      }

      if (formData.fields && Array.isArray(formData.fields)) {
        const mappedFields = mapApiToFields(formData.fields);
        setFields(mappedFields);

        // Pre-cache properties for all fields so generateFormPayload works 
        // even if a field isn't selected in the PropertiesPanel
        formData.fields.forEach((apiField: any) => {
          if (apiField.fieldsId && apiField.properties) {
            FormBuilderService.setCachedProperties(apiField.fieldsId, apiField.properties);
          }
        });
      }
      
      // After initial data is loaded, reset dirty state to false 
      // to clearly track only subsequent user changes
      setIsDirty(false);
    }
  }, [formId, formData]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
    setActiveItem(event.active.data.current);

    // Measure width if it's a field (not a template)
    if (!event.active.data.current?.isTemplate) {
      const el = document.getElementById(event.active.id.toString());
      if (el) {
        setDragWidth(el.offsetWidth);
      }
    } else {
      setDragWidth(undefined);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveItem(null);
    setDragWidth(undefined);

    if (!over) return;

    // Handle adding new field from palette
    if (active.data.current?.isTemplate) {
      // Only add if dropped on canvas or an existing field (not back on palette)
      const isDroppedOnCanvas = over.id === 'form-canvas';
      const isDroppedOnField = fields.some(f => f.id === over.id);
      const isDroppedOnPalette = String(over.id).startsWith('palette-');

      // Don't add if dropped back on palette
      if (isDroppedOnPalette) {
        return;
      }

      // Only proceed if dropped on canvas or a field
      if (isDroppedOnCanvas || isDroppedOnField) {
        const type = active.data.current.type;
        const label = active.data.current.label;

        const newField: FormBuilderField = {
          id: Date.now().toString(),
          configId: active.data.current.id,     // reference to the field config id for fetching properties coming from API
          label: label,
          placeholder: `Enter ${label.toLowerCase()}`,
          type: type,
          required: false,
          helpText: null,
          isSelected: true,
          layout: { width: '100%' }
        };

        setFields((prev) => {
          setIsDirty(true);
          // Deselect all others
          const deselected = prev.map(f => ({ ...f, isSelected: false }));

          // If dropped over a specific field, insert after it
          if (over.id !== 'form-canvas') {
            const overIndex = deselected.findIndex((f) => f.id === over.id);
            const newFields = [...deselected];
            newFields.splice(overIndex + 1, 0, newField);
            return newFields;
          }

          // Otherwise add to end
          return [...deselected, newField];
        });
      }
      return;
    }

    // Handle reordering
    if (active.id !== over.id) {
      // If dropped over the container (gaps), ignore reordering
      if (over.id === 'form-canvas') return;

      setFields((items) => {
        setIsDirty(true);
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSelectField = (id: string | number) => {
    setFields(fields.map(f => ({
      ...f,
      isSelected: f.id === id
    })));
  };

  const handleDeleteField = (id: string | number) => {
    setIsDirty(true);
    setFields(fields.filter(f => f.id !== id));
  };

  const handleDuplicateField = (id: string | number) => {
    const field = fields.find(f => f.id === id);
    if (field) {
      const newField: FormBuilderField = {
        ...field,
        id: Date.now().toString(),
        fieldsId: undefined, // New field, no database ID yet
        label: generateDuplicateFieldLabel(field.label),
        isSelected: true
      };
      setFields(prev => {
        setIsDirty(true);
        const index = prev.findIndex(f => f.id === id);
        const newFields = prev.map(f => ({ ...f, isSelected: false }));
        newFields.splice(index + 1, 0, newField);
        return newFields;
      });
    }
  };

  const handleAddFieldFromPalette = (fieldId: string | number, fieldType: string, fieldLabel: string) => {
    const newField: FormBuilderField = {
      id: Date.now().toString(),
      configId: fieldId,
      label: fieldLabel,
      placeholder: `Enter ${fieldLabel.toLowerCase()}`,
      type: fieldType,
      required: false,
      helpText: null,
      isSelected: true,
      layout: { width: '100%' }
    };

    setFields((prev) => {
      setIsDirty(true);
      // Deselect all others and add new field to end
      const deselected = prev.map(f => ({ ...f, isSelected: false }));
      return [...deselected, newField];
    });
  };


  const handleUpdateField = (id: string | number, updates: Partial<FormBuilderField>) => {
    setIsDirty(true);
    setFields(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, ...updates };
      }
      return f;
    }));
  };


  const handlePreview = () => {
    setIsPreviewOpen(true);
  }
  const handleMetadataUpdate = (updates: Partial<typeof formMetadata>) => {
    setIsDirty(true);
    setFormMetadata(prev => ({ ...prev, ...updates }));
  };

  const handleFormUpdate = (updates: Partial<typeof formStyles>) => {
    setIsDirty(true);
    setFormStyles(prev => ({
      ...prev,
      ...updates
    }));
  };

  const handleCancel = () => {
    onNavigateBack?.(false); // Pass false for no refresh
  };

  const selectedField = fields.find(f => f.isSelected);
  const formValidity = validateFormFields(fields);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col h-[calc(100vh-6rem)] max-w-100 mx-auto rounded-lg">
        <div className="grid flex-1 overflow-hidden relative bg-background grid-cols-[20%_50%_30%]">
          
          {isLoading ? (
            <div className="space-y-6 p-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
          ) : (
            <FieldPalette
              categories={fieldCategories}
              onAddField={handleAddFieldFromPalette}
            />
          )}

          <FormCanvas
            metadata={formMetadata}
            onMetadataChange={handleMetadataUpdate}
            fields={fields}
            formStyles={formStyles}
            onSelectField={handleSelectField}
            onDeleteField={handleDeleteField}
            onDuplicateField={handleDuplicateField}
            isLoading={isLoading}
            isEdit={!!formId}
          />

          <PropertiesPanel
            field={selectedField}
            onUpdate={handleUpdateField}
            formStyles={formStyles}
            onFormUpdate={handleFormUpdate}
          />
        </div>

        <ActionBar 
          onSaveDraft={handleSaveDraft} 
          onPublish={handlePublish} 
          isPublishing={loadingAction === 'publish'}
          isSavingDraft={loadingAction === 'draft'}
          onPreview={handlePreview}
          isDirty={isDirty}
          isEdit={!!formId}
          onCancel={handleCancel}
          isDisabled={!formValidity.isValid}
        />
      </div>

      <DragOverlayComponent
        activeId={activeId}
        activeItem={activeItem}
        dragWidth={dragWidth}
        fields={fields}
      />

      <PreviewDrawer 
        isOpen={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        fields={fields}
        metadata={formMetadata}
        styles={formStyles}
      />
    </DndContext>
  );
};
export default FormBuilder;

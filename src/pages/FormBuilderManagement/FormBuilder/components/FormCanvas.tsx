import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';
import { SortableField } from './SortableField';
import { FormInput } from '@/components/ui/FormBuilderCanvasInput';
import type { FormBuilderField, formStyle } from '@/types/form-builder';
import InfoBanner from '@/components/common/InfoBanner';
import { useTranslation } from 'react-i18next';
import { FormSkeleton, Skeleton } from '@/components/ui/Skeleton';


interface FormCanvasProps {
  fields: FormBuilderField[];
  metadata: {
    title: string;
    description: string;
    thankYouMessage: string;
  };
  formStyles?: formStyle
  onMetadataChange: (updates: Partial<FormCanvasProps['metadata']>) => void;
  onSelectField: (id: string | number) => void;
  onDeleteField: (id: string | number) => void;
  onDuplicateField: (id: string | number) => void;
  isLoading?: boolean;
  isEdit?: boolean;
}

export const FormCanvas: React.FC<FormCanvasProps> = ({
  fields,
  metadata,
  formStyles = {
    backgroundColor: '#ffffff',
    textPrimaryColor: '#000000',
    textSecondaryColor: '#666666',
    buttonBgColor: '#000000',
  },
  onMetadataChange,
  onSelectField,
  onDeleteField,
  onDuplicateField,
  isLoading,
  isEdit,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'form-canvas',
  });
  const { t } = useTranslation('forms');

  return (
    <div className="h-full overflow-y-auto bg-muted/20 p-6">
      <div
        className="mx-auto max-w-[800px] rounded-xl border border-border p-10 shadow-lg"
        style={{
          backgroundColor: formStyles.backgroundColor,
          // color: formStyles.textColor,
        }}
      >
        {/* Form Header */}
        <div className="mb-8 border-b-2 border-border/60 pb-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
            </div>
          ) : (
            <>
              <FormInput
                id="form-title"
                type="text"
                variant="title"
                textColor={formStyles.textPrimaryColor}
                value={metadata.title}
                onChange={(e) => onMetadataChange({ title: e.target.value })}
                placeholder="Form Title"
              />
              <FormInput
                type="text"
                variant="description"
                textColor={formStyles.textSecondaryColor}
                value={metadata.description}
                onChange={(e) => onMetadataChange({ description: e.target.value })}
                placeholder="Form Description"
              />
            </>
          )}
        </div>

        {/* Form Fields Area - Only show grid styling when fields exist */}
        {fields.length > 0 ? (
          <div
            ref={setNodeRef}
            className={cn(
              'grid grid-cols-2 gap-4 rounded-lg pb-8 transition-colors',
              isOver && 'bg-primary/5 ring-2 ring-primary/20'
            )}
          >
            <SortableContext
              items={fields.map((f) => f.id)}
              strategy={rectSortingStrategy}
            >
              {fields.map((field) => (
                <SortableField
                  key={field.id}
                  field={field}
                  onSelect={onSelectField}
                  onDelete={onDeleteField}
                  onDuplicate={onDuplicateField}
                  formStyles={formStyles}
                />
              ))}
            </SortableContext>
          </div>
        ) : (
          <div
            ref={setNodeRef}
            className={cn(
              'min-h-[400px] rounded-lg transition-colors',
              isOver && 'bg-primary/5 ring-2 ring-primary/20'
            )}
          >
            {isLoading && isEdit ? (
              <FormSkeleton fieldCount={4} className="p-4" />
            ) : !isOver && (
              <div
                className="flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-10 text-center"
                style={{ color: formStyles.textSecondaryColor }}
              >
                <div className="mb-2 text-4xl" style={{ opacity: 0.5 }}>
                  +
                </div>
                <div className="font-medium">Drag and drop fields here</div>
                <div className="mt-1 text-xs">
                  or click a field from the left panel
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-8 border-t border-border/60 pt-6">
          <button
            className="mb-10 w-full rounded-lg py-3 text-lg font-medium text-white"
            style={{
              backgroundColor: formStyles.buttonBgColor || '#000000',
            }}
          >
            Submit
          </button>
          {/* Thank You Message Section */}
          {/* Title & Description */}
          <div className="mb-4 space-y-1 border-t border-border/60 pt-6">
            <h2 className="text-base font-semibold text-black">Thank You Message</h2>
            <InfoBanner message={t('fb.thankyouEditMsg', 'Customize the Thank You message displayed after a successful form submission.')} />
          </div>

          <div className="flex flex-col items-center space-y-4 rounded-lg border border-dashed border-border p-5 text-center shadow-md">
            <div className="flex w-full flex-col space-y-3">
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-green-200 bg-green-50">
                  <span className="text-base">✅</span>
                </div>
                <h3 className="text-lg font-semibold"
                style={{color: formStyles.textPrimaryColor}}>Message Sent!</h3>
              </div>

              {/* Input */}
              <FormInput
                type="text"
                variant="centered"
                textColor={formStyles.textSecondaryColor}
                value={metadata.thankYouMessage}
                onChange={(e) =>
                  onMetadataChange({ thankYouMessage: e.target.value })
                }
                placeholder="Thank You Message (Shown after submission)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

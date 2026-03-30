import { useState } from 'react';
import { useTemplate } from '@/hooks/useTemplate';
import { FormSkeleton } from '@/components/ui/Skeleton';
import { TemplateForm } from './TemplateForm';
import { TemplateView } from './TemplateView';

interface Props {
  onTemplateCreated?: () => void;
  initialExpanded?: boolean;
  isEditMode?: boolean;
  isCopyMode?: boolean;
  isViewMode?: boolean;
  onCancel?: () => void;
  templateId?: number;
  isPreviewing: boolean;
  setIsPreviewing: (isPreviewing: boolean) => void;
}

const TemplateCreationForm = ({
  onTemplateCreated,
  initialExpanded,
  isEditMode,
  isCopyMode,
  isViewMode,
  onCancel,
  templateId,
  isPreviewing,
  setIsPreviewing,
}: Props) => {
  const [isExpanded] = useState(!!initialExpanded);

  const { isLoading, editTemplate, availableFields, staticFields, additionalFields } =
    useTemplate(isExpanded, isEditMode, isViewMode, isCopyMode, templateId);

  if (isLoading) {
    return (
      <div className="mt-4">
        <FormSkeleton fieldCount={6} />
      </div>
    );
  }

  return (
    <div className="w-full">
      {isViewMode ? (
        <TemplateView
          editTemplate={editTemplate}
          onCancel={onCancel}
        />
      ) : (
        <TemplateForm
          isEditMode={isEditMode}
          isCopyMode={isCopyMode}
          templateId={templateId}
          onTemplateCreated={onTemplateCreated}
          onCancel={onCancel}
          editTemplate={editTemplate}
          availableFields={availableFields}
          staticFields={staticFields}
          additionalFields={additionalFields}
          isPreviewing={isPreviewing}
          setIsPreviewing={setIsPreviewing}
        />
      )}
    </div>
  );
};

export default TemplateCreationForm;

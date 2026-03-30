import React from 'react';
import { Button } from '@/components/ui/Button';

interface ActionBarProps {
  onSaveDraft: () => void;
  onPublish: () => void;
  onPreview?: () => void;
  onCancel?: () => void;
  isPublishing?: boolean;
  isSavingDraft?: boolean;
  isDirty?: boolean;
  isEdit?: boolean;
  isDisabled?: boolean;
}

export const ActionBar: React.FC<ActionBarProps> = ({ 
  onSaveDraft, 
  onPublish, 
  onPreview,
  onCancel,
  isPublishing,
  isSavingDraft,
  isDirty = false,
  isEdit = false,
  isDisabled = false
}) => {
  const isAnyLoading = isPublishing || isSavingDraft;
  const isActionDisabled = isAnyLoading || (isEdit && !isDirty) || isDisabled;

  return (
    <div className="bg-card border-t border-border px-6 py-4 flex justify-between items-center shadow-sm z-10 w-full">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {/* <span className="w-2 h-2 rounded-full bg-green-500" />
        <span>Saved 2 minutes ago</span> */}
      </div>
      <div className="flex gap-3">
        <Button variant="gradient-text" onClick={onCancel} >
          Cancel
        </Button>
        <Button variant="gradient-text" onClick={onPreview} disabled={isAnyLoading}>
          Preview
        </Button>
        <Button variant="gradient-text" onClick={onSaveDraft} disabled={isActionDisabled}>
          {isSavingDraft ? 'Saving...' : 'Save as Draft'}
        </Button>
        <Button variant="default" onClick={onPublish} disabled={isActionDisabled}>
          {isPublishing ? 'Publishing...' : 'Publish Form'}
        </Button>
      </div>
    </div>
  );
};

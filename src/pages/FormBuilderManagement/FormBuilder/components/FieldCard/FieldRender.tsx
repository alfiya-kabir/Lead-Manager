import React from 'react';
import { FieldControl } from '../FieldControl';
import type { FormBuilderField, formStyle } from '@/types/form-builder';

interface FieldRenderProps {
  field: FormBuilderField;
  formStyles?: formStyle;
}

export const FieldRender: React.FC<FieldRenderProps> = ({ field, formStyles }) => {
  if (field.hidden) {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground italic bg-muted/30 p-2 rounded border border-dashed border-border w-full">
        Hidden field: {field.label}
      </div>
    );
  }

  return (
    <FieldControl 
      id={field.id}
      type={field.type}
      label={field.label}
      placeholder={field.placeholder}
      options={field.options}
      helpText={field.helpText}
      linkUrl={(field as any).linkUrl}   // 
      mode="preview"
      formStyles={formStyles}
      defaultValue={field.defaultValue}
    />
  );
};

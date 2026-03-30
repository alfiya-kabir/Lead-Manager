import React from 'react';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';
import { ActionBtn, ACTION_BUTTONS } from './ActionBtn';
import { FieldRender } from './FieldRender';
import type { SortableFieldProps } from './types';
import type { formStyle } from '@/types/form-builder';

const LAYOUT_TYPES = ['heading', 'divider'];

export const FieldCard: React.FC<
  SortableFieldProps & {
    dragHandleProps?: any;
    style?: React.CSSProperties;
    innerRef?: any;
    formStyles?: formStyle;
  }
> = ({
  field,
  onSelect,
  onDelete,
  onDuplicate,
  dragHandleProps,
  style,
  innerRef,
  formStyles,
}) => {
  const isLayoutField = LAYOUT_TYPES.includes(field.type);

  return (
    <div
      ref={innerRef}
      id={field.id.toString()}
      style={style}
      className={cn(
        "group relative bg-card rounded-lg transition-all",
        field.isSelected
          ? "border-2 border-brand-blue shadow-md hover:shadow-lg"
          : "border border-border hover:border-primary hover:shadow-sm",
        // Layout fields (heading, divider) have different padding
        isLayoutField
          ? field.type === 'heading'
            ? "py-4 px-3"
            : "py-6 px-3"
          : "p-3",
        // Standard fields can be 50% or 100% width, layout fields are always full width
        isLayoutField ? 'col-span-2' : field.layout?.width === '50%' ? 'col-span-1' : 'col-span-2'
      )}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(field.id);
      }}
    >
      {/* Drag Handle */}
      {dragHandleProps && (
        <div
          {...dragHandleProps}
          className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground"
        >
          <GripVertical size={16} />
        </div>
      )}

      {/* Action Buttons */}
      <div
        className={cn(
          "absolute top-2 right-2 flex gap-1 transition-opacity z-10",
          field.isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        {ACTION_BUTTONS.map((action) => (
          <ActionBtn
            key={action.title}
            icon={action.icon}
            title={action.title}
            color={action.color}
            onClick={(e) => {
              e.stopPropagation();
              if (action.action === 'delete') onDelete(field.id);
              if (action.action === 'duplicate') onDuplicate(field.id);
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="pl-6">
        {/* Label for standard fields (excluded terms and captcha as they have their own or no label) */}
        {!isLayoutField && field.type !== 'hidden' && field.type !== 'terms' && field.type !== 'captcha' && (
          <label
            className="block text-sm font-medium mb-2 pointer-events-none break-words whitespace-normal word-break"
            style={{ color: formStyles?.textPrimaryColor || 'inherit' }}
          >
            {field.label} {field.required && <span className="text-destructive">*</span>}
          </label>
        )}

        <FieldRender field={field} formStyles={formStyles} />

        {/* Help text for standard fields (excluded terms and captcha) */}
        {!isLayoutField && field.helpText && field.type !== 'hidden' && field.type !== 'terms' && field.type !== 'captcha' && (
          <p className="mt-1.5 text-xs pointer-events-none break-words whitespace-normal word-break" >
            {field.helpText}
          </p>
        )}
      </div>
    </div>
  );
};

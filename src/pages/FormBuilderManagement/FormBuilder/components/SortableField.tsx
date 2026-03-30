// Role: An individual field on the canvas that can be reordered.

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FieldCard, type SortableFieldProps } from './FieldCard';
import type { formStyle } from '@/types/form-builder';

export const SortableField: React.FC<SortableFieldProps & { formStyles?: formStyle }> = (props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };

  return (
    <FieldCard
        {...props}
        innerRef={setNodeRef}
        style={style}
        dragHandleProps={{ ...attributes, ...listeners }}
    />
  );
};


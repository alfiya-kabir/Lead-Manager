import type { FormBuilderField } from '@/types/form-builder';

export interface SortableFieldProps {
  field: FormBuilderField;
  onSelect: (id: string | number) => void;
  onDelete: (id: string | number) => void;
  onDuplicate: (id: string | number) => void;
}

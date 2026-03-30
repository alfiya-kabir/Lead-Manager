export type SortDirection = 'asc' | 'desc';

export interface SortConfig<T> {
  field: keyof T;
  direction: SortDirection;
}

export interface ColumnDefinition<T> {
  key: string;
  labelKey?: string;
  label?: string;
  sortable: boolean;
  sortField?: keyof T;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

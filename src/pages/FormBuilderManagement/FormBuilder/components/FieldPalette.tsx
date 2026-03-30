import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { getIcon } from '../utils/iconMap';
import type { FieldCategory, FieldConfig } from '@/types/form-builder';

const DraggableField = ({ field, onClick }: { field: FieldConfig; onClick?: () => void }) => {
  const Icon = getIcon(field.iconKey);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${field.id}`,
    data: {
      id: field.id,
      type: field.type,
      label: field.name,
      iconKey: field.iconKey,
      isTemplate: true
    }
  });

  const style = isDragging ? {
    opacity: 0
  } : undefined;

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className="bg-muted/50 border shadow-md border-border rounded-lg p-3 cursor-move flex items-center gap-2.5 transition-all hover:bg-muted hover:border-primary hover:shadow-sm"
    >
      <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center text-primary-foreground shrink-0">
        <Icon size={14} />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground truncate">{field.name}</div>
        <div className="text-[10px] text-muted-foreground truncate">{field.description}</div>
      </div>
    </div>
  );
};

interface FieldPaletteProps {
  categories: FieldCategory[];
  onAddField?: (fieldId: string | number, fieldType: string, fieldLabel: string) => void;
}

export const FieldPalette: React.FC<FieldPaletteProps> = ({ categories, onAddField }) => {
  return (
    <div className="h-full border-r border-border overflow-y-auto flex flex-col bg-background text-foreground ">
      <div className="p-5">
        <h3 className="text-base font-semibold mb-5 text-foreground">Form Fields</h3>
        
        {categories.map((category, idx) => (
          <div key={category.categoryName || idx} className="mb-6">
            <div className="text-xs font-semibold uppercase text-muted-foreground mb-3 tracking-wide">
              {category.title}
            </div>
            <div className="space-y-2">
              {category.fields.map((field) => (
                <DraggableField 
                  key={field.id} 
                  field={field} 
                  onClick={() => onAddField?.(field.id, field.type, field.name)}
                />
              ))}
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            <p className="text-sm">No fields available</p>
          </div>
        )}
      </div>
    </div>
  );
};

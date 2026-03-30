import React from 'react';
import { DragOverlay, type UniqueIdentifier } from '@dnd-kit/core';
import { FieldCard } from './FieldCard';
import type { FormBuilderField } from '@/types/form-builder';
import { getIcon } from '../utils/iconMap';

interface DragOverlayProps {
  activeId: UniqueIdentifier | null;
  activeItem: any;
  dragWidth: number | undefined;
  fields: FormBuilderField[];
}

export const DragOverlayComponent: React.FC<DragOverlayProps> = ({ 
  activeId, 
  activeItem, 
  dragWidth, 
  fields 
}) => {
  return (
    <DragOverlay dropAnimation={null}>
      {activeId ? (
        activeItem?.isTemplate ? (
          <div className="bg-background border border-border rounded-lg p-3 flex items-center gap-2.5 shadow-xl w-[240px] cursor-grabbing opacity-90 scale-105 rotate-2">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center text-primary-foreground shrink-0">
              {(() => {
                const Icon = getIcon(activeItem.iconKey);
                return <Icon size={14} />;
              })()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground truncate">{activeItem.label}</div>
              <div className="text-[10px] text-muted-foreground truncate">Drag to add</div>
            </div>
          </div>
        ) : (
          (() => {
            const field = fields.find(f => f.id === activeId);
            return field ? (
              <div style={{ width: dragWidth ?? 720 }} className="opacity-90">
                <FieldCard
                  field={field}
                  onSelect={() => {}}
                  onDelete={() => {}}
                  onDuplicate={() => {}}
                  dragHandleProps={{}}
                />
              </div>
            ) : null;
          })()
        )
      ) : null}
    </DragOverlay>
  );
};
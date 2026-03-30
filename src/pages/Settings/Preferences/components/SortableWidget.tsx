import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { WidgetCard } from '@/components/common';
import type { Widget } from '@/types/tenant-preferences-types';

interface SortableWidgetProps {
    widget: Widget;
    t: any;
}

export const SortableWidget: React.FC<SortableWidgetProps> = ({ widget, t }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: widget.code });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`relative group cursor-grab active:cursor-grabbing ${isDragging ? 'ring-2 ring-primary ring-offset-2' : ''}`}
        >
            <div className="absolute top-2 right-2 p-1 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="h-4 w-4" />
            </div>
            <WidgetCard widget={widget} t={t} />
        </div>
    );
};

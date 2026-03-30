import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

interface SortableTableHeaderProps {
    column: { id: string; label: string };
}

export const SortableTableHeader: React.FC<SortableTableHeaderProps> = ({ column }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: column.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : 1,
    };

    return (
        <th
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`p-4 text-left font-medium cursor-grab active:cursor-grabbing relative group ${isDragging ? 'bg-muted' : ''}`}
        >
            <div className="flex items-center gap-2">
                <span>{column.label}</span>
                <div className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="h-3 w-3" />
                </div>
            </div>
        </th>
    );
};

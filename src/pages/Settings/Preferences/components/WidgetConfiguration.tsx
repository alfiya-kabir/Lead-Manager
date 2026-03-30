import React from 'react';
import { useTranslation } from 'react-i18next';
import { Layout } from 'lucide-react';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import {
    DndContext,
    closestCenter,
    type DragEndEvent,
    useSensor,
    useSensors,
    PointerSensor,
    KeyboardSensor
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    rectSortingStrategy,
    sortableKeyboardCoordinates
} from '@dnd-kit/sortable';
import { PreferenceCard } from './PreferenceCard';
import { SortableWidget } from './SortableWidget';
import type { Widget } from '@/types/tenant-preferences-types';

interface WidgetConfigurationProps {
    availableWidgets: Widget[];
    selectedWidgets: string[];
    handleWidgetToggle: (widgetCode: string) => void;
    setSelectedWidgets: (value: React.SetStateAction<string[]>) => void;
}

export const WidgetConfiguration: React.FC<WidgetConfigurationProps> = ({
    availableWidgets,
    selectedWidgets,
    handleWidgetToggle,
    setSelectedWidgets,
}) => {
    const { t } = useTranslation(['modules', 'forms']);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setSelectedWidgets((items) => {
                const oldIndex = items.indexOf(active.id.toString());
                const newIndex = items.indexOf(over.id.toString());
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    return (
        <PreferenceCard
            title={t('preferences.widgetConfiguration', { defaultValue: 'Dashboard Widget Configuration' })}
            description="Choose which stats to display on the dashboard."
            icon={Layout}
            status={`${selectedWidgets.length} Selected`}
            defaultOpen={true}
            collapsible={true}
        >
            <p className="text-xs text-muted-foreground mb-3 font-medium">
                {t('preferences.selectWidgets', { defaultValue: 'Select widgets to display (Max 5)' })} <span className="text-red-600">*</span>
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {availableWidgets.map((widget) => {
                    const isSelected = selectedWidgets.includes(widget.code);
                    const isDisabled = !isSelected && selectedWidgets.length >= 5;

                    return (
                        <div
                            key={widget.code}
                            onClick={() => !isDisabled && handleWidgetToggle(widget.code)}
                            className={`
                            flex items-center space-x-3 p-3 rounded-lg border bg-card cursor-pointer transition-colors
                            ${isSelected
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:bg-muted/50'
                                }
                            ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                        `}
                        >
                            <Checkbox
                                id={widget.code}
                                checked={isSelected}
                                onCheckedChange={() => { }} // Handled by parent div for better UX
                                disabled={isDisabled}
                                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                            <Label
                                htmlFor={widget.code}
                                onClick={(e) => e.preventDefault()} // Prevent double trigger from label -> checkbox
                                className={`cursor-pointer font-medium text-sm ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'} flex-1`}
                            >
                                {t(widget.displayName)}
                            </Label>
                        </div>
                    );
                })}
            </div>

            {/* Preview Section */}
            <div className={`mt-6 bg-secondary p-4 rounded-lg`}>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Preview</h4>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        Drag cards to reorder
                    </span>
                </div>

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={selectedWidgets}
                        strategy={rectSortingStrategy}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {selectedWidgets.map(widgetCode => {
                                const widget = availableWidgets.find(w => w.code === widgetCode);
                                if (!widget) return null;
                                return <SortableWidget key={widget.code} widget={widget} t={t} />;
                            })}
                        </div>
                    </SortableContext>
                </DndContext>
            </div>
        </PreferenceCard>
    );
};

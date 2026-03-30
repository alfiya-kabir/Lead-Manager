import React from 'react';
import { useTranslation } from 'react-i18next';
import { Layout } from 'lucide-react';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { SimpleSelect } from '@/components/ui/Select';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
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
    horizontalListSortingStrategy,
    sortableKeyboardCoordinates
} from '@dnd-kit/sortable';
import { PreferenceCard } from './PreferenceCard';
import { SortableTableHeader } from './SortableTableHeader';
import type { ActiveTemplate } from '@/types/template-types';

interface TableConfigurationProps {
    selectedColumns: string[];
    setSelectedColumns: (value: React.SetStateAction<string[]>) => void;
    pageSize: string;
    setPageSize: (value: string) => void;
    availableColumns: { id: string; label: string }[];
    loadingHeaders: boolean;
    templates: ActiveTemplate[];
    selectedTemplate: string;
    onTemplateChange: (value: string) => void;
    loadingTemplates: boolean;
}

export const TableConfiguration: React.FC<TableConfigurationProps> = ({
    selectedColumns,
    setSelectedColumns,
    pageSize,
    setPageSize,
    availableColumns,
    loadingHeaders,
    templates,
    selectedTemplate,
    onTemplateChange,
    loadingTemplates,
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

    const handleColumnDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setSelectedColumns((items) => {
                const oldIndex = items.indexOf(active.id.toString());
                const newIndex = items.indexOf(over.id.toString());
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };



    return (
        <PreferenceCard
            title={t('preferences.tableConfiguration', { defaultValue: 'Lead Table Configuration' })}
            description="Customize the columns and layout of the lead management table."
            icon={Layout}
            status={selectedTemplate ? `${selectedColumns.length} Columns` : 'Template not selected'}
            defaultOpen={true}
            collapsible={true}
        >
            <div className="space-y-6">
                <div>
                    <Label className="mb-2 block" required>{t('preferences.activeTemplate', { defaultValue: 'Active Lead Template' })}</Label>
                    <SearchableSelect
                        placeholder={loadingTemplates ? "Loading templates..." : t('preferences.selectTemplate', { defaultValue: 'Select a template' })}
                        options={templates.map(t => ({ value: String(t.id), label: t.name }))}
                        value={selectedTemplate}
                        onChange={onTemplateChange}
                        disabled={loadingTemplates}
                    />
                </div>
                {selectedTemplate && (
                    <>
                        {/* Column Selection */}
                        <div>
                            <h4 className="text-sm font-medium mb-1">
                                Lead Table Columns (Max 6) <span className="text-red-600">*</span>
                            </h4>
                            {loadingHeaders ? (
                                <div className="flex items-center justify-center p-8 border rounded-lg bg-muted/10">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                        <p className="text-xs text-muted-foreground">Loading columns...</p>
                                    </div>
                                </div>
                            ) : availableColumns.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {availableColumns.map((col) => {
                                        const isSelected = selectedColumns.includes(col.id);
                                        const isDisabled = !isSelected && selectedColumns.length >= 6;

                                        return (
                                            <div
                                                key={col.id}
                                                onClick={() => {
                                                    if (isDisabled) return;
                                                    if (isSelected) {
                                                        setSelectedColumns(prev => prev.filter(c => c !== col.id));
                                                    } else {
                                                        setSelectedColumns(prev => [...prev, col.id]);
                                                    }
                                                }}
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
                                                    id={`col-${col.id}`}
                                                    checked={isSelected}
                                                    onCheckedChange={() => { }} // Handled by parent div for better UX
                                                    disabled={isDisabled}
                                                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                />
                                                <Label
                                                    htmlFor={`col-${col.id}`}
                                                    onClick={(e) => e.preventDefault()} // Prevent double trigger from label -> checkbox
                                                    className={`cursor-pointer font-medium text-sm ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'} flex-1`}
                                                >
                                                    {col.label}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-8 border border-dashed rounded-lg text-center bg-muted/5">
                                    <p className="text-sm text-muted-foreground">
                                        No columns available for this template.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Table Preview with Dnd */}
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleColumnDragEnd}
                        >
                            <div className="mt-8 bg-secondary p-4 rounded-lg">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Table Preview</h4>
                                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                                        Drag headers to reorder
                                    </span>
                                </div>

                                <div className="border rounded-md overflow-hidden bg-card shadow-sm">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                                                <SortableContext
                                                    items={selectedColumns}
                                                    strategy={horizontalListSortingStrategy}
                                                >
                                                    <tr>
                                                        {selectedColumns.map(colId => {
                                                            const col = availableColumns.find(c => c.id === colId);
                                                            if (!col) return null;
                                                            return <SortableTableHeader key={col.id} column={col} />;
                                                        })}
                                                    </tr>
                                                </SortableContext>
                                            </thead>
                                            <tbody className="bg-card">
                                                <tr className="border-b last:border-0 hover:bg-muted/5">
                                                    {selectedColumns.map(colId => (
                                                        <td key={colId} className="p-4 text-muted-foreground">
                                                            --
                                                        </td>
                                                    ))}
                                                </tr>
                                                <tr className="border-b last:border-0 hover:bg-muted/5">
                                                    {selectedColumns.map(colId => (
                                                        <td key={colId} className="p-4 text-muted-foreground">
                                                            --
                                                        </td>
                                                    ))}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </DndContext>

                        {/* Page Size Selection */}
                        <div className={`max-w-xs`}>
                            <SimpleSelect
                                label="Rows per page"
                                placeholder="Select rows count"
                                value={pageSize}
                                onValueChange={setPageSize}
                                options={[
                                    { value: '10', label: '10 rows' },
                                    { value: '15', label: '15 rows' },
                                    { value: '20', label: '20 rows' },
                                    { value: '30', label: '30 rows' },
                                    { value: '50', label: '50 rows' }
                                ]}
                            />
                        </div>
                    </>
                )}
            </div>
        </PreferenceCard>
    );
};

import React from 'react';
import { useFieldArray, Controller } from 'react-hook-form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2 } from 'lucide-react';
import type { Control } from 'react-hook-form';

interface WorkflowTransitionsSectionProps {
    control: Control<any>;
    fromStatusOptions: string[];
    toStatusOptions: string[];
    isViewMode: boolean;
}

export const WorkflowTransitionsSection: React.FC<WorkflowTransitionsSectionProps> = ({
    control,
    fromStatusOptions,
    toStatusOptions,
    isViewMode,
}) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'workflow.transitions',
    });

    return (
        <div className="space-y-4">
            <div className="space-y-3">
                {fields.length > 0 && (
                    <div className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 px-4">
                        <label className="text-sm font-medium text-muted-foreground">
                            From Status
                        </label>
                        <label className="text-sm font-medium text-muted-foreground">
                            To Status
                        </label>
                        <label className="w-24 text-center text-sm font-medium text-muted-foreground">
                            Level
                        </label>
                        {!isViewMode && (
                            <label className="w-10 text-center text-sm font-medium text-muted-foreground">
                                Remove
                            </label>
                        )}
                    </div>
                )}
                <div className="max-h-96 overflow-y-auto">
                    {fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 rounded-lg border bg-gray-50/50 p-3 dark:bg-gray-800/20"
                        >
                            {isViewMode ? (
                                <>
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.from`}
                                        render={({ field }) => (
                                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                                {field.value}
                                            </p>
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.to`}
                                        render={({ field }) => (
                                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                                {field.value}
                                            </p>
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.name`}
                                        render={({ field }) => (
                                            <p className="w-24 text-center text-sm text-gray-600 dark:text-gray-400">
                                                {field.value}
                                            </p>
                                        )}
                                    />
                                    <div />
                                </>
                            ) : (
                                <>
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.from`}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {fromStatusOptions.map((option) => (
                                                        <SelectItem key={option} value={option}>
                                                            {option}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.to`}
                                        render={({ field }) => (
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {toStatusOptions.map((option) => (
                                                        <SelectItem key={option} value={option}>
                                                            {option}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name={`workflow.transitions.${index}.name`}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                type="number"
                                                placeholder="e.g., 1"
                                                className="w-24 text-center"
                                            />
                                        )}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => remove(index)}
                                        className="mx-auto"
                                        type="button"
                                    >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            {!isViewMode && (
                <div className="flex justify-end">
                    <Button
                        onClick={() => append({ from: '', to: '', name: '' })}
                        variant="outline"
                        className="group"
                        type="button"
                    >
                        <div className="flex items-center gap-1">
                            <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                            <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                                Add Workflow Transition
                            </span>
                        </div>
                    </Button>
                </div>
            )}
        </div>
    );
};

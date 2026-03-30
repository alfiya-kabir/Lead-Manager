import React from 'react';
import { Controller } from 'react-hook-form';
import type { Control } from 'react-hook-form';
import type { TemplateResponse } from '@/types';
import { Switch } from '@/components/ui/switch';

interface SubmitOptionsSectionProps {
    control: Control<any>;
    isViewMode: boolean;
    isEditMode: boolean;
    editTemplate?: TemplateResponse;
}

export const SubmitOptionsSection: React.FC<SubmitOptionsSectionProps> = ({
    control,
    isViewMode,
    isEditMode,
    editTemplate,
}) => {
    return (
        <Controller
            control={control}
            name="submitOption"
            render={({ field }) => (
                <div className="flex flex-row items-center justify-between rounded-lg border border-gray-200 p-4 shadow-sm dark:border-gray-800 dark:bg-transparent">
                    <div className="space-y-0.5">
                        <label className="text-base font-medium text-gray-900 dark:text-gray-100">
                            Save as Draft
                        </label>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            Enable to save as a draft. Disable to deploy.
                        </div>
                    </div>
                    <Switch
                        checked={field.value === 'DRAFT'}
                        onCheckedChange={(checked) => field.onChange(checked ? 'DRAFT' : 'DEPLOY')}
                        disabled={
                            isViewMode ||
                            (isEditMode && editTemplate?.status?.toUpperCase() === 'DEPLOYED')
                        }
                    />
                </div>
            )}
        />
    );
};

import React from 'react';
import { Controller } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import type { Control, FieldErrors } from 'react-hook-form';

interface BasicInfoSectionProps {
    control: Control<any>;
    errors: FieldErrors<any>;
    isViewMode: boolean;
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
    control,
    errors,
    isViewMode
}) => {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Template Name *
                    </label>
                    <Controller
                        name="name"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="Enter template name"
                                className={cn(errors.name && 'border-destructive')}
                                maxLength={100}
                                disabled={isViewMode}
                            />
                        )}
                    />
                    {errors.name && (
                        <p className="mt-1 text-sm text-destructive">
                            {errors.name.message as string}
                        </p>
                    )}
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Industry *
                    </label>
                    <Controller
                        name="industry"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="Enter industry"
                                className={cn(errors.industry && 'border-destructive')}
                                disabled={isViewMode}
                            />
                        )}
                    />
                    {errors.industry && (
                        <p className="mt-1 text-sm text-destructive">
                            {errors.industry.message as string}
                        </p>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Category *
                    </label>
                    <Controller
                        name="category"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="Enter a category (e.g., Onboarding, Lead Management, Compliance)"
                                className={cn(errors.category && 'border-destructive')}
                                disabled={isViewMode}
                            />
                        )}
                    />
                    {errors.category && (
                        <p className="mt-1 text-sm text-destructive">
                            {errors.category.message as string}
                        </p>
                    )}
                </div>
            </div>
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Description
                </label>
                <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                        <textarea
                            {...field}
                            placeholder="Enter template description (optional)"
                            className={cn(
                                'min-h-[80px] w-full resize-none rounded-md border border-input bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm ring-offset-background placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
                                errors.description && 'border-destructive'
                            )}
                            disabled={isViewMode}
                        />
                    )}
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-destructive">
                        {errors.description.message as string}
                    </p>
                )}
            </div>
        </div>
    );
};

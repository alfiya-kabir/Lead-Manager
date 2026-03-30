import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export const PreferencesSkeleton: React.FC = () => {
    return (
        <div className="space-y-6">
            {/* Widget Configuration Skeleton */}
            <div className="border rounded-lg p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-lg" />
                    ))}
                </div>
                <div className="mt-6 bg-secondary/50 p-4 rounded-lg space-y-4">
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {[...Array(3)].map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-lg" />
                        ))}
                    </div>
                </div>
            </div>

            {/* Table Configuration Skeleton */}
            <div className="border rounded-lg p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-4 w-48" />
                    <div className="flex flex-wrap gap-2">
                        {[...Array(8)].map((_, i) => (
                            <Skeleton key={i} className="h-8 w-24 rounded-full" />
                        ))}
                    </div>
                </div>
            </div>

            {/* Source Type Configuration Skeleton */}
            <div className="border rounded-lg p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex flex-wrap gap-3">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-10 w-32 rounded-lg" />
                    ))}
                </div>
            </div>

            {/* Actions Skeleton */}
            <div className="flex justify-end pt-4 border-t mt-6">
                <Skeleton className="h-10 w-32" />
            </div>
        </div>
    );
};

import React from 'react';
import { Card, UserCardSkeleton } from '../ui';

const MenuContentLoader: React.FC = () => {
    return (
        <div className="space-y-6">

            {/* Stats Section Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array(4).fill(0).map((_, idx) => (
                    <Card key={idx} className="p-4"> {/* Changed from p-3 to p-4 to match */}
                        <div className="flex items-center gap-4">
                            {/* Icon skeleton - matches stats card icon size */}
                            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-muted animate-pulse"></div>
                            {/* Content skeleton - matches stats card content structure */}
                            <div className="flex-1 min-w-0 space-y-2">
                                <div className="h-4 bg-muted animate-pulse rounded w-20"></div> {/* Increased height */}
                                <div className="h-7 bg-muted animate-pulse rounded w-12"></div> {/* Increased height to match text-2xl */}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Controls Skeleton */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="w-4 h-4 bg-muted animate-pulse rounded"></div>
                    <div className="w-full sm:w-64 h-10 bg-muted animate-pulse rounded"></div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-[160px] h-10 bg-muted animate-pulse rounded"></div>
                    <div className="w-[140px] h-10 bg-muted animate-pulse rounded"></div>
                </div>
            </div>

            {/* User Cards Skeleton */}
            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {Array(9).fill(0).map((_, index) => (
                    <UserCardSkeleton key={index} />
                ))}
            </div>

            {/* Pagination Skeleton */}
            <div className="flex items-center justify-end gap-1 mt-8">
                <div className="w-8 h-8 bg-muted animate-pulse rounded"></div>
                {Array(5).fill(0).map((_, i) => (
                    <div key={i} className="w-8 h-8 bg-muted animate-pulse rounded-full"></div>
                ))}
                <div className="w-8 h-8 bg-muted animate-pulse rounded"></div>
            </div>

            {/* Pagination Info Skeleton */}
            <div className="flex text-sm mt-2">
                <div className="h-4 w-32 bg-muted animate-pulse rounded"></div>
            </div>
        </div>
    )
};

export default MenuContentLoader;

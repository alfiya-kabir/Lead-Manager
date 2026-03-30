import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton'; // Assuming a generic Skeleton component exists or can be created

export const ContactViewSkeleton: React.FC = () => {
  return (
    <div className="w-full">
      {/* Back Button Placeholder */}
      <div className="flex justify-end mb-6">
        <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse"></div>
      </div>

      <Card className="shadow-lg">
        {/* Profile Header Skeleton */}
        <CardContent className="p-6 md:p-8 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between">
            <div className="flex items-center gap-4 md:gap-6 flex-1 mb-4 md:mb-0">
              {/* Avatar Skeleton */}
              <div className="w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse"></div>

              {/* Name and Info Skeleton */}
              <div className="flex-1 text-center md:text-left space-y-2">
                <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        </CardContent>

        {/* Contact Information Summary Skeleton */}
        <div className="border-t border-gray-100 dark:border-gray-700 p-6 md:p-8">
            <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-start">
                  <div className="w-5 h-5 mr-3 mt-0.5 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  <div>
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-1 animate-pulse"></div>
                    <div className="h-5 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
        </div>

        {/* Dynamic Fields and Side Cards Skeleton */}
        <CardContent className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-y-8 gap-x-12">
          {/* Dynamic Fields Section Skeleton */}
          <div className="lg:col-span-2 space-y-4">
            <div className="h-6 w-36 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg animate-pulse">
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-1 animate-pulse"></div>
                  <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Side Cards Column Skeleton */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tags Card Skeleton */}
            <Card className="shadow-sm dark:bg-gray-800">
              <CardContent className="p-4 space-y-2">
                <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Notes Card Skeleton */}
            <Card className="shadow-sm dark:bg-gray-800">
              <CardContent className="p-4 space-y-2">
                <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 min-h-[100px] space-y-2">
                  <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-4 w-4/6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

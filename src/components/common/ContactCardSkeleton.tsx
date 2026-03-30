import React from 'react';
import { Card } from '@/components/ui/Card';
import { CardContent } from '@/components/ui/Card';

interface ContactCardSkeletonProps {
  count?: number;
  className?: string;
}

export const ContactCardSkeleton: React.FC<ContactCardSkeletonProps> = ({ 
  count = 5,
  className = ''
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {[...Array(count)].map((_, index) => (
        <Card key={index} className="transition-shadow hover:shadow-md">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="h-12 w-12 rounded-full bg-muted" />
                <div className="flex-1">
                  <div className="mb-2 flex items-center space-x-2">
                    <div className="h-5 w-32 rounded bg-muted" />
                    <div className="h-6 w-16 rounded bg-muted" />
                  </div>
                  <div className="mb-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <div className="h-3 w-3 rounded bg-muted" />
                      <div className="h-3 w-32 rounded bg-muted" />
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="h-3 w-3 rounded bg-muted" />
                      <div className="h-3 w-28 rounded bg-muted" />
                    </div>
                  </div>
                  <div className="mb-3 flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <div className="h-3 w-3 rounded bg-muted" />
                      <div className="h-3 w-20 rounded bg-muted" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <div className="h-6 w-16 rounded bg-muted" />
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded bg-muted" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
import React from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export const TableSkeleton: React.FC = () => {
  const skeletonConfig = [
    { width: 'col-span-2', skeleton: 'w-3/4' },
    { width: 'col-span-2', skeleton: 'w-full' },
    { width: 'col-span-2', skeleton: 'w-2/3' },
    { width: 'col-span-2', skeleton: 'w-1/2' },
    { width: 'col-span-2', skeleton: 'w-full', isInput: true },
    { width: 'col-span-1', skeleton: 'w-full', isInput: true },
    { width: 'col-span-1', skeleton: 'w-8', isButton: true }, 
  ];

  return Array.from({ length: 5 }).map((_, rowIndex) => (
    <Card key={rowIndex} className="p-0 mb-3">
      <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center">
        {skeletonConfig.map((config, colIndex) => (
          <div key={colIndex} className={config.width}>
            <Skeleton 
              className={`
                h-${config.isInput || config.isButton ? '8' : '4'} 
                ${config.skeleton}
                ${config.isButton ? 'rounded' : ''}
              `}
            />
          </div>
        ))}
      </div>
    </Card>
  ));
};
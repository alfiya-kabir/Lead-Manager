import React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ClockSpinProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export const ClockSpin: React.FC<ClockSpinProps> = ({ className, ...props }) => {
  return (
    <div className={cn('relative h-12 w-12', className)}>
      <Clock
        className="h-full w-full animate-clock-spin text-primary"
        {...props}
      />
    </div>
  );
};

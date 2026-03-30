// src/components/ProgressChart.tsx
import React, { useState } from 'react';
import { ArrowDownRight, TrendingDown, Users, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, Card, Badge } from '../ui';
import ClippedText from '@/components/common/ClippedText';

export interface FunnelStageData {
  stage: string;
  count: number;
  value: number;
  percentage: number;
  color: string;
  dropoffRate?: number;
  dropPercentage?: number;  // Backend field name
  avgTimeInStage?: number;
  conversionPercentage?: number; // Backend field name
}

interface ProgressChartProps {
  data: FunnelStageData[];
  title?: string;
  className?: string;
  onStageClick?: (stage: FunnelStageData) => void;
  showMetrics?: boolean;
  interactive?: boolean;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({
  data,
  title = '',
  className,
  onStageClick,
  showMetrics = true,
  interactive = true,
}) => {
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  const handleStageClick = (stage: FunnelStageData) => {
    if (!interactive) return;
    setSelectedStage(stage.stage === selectedStage ? null : stage.stage);
    onStageClick?.(stage);
  };

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  const getStageWidth = (percentage: number) => {
    const calculatedWidth = Math.sqrt(percentage / 100) * 100;
    return Math.max(calculatedWidth, 26); // Ensure a minimum width of 30%
  };

  return (
    <Card className={cn('p-6 overflow-visible', className)}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {showMetrics && (
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{data.reduce((sum, s) => sum + s.count, 0)} total</span>
              </div>
              {/* <div className="flex items-center space-x-1">
                <DollarSign className="w-4 h-4" />
                <span>
                  {formatCurrency(data.reduce((sum, s) => sum + s.value, 0))}
                </span>
              </div> */}
            </div>
          )}
        </div>

        {/* Funnel Visualization */}
        <div className="space-y-2 relative">
          {data.map((stage, index) => {
            const isHovered = hoveredStage === stage.stage;
            const isSelected = selectedStage === stage.stage;
            const isLast = index === data.length - 1;
            const nextStage = data[index + 1];

            return (
              <div key={stage.stage} className="relative" style={{ zIndex: isHovered || isSelected ? 100 : 1 }}>
                {/* Stage Bar */}
                <div
                  className={cn(
                    'relative transition-all duration-300',
                    interactive && 'cursor-pointer hover:scale-[1.01]',
                    isSelected && 'scale-[1.01] ring-2 ring-primary/50'
                  )}
                  onClick={() => handleStageClick(stage)}
                  onMouseEnter={() => setHoveredStage(stage.stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                >
                  <div className="relative rounded-lg border border-border/50 bg-card shadow-sm">
                    <div className="h-16 bg-muted/20 relative rounded-lg overflow-visible">
                      <div
                        className={cn(
                          'h-full transition-all duration-500 flex items-center relative shadow-inner rounded-lg',
                          stage.color
                        )}
                        style={{ width: `${getStageWidth(stage.percentage)}%` }}
                      >
                        <div className="flex items-center justify-between w-full px-3">
                          <div className="flex-1 min-w-0 mr-4 flex flex-col justify-center">
                            <div className="font-semibold text-white text-sm truncate" title={stage.stage}>
                              {stage.stage}
                            </div>
                            <div className="text-white/90 text-xs font-medium whitespace-nowrap">
                              {stage.count.toLocaleString()} leads
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            {typeof stage.percentage === 'number' && (
                              <div className="text-white font-bold text-lg">
                                {stage.percentage.toFixed(1)}%
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tooltip */}
                  {(isHovered || isSelected) && (
                    <div
                      className={cn(
                        'absolute left-1/2 transform -translate-x-1/2 pointer-events-none z-50',
                        index < 2 ? 'top-full mt-2' : 'bottom-full mb-2'
                      )}
                    >
                      <div className="relative">
                        <div className="bg-black/95 backdrop-blur-md text-white p-3 rounded-lg shadow-2xl border border-white/10 min-w-[250px] max-w-[320px]">
                          <div className="text-center">
                            <div className="text-lg font-bold mb-1 text-white">{stage.count.toLocaleString()}</div>
                            <div className="text-xs text-white/90 mb-2">{stage.stage.toLowerCase()}</div>
                            {/* <div className="text-xl font-semibold mb-4 text-white">{formatCurrency(stage.value)}</div> */}
                            {/* {stage.dropoffRate && stage.dropoffRate > 0 && (
                              <div className="flex items-center justify-center space-x-1 text-xs bg-red-500/30 px-3 py-1 rounded-full border border-red-500/50">
                                <TrendingDown className="w-3 h-3" />
                                <span>{stage.dropoffRate.toFixed(1)}% drop-off</span>
                              </div>
                            )} */}
                          </div>
                        </div>
                        {/* Tooltip Arrow */}
                        <div
                          className={cn(
                            'absolute left-1/2 transform -translate-x-1/2',
                            index < 2
                              ? 'top-0 -translate-y-full border-l-[12px] border-r-[12px] border-t-[12px] border-l-transparent border-r-transparent border-t-white/10'
                              : 'bottom-0 translate-y-full border-l-[12px] border-r-[12px] border-b-[12px] border-l-transparent border-r-transparent border-b-white/10'
                          )}
                        />
                        <div
                          className={cn(
                            'absolute left-1/2 transform -translate-x-1/2',
                            index < 2
                              ? 'top-0 -translate-y-[7px] border-l-[11px] border-r-[11px] border-t-[11px] border-l-transparent border-r-transparent border-t-black/95'
                              : 'bottom-0 translate-y-[7px] border-l-[11px] border-r-[11px] border-b-[11px] border-l-transparent border-r-transparent border-b-black/95'
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Drop-off Arrow */}
                <div className="flex items-center justify-center py-1 px-3">
                  {/* <div className="flex items-center space-x-2 px-3 py-1 bg-muted/50 rounded-lg border border-border/30"> */}
                  {/* <ArrowDownRight className="w-4 h-4 text-muted-foreground" /> */}
                  {/* <div className="text-xs">
                      <span className="ml-2 text-muted-foreground">
                        {typeof stage.dropoffRate === 'number'
                          ? `${stage.dropoffRate.toFixed(1)}% drop`
                          : '0% drop'}
                      </span>
                    </div> */}
                  {/* </div> */}
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
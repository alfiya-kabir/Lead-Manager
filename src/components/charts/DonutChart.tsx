import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, MoreHorizontal } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import ClippedText from '@/components/common/ClippedText';

export interface DonutSegmentData {
  id: string;
  label: string;
  value: number;
  percentage: number;
  color: string;
  trend?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  metadata?: {
    description?: string;
    subValue?: string;
  };
}

interface DonutChartProps {
  data: DonutSegmentData[];
  title?: string;
  centerLabel?: string;
  centerValue?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLegend?: boolean;
  showPercentages?: boolean;
  interactive?: boolean;
  onSegmentClick?: (segment: DonutSegmentData) => void;
  showTrends?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  title,
  centerLabel,
  centerValue,
  className,
  size = 'md',
  showLegend = true,
  showPercentages = true,
  interactive = true,
  onSegmentClick,
  showTrends = false
}) => {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  const dimensions = {
    sm: { size: 120, stroke: 20, center: 60 },
    md: { size: 160, stroke: 24, center: 80 },
    lg: { size: 200, stroke: 28, center: 100 }
  };

  const { size: chartSize, stroke, center } = dimensions[size];
  const radius = (chartSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate segment paths
  const segments = useMemo(() => {
    let cumulativePercentage = 0;
    
    return data.map((segment) => {
      const percentageValue = segment.percentage !== undefined ? segment.percentage : 0;
      const startAngle = cumulativePercentage * 3.6; // Convert percentage to degrees
      const endAngle = (cumulativePercentage + percentageValue) * 3.6;
      
      // Convert to radians for calculations
      const startRad = (startAngle - 90) * (Math.PI / 180);
      const endRad = (endAngle - 90) * (Math.PI / 180);
      
      // Calculate path coordinates
      const x1 = center + radius * Math.cos(startRad);
      const y1 = center + radius * Math.sin(startRad);
      const x2 = center + radius * Math.cos(endRad);
      const y2 = center + radius * Math.sin(endRad);
      
      const largeArcFlag = percentageValue > 50 ? 1 : 0;
      
      const pathData = [
        `M ${center} ${center}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        'Z'
      ].join(' ');

      cumulativePercentage += percentageValue;
      
      return {
        ...segment,
        pathData,
        startAngle,
        endAngle,
        x1, y1, x2, y2
      };
    });
  }, [data, center, radius]);

  const totalValue = data.reduce((sum, segment) => sum + (segment.value || 0), 0);

  const handleSegmentClick = (segment: DonutSegmentData) => {
    if (!interactive) return;
    
    setSelectedSegment(segment.id === selectedSegment ? null : segment.id);
    onSegmentClick?.(segment);
  };

  const getTrendIcon = (trend?: DonutSegmentData['trend']) => {
    if (!trend) return null;
    
    switch (trend.type) {
      case 'increase':
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'decrease':
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  const getTrendColor = (trend?: DonutSegmentData['trend']) => {
    if (!trend) return 'text-muted-foreground';
    
    switch (trend.type) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className={cn("p-6", className)}>
      <div className="space-y-6">
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              <ClippedText text={title} maxWidth="200px" className="text-lg font-semibold text-foreground" />
            </h3>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="flex flex-col items-center space-y-6">
          {/* Donut Chart */}
          <div className="relative flex-shrink-0">
            <svg
              width={chartSize}
              height={chartSize}
              viewBox={`0 0 ${chartSize} ${chartSize}`}
              className="transform -rotate-90 drop-shadow-sm"
            >
              {/* Background Circle */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth={stroke}
                opacity={0.15}
              />

              {/* Segments */}
              {segments.map((segment) => {
                const isHovered = hoveredSegment === segment.id;
                const isSelected = selectedSegment === segment.id;
                
                return (
                  <path
                    key={segment.id}
                    d={segment.pathData}
                    fill={segment.color}
                    className={cn(
                      "transition-all duration-300",
                      interactive && "cursor-pointer",
                      (isHovered || isSelected) && "opacity-90"
                    )}
                    style={{
                      transformOrigin: `${center}px ${center}px`,
                      filter: isHovered || isSelected ? 'brightness(1.1) drop-shadow(0 2px 4px rgba(0,0,0,0.1))' : 'none'
                    }}
                    onMouseEnter={() => interactive && setHoveredSegment(segment.id)}
                    onMouseLeave={() => interactive && setHoveredSegment(null)}
                    onClick={() => handleSegmentClick(segment)}
                  />
                );
              })}
            </svg>

            {/* Center Content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                {centerValue ? (
                  <>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {centerValue}
                    </div>
                    {centerLabel && (
                      <div className="text-sm text-gray-600 dark:text-white font-medium">
                        {centerLabel}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {totalValue.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-white font-medium">
                      {centerLabel || "Total"}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Hover Tooltip */}
            {hoveredSegment && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-black/90 text-white px-4 py-3 rounded-lg text-sm shadow-lg backdrop-blur-sm">
                  {(() => {
                    const segment = segments.find(s => s.id === hoveredSegment);
                    return segment ? (
                      <div className="text-center">
                        <div className="font-semibold mb-1">{segment.label}</div>
                        <div className="text-white/90">{(segment.value !== undefined ? segment.value.toLocaleString() : '0')} ({segment.percentage !== undefined ? segment.percentage.toFixed(1) : '0.0'}%)</div>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          {showLegend && (
            <div className="w-full max-w-sm">
              <div 
                className={cn(
                  "space-y-2",
                  data?.length > 9 && "max-h-[42rem] overflow-y-auto pr-2"
                )}
              >
                {data.map((segment) => {
                  const isHovered = hoveredSegment === segment.id;
                  const isSelected = selectedSegment === segment.id;
                  
                  return (
                    <div
                      key={segment.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg transition-all duration-200 border border-transparent",
                        interactive && "cursor-pointer hover:bg-accent/50 hover:border-border/50",
                        (isHovered || isSelected) && "bg-accent/70 border-border/50",
                        isSelected && "ring-2 ring-primary/50"
                      )}
                      onMouseEnter={() => interactive && setHoveredSegment(segment.id)}
                      onMouseLeave={() => interactive && setHoveredSegment(null)}
                      onClick={() => handleSegmentClick(segment)}
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
                          style={{ backgroundColor: segment.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-foreground truncate text-sm">
                              {segment.label}
                            </span>
                            {segment.metadata?.description && (
                              <Badge variant="secondary" className="text-xs font-medium">
                                {segment.metadata.description}
                              </Badge>
                            )}
                          </div>
                          {segment.metadata?.subValue && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {segment.metadata.subValue}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right flex-shrink-0">
                        <div className="font-bold text-foreground text-sm">
                          {showPercentages ? `${segment.percentage !== undefined ? segment.percentage.toFixed(1) : '0.0'}%` : (segment.value !== undefined ? segment.value.toLocaleString() : '0')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {showPercentages ? (segment.value !== undefined ? segment.value.toLocaleString() : '0') : `${segment.percentage !== undefined ? segment.percentage.toFixed(1) : '0.0'}%`}
                        </div>
                        {showTrends && segment.trend && (
                          <div className={cn("flex items-center justify-end space-x-1 text-xs mt-1", getTrendColor(segment.trend))}>
                            {getTrendIcon(segment.trend)}
                            <span className="font-medium">{segment.trend.value !== undefined && segment.trend.value > 0 ? '+' : ''}{segment.trend.value !== undefined ? segment.trend.value : 0}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Controls */}
              {/* {interactive && (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex justify-between items-center">
                    <Badge variant="outline" className="text-xs">
                      Click segments for details
                    </Badge>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        Export
                      </Button>
                    </div>
                  </div>
                </div>
              )} */}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

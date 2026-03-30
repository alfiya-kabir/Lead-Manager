import React, { useEffect, useState } from 'react';
import { usePerformance } from '@/hooks/usePerformance';

interface PerformanceMonitorProps {
  enabled?: boolean;
  showInProduction?: boolean;
}

export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  enabled = process.env.NODE_ENV === 'development',
  showInProduction = false
}) => {
  const { metrics, measureMemoryUsage } = usePerformance();
  const [isVisible, setIsVisible] = useState(false);

  const shouldShow = enabled || showInProduction;

  useEffect(() => {
    if (!shouldShow) return;

    const handleKeydown = (e: KeyboardEvent) => {
      // Toggle with Ctrl+Shift+P
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setIsVisible(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [shouldShow]);

  useEffect(() => {
    if (!shouldShow || !isVisible) return;

    const interval = setInterval(measureMemoryUsage, 1000);
    return () => clearInterval(interval);
  }, [shouldShow, isVisible, measureMemoryUsage]);

  if (!shouldShow || !isVisible) return null;

  const getColorForMetric = (value: number, thresholds: [number, number]) => {
    if (value <= thresholds[0]) return 'text-green-600';
    if (value <= thresholds[1]) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-black/90 text-white p-4 rounded-lg backdrop-blur-sm text-xs font-mono">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">Performance Monitor</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-white"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between">
          <span>Render Time:</span>
          <span className={getColorForMetric(metrics.renderTime, [16, 100])}>
            {metrics.renderTime.toFixed(2)}ms
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>Memory Usage:</span>
          <span className={getColorForMetric(metrics.memoryUsage, [50, 100])}>
            {metrics.memoryUsage.toFixed(2)}MB
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>Load Time:</span>
          <span className={getColorForMetric(metrics.loadTime, [1000, 3000])}>
            {metrics.loadTime}ms
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>Interaction:</span>
          <span className={getColorForMetric(metrics.interactionTime, [100, 300])}>
            {metrics.interactionTime.toFixed(2)}ms
          </span>
        </div>
      </div>
      
      <div className="mt-2 pt-2 border-t border-gray-600 text-gray-400">
        Press Ctrl+Shift+P to toggle
      </div>
    </div>
  );
};

// HOC for performance measurement
export const withPerformanceMonitoring = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string
) => {
  const MemoizedComponent = React.memo(WrappedComponent);
  
  return React.forwardRef<any, P>((props, ref) => {
    const { measureRenderTime } = usePerformance();
    
    useEffect(() => {
      const endMeasure = measureRenderTime();
      return () => {
        endMeasure();
      };
    });

    return <MemoizedComponent {...props} ref={ref} />;
  });
};

// Custom hook for component performance tracking
export const useComponentPerformance = (componentName: string) => {
  const { measureRenderTime, measureInteractionTime } = usePerformance();
  const [renderCount, setRenderCount] = useState(0);

  useEffect(() => {
    setRenderCount(prev => prev + 1);
    const endMeasure = measureRenderTime();
    
    return () => {
      const renderTime = endMeasure();
      if (renderTime > 16) { // Log slow renders (>16ms for 60fps)
      }
    };
  });

  const trackInteraction = (interactionName: string) => {
    return measureInteractionTime(`${componentName}:${interactionName}`);
  };

  return { renderCount, trackInteraction };
};
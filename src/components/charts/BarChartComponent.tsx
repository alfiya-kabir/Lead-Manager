import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useLanguageStore } from '@/store';

interface BarChartData {
  name: string;
  value: number;
  fill?: string;
  [key: string]: any;
}

interface BarChartComponentProps {
  data: BarChartData[];
  xAxisKey?: string;
  yAxisKey?: string;
  title?: string;
  color?: string;
  height?: number;
  width?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  dataKey?: string;
  labelFormatter?: (value: any) => string;
  valueFormatter?: (value: any) => string;
  className?: string;
}

export const BarChartComponent: React.FC<BarChartComponentProps> = ({
  data,
  xAxisKey = 'name',
  yAxisKey = 'value',
  title,
  color = '#3b82f6',
  height = 400,
  width,
  showGrid = true,
  showLegend = false,
  dataKey = 'value',
  labelFormatter,
  valueFormatter = (value) => value.toString(),
  className = ''
}) => {
  const { language } = useLanguageStore();
  const isRTL = language === 'ar'; // Check if current language is Arabic
  
  // Define color palette for different bars if needed
  const getColor = (index: number, total: number) => {
    const colors = [
      '#3b82f6', // blue
      '#10b981', // emerald
      '#f59e0b', // amber
      '#ef4444', // red
      '#8b5cf6', // violet
      '#ec4899', // pink
      '#06b6d4', // cyan
      '#84cc16', // lime
    ];

    return colors[index % colors.length];
  };

  const textAnchor: 'start' | 'end' = isRTL ? 'start' : 'end';
  // Dynamic X-axis properties based on language
  const xAxisProps = {
    dataKey: xAxisKey,
    angle: isRTL ? -30 : -45,          // Less rotation for Arabic to accommodate RTL text
    textAnchor: textAnchor, // Adjust text anchor for Arabic RTL
    height: isRTL ? 100 : 80,          // More height for Arabic labels
    tick: { 
      fontSize: 12, 
      fill: '#6b7280',
      // Special styling for Arabic text if needed
      ...(isRTL && { fontFamily: 'Noto Sans Arabic, Arial, sans-serif' }) 
    },
    interval: isRTL ? 0 : undefined, // Use 0 for Arabic to show all labels, undefined for default behavior in English
    dx: isRTL ? 10 : 0,                // Horizontal offset for Arabic
    dy: isRTL ? 0 : 0                  // Vertical offset adjustment
  };

  // Calculate adjusted height to maintain chart area size with extra space for Arabic labels
  const adjustedHeight = isRTL 
    ? height + (xAxisProps.height - 80) // Add the difference in X-axis height for Arabic
    : height;

  // Set max bar size when there's only one item to prevent it from taking too much space
  const hasSingleItem = data.length === 1;
  const maxBarSize = hasSingleItem ? 90 : undefined; // Maximum width for single bar, default for multiple

  return (
    <div className={className} dir={isRTL ? 'rtl' : 'ltr'}>
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">{title}</h3>}
      <ResponsiveContainer width={width || "100%"} height={adjustedHeight}>
        <RechartsBarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: isRTL ? 60 : 20, // More bottom margin for Arabic
          }}
        >
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />}
          <XAxis {...xAxisProps} />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickFormatter={valueFormatter}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: '#f3f4f6' }}
            formatter={(value) => [valueFormatter(value), yAxisKey]}
            labelFormatter={labelFormatter}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              direction: isRTL ? 'rtl' : 'ltr' // Ensure tooltip direction is correct
            }}
          />
          {showLegend && <Legend />}
          <Bar
            dataKey={dataKey}
            radius={[4, 4, 0, 0]}
            fill={color}
            maxBarSize={maxBarSize} // Set maximum bar size for single item
          >
            {data.map((entry, index) => (
              <rect
                key={`bar-${index}`}
                fill={getColor(index, data.length)}
              />
            ))}
          </Bar>
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
};
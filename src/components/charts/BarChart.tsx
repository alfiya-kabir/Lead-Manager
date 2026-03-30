import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { cn } from '@/lib/utils'

interface BarChartProps {
  data: Array<{
    [key: string]: any
  }>
  xAxisKey: string
  yAxisKey: string
  title?: string
  color?: string
  className?: string
  height?: number
  showGrid?: boolean
  showLegend?: boolean
  horizontal?: boolean
  formatXAxis?: (value: any) => string
  formatYAxis?: (value: any) => string
  formatTooltip?: (value: any, name: string) => [string, string]
}

export function BarChart({
  data,
  xAxisKey,
  yAxisKey,
  title,
  color = '#3b82f6',
  className,
  height = 300,
  showGrid = true,
  showLegend = false,
  horizontal = false,
  formatXAxis,
  formatYAxis,
  formatTooltip
}: BarChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value
      const formattedValue = formatTooltip ? formatTooltip(value, payload[0].name)[0] : value
      const formattedLabel = formatXAxis ? formatXAxis(label) : label
      
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formattedLabel}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium" style={{ color }}>
              {payload[0].name}: {formattedValue}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className={cn('w-full', className)}>
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart 
          data={data} 
          layout={horizontal ? 'horizontal' : 'vertical'}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-gray-200 dark:stroke-gray-700" 
            />
          )}
          {horizontal ? (
            <>
              <XAxis 
                type="number"
                tickFormatter={formatYAxis}
                className="text-xs text-gray-600 dark:text-gray-400"
                stroke="currentColor"
              />
              <YAxis 
                type="category"
                dataKey={xAxisKey}
                tickFormatter={formatXAxis}
                className="text-xs text-gray-600 dark:text-gray-400"
                stroke="currentColor"
                width={80}
              />
            </>
          ) : (
            <>
              <XAxis 
                dataKey={xAxisKey}
                tickFormatter={formatXAxis}
                className="text-xs text-gray-600 dark:text-gray-400"
                stroke="currentColor"
              />
              <YAxis 
                tickFormatter={formatYAxis}
                className="text-xs text-gray-600 dark:text-gray-400"
                stroke="currentColor"
              />
            </>
          )}
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend />}
          <Bar 
            dataKey={yAxisKey} 
            fill={color}
            radius={[2, 2, 0, 0]}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}
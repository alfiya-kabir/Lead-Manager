import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { cn } from '@/lib/utils'

interface PieChartProps {
  data: Array<{
    [key: string]: any
  }>
  dataKey: string
  nameKey: string
  title?: string
  colors?: string[]
  className?: string
  height?: number
  showLegend?: boolean
  showLabels?: boolean
  innerRadius?: number
  outerRadius?: number
  formatTooltip?: (value: any, name: string) => [string, string]
  formatLabel?: (entry: any) => string
}

// Default color palette
const DEFAULT_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#ec4899', // pink
  '#6b7280'  // gray
]

export function PieChart({
  data,
  dataKey,
  nameKey,
  title,
  colors = DEFAULT_COLORS,
  className,
  height = 300,
  showLegend = true,
  showLabels = false,
  innerRadius = 0,
  outerRadius = 80,
  formatTooltip,
  formatLabel
}: PieChartProps) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const value = data[dataKey]
      const name = data[nameKey]
      const formattedValue = formatTooltip ? formatTooltip(value, name)[0] : value
      
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {name}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium" style={{ color: payload[0].color }}>
              Value: {formattedValue}
            </span>
          </p>
          {data.percentage && (
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {data.percentage.toFixed(1)}%
            </p>
          )}
        </div>
      )
    }
    return null
  }

  const renderCustomLabel = (entry: any) => {
    if (!showLabels) return null
    
    if (formatLabel) {
      return formatLabel(entry)
    }
    
    const percentage = entry.percentage || ((entry[dataKey] / data.reduce((sum, item) => sum + item[dataKey], 0)) * 100)
    return `${percentage.toFixed(1)}%`
  }

  return (
    <div className={cn('w-full', className)}>
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={showLabels ? renderCustomLabel : false}
            outerRadius={outerRadius}
            innerRadius={innerRadius}
            fill="#8884d8"
            dataKey={dataKey}
          >
            {data.map((_, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value) => (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {value}
                </span>
              )}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  )
}
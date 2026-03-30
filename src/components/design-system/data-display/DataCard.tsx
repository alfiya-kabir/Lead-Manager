import { useState } from 'react'
import type { ReactNode } from 'react'
import { MoreHorizontal, TrendingUp, TrendingDown, Eye, EyeOff } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export interface DataCardProps {
  title: string
  value: string | number
  subtitle?: string
  description?: string
  icon?: ReactNode
  trend?: {
    value: number
    label?: string
    direction?: 'up' | 'down' | 'neutral'
    isPercentage?: boolean
  }
  status?: 'success' | 'warning' | 'error' | 'neutral'
  actions?: {
    label: string
    onClick: () => void
    icon?: ReactNode
    variant?: 'primary' | 'secondary' | 'danger'
  }[]
  footer?: ReactNode
  loading?: boolean
  compact?: boolean
  colorScheme?: 'default' | 'blue' | 'green' | 'red' | 'yellow' | 'purple'
  className?: string
  onCardClick?: () => void
  hoverable?: boolean
  collapsible?: boolean
  defaultCollapsed?: boolean
}

/**
 * DataCard Component
 * Rich data display card with metrics, trends, and actions
 */
export function DataCard({
  title,
  value,
  subtitle,
  description,
  icon,
  trend,
  status = 'neutral',
  actions = [],
  footer,
  loading = false,
  compact = false,
  colorScheme = 'default',
  className,
  onCardClick,
  hoverable = false,
  collapsible = false,
  defaultCollapsed = false
}: DataCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)

  const getStatusStyles = () => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/50'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/50'
      case 'error':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/50'
      default:
        return 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
    }
  }

  const getColorSchemeStyles = () => {
    switch (colorScheme) {
      case 'blue':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/50'
      case 'green':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/50'
      case 'red':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/50'
      case 'yellow':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/50'
      case 'purple':
        return 'border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/50'
      default:
        return getStatusStyles()
    }
  }

  const getTrendIcon = () => {
    if (!trend) return null

    switch (trend.direction) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
      default:
        return null
    }
  }

  const getTrendColor = () => {
    if (!trend) return 'text-gray-600 dark:text-gray-400'
    
    switch (trend.direction) {
      case 'up':
        return 'text-green-600 dark:text-green-400'
      case 'down':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      if (val >= 1000000) {
        return `${(val / 1000000).toFixed(1)}M`
      } else if (val >= 1000) {
        return `${(val / 1000).toFixed(1)}K`
      }
      return val.toLocaleString()
    }
    return String(val)
  }

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)}>
        <CardContent className={cn('space-y-4', compact ? 'p-4' : 'p-6')}>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      className={cn(
        'transition-all duration-200',
        getColorSchemeStyles(),
        hoverable && 'hover:shadow-md hover:-translate-y-1',
        onCardClick && 'cursor-pointer',
        className
      )}
      onClick={onCardClick}
    >
      <CardHeader className={cn(
        'flex flex-row items-center justify-between space-y-0',
        compact ? 'pb-2' : 'pb-4'
      )}>
        <div className="flex items-center space-x-2">
          {icon && (
            <div className={cn(
              'rounded-lg p-2',
              colorScheme === 'blue' && 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
              colorScheme === 'green' && 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400',
              colorScheme === 'red' && 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400',
              colorScheme === 'yellow' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400',
              colorScheme === 'purple' && 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400',
              colorScheme === 'default' && 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
            )}>
              {icon}
            </div>
          )}
          
          <div>
            <CardTitle className={cn(
              'text-sm font-medium text-gray-600 dark:text-gray-400',
              compact && 'text-xs'
            )}>
              {title}
            </CardTitle>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {collapsible && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setIsCollapsed(!isCollapsed)
              }}
              className="h-8 w-8 p-0"
            >
              {isCollapsed ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </Button>
          )}

          {actions.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      {!isCollapsed && (
        <CardContent className={cn('space-y-4', compact ? 'px-6 pb-4' : 'px-6 pb-6')}>
          {/* Main Value */}
          <div className="space-y-1">
            <div className={cn(
              'font-bold text-gray-900 dark:text-gray-100',
              compact ? 'text-2xl' : 'text-3xl'
            )}>
              {formatValue(value)}
            </div>
            
            {/* Trend */}
            {trend && (
              <div className="flex items-center space-x-1">
                {getTrendIcon()}
                <span className={cn('text-sm font-medium', getTrendColor())}>
                  {trend.isPercentage ? `${trend.value}%` : trend.value}
                  {trend.label && (
                    <span className="text-gray-500 dark:text-gray-400 font-normal ml-1">
                      {trend.label}
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          {description && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}

          {/* Actions */}
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action, index) => (
                <Button
                  key={index}
                  variant={action.variant === 'primary' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    action.onClick()
                  }}
                  className={cn(
                    action.variant === 'danger' && 'border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-950'
                  )}
                >
                  {action.icon && <span className="mr-1">{action.icon}</span>}
                  {action.label}
                </Button>
              ))}
            </div>
          )}

          {/* Footer */}
          {footer && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              {footer}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

/**
 * DataCardGrid Component
 * Grid layout for multiple data cards
 */
interface DataCardGridProps {
  cards: (DataCardProps & { id: string })[]
  columns?: 1 | 2 | 3 | 4
  gap?: number
  className?: string
}

export function DataCardGrid({
  cards,
  columns = 3,
  gap = 6,
  className
}: DataCardGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  }

  const gapClass = `gap-${gap}`

  return (
    <div className={cn('grid', gridCols[columns], gapClass, className)}>
      {cards.map(card => (
        <DataCard key={card.id} {...card} />
      ))}
    </div>
  )
}

/**
 * Compact data card for smaller spaces
 */
export function CompactDataCard(props: DataCardProps) {
  return <DataCard {...props} compact />
}

export default DataCard
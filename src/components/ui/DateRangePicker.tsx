/**
 * Date Range Picker Component
 * Simple date range selector for analytics filtering
 */

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Calendar, ChevronDown } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/lib/utils'

export interface DateRange {
  startDate?: string
  endDate?: string
  period?: 'today' | 'week' | 'month' | 'quarter' | 'year'
}

interface DateRangePickerProps {
  value?: DateRange
  onChange: (range: DateRange) => void
  className?: string
  from?: Date
  to?: Date
}

export function DateRangePicker({ value, onChange, className }: DateRangePickerProps) {
  const { t } = useTranslation(['modules'])
  
  const PRESET_RANGES = [
    // { label: t('common.today'), value: 'today' as const },
    { label: t('dashboard.thisWeek'), value: 'week' as const },
    { label: t('dashboard.thisMonth'), value: 'month' as const },
    { label: t('dashboard.thisQuarter'), value: 'quarter' as const },
    { label: t('dashboard.thisYear'), value: 'year' as const }
  ]

  const [isOpen, setIsOpen] = useState(false)

  const getCurrentLabel = () => {
    if (value?.period) {
      const preset = PRESET_RANGES.find(range => range.value === value.period)
      return preset?.label || t('dashboard.thisMonth')
    }
    if (value?.startDate && value.endDate) {
      return `${value.startDate} - ${value.endDate}`
    }
    return t('dashboard.thisMonth')
  }

  const handlePresetSelect = (period: DateRange['period']) => {
    onChange({ period })
    setIsOpen(false)
  }



  return (
    <div className={cn('relative', className)}>
      <Button
        variant="outline"
        size="default"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between"
      >
        <div className="flex items-center">
          <Calendar className="w-4 h-4 mr-2" />
          {getCurrentLabel()}
        </div>
        <ChevronDown className={cn(
          'w-4 h-4 transition-transform',
          isOpen && 'rotate-180'
        )} />
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 py-2">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {t('dashboard.quickSelect', 'Quick Select')}
            </div>
            
            {PRESET_RANGES.map((range) => (
              <button
                key={range.value}
                onClick={() => handlePresetSelect(range.value)}
                className={cn(
                  'w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
                  value?.period === range.value && 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
                  value?.period !== range.value && 'text-gray-700 dark:text-gray-300'
                )}
              >
                {range.label}
              </button>
            ))}
            

          </div>
        </>
      )}
    </div>
  )
}

export default DateRangePicker
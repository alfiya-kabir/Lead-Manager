import { useMemo, useState } from 'react'
import type { FieldErrors, FieldError } from 'react-hook-form'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export interface ValidationSummaryProps {
  errors: FieldErrors
  fieldLabels?: Record<string, string>
  showSuccessMessage?: boolean
  successMessage?: string
  maxErrorsToShow?: number
  collapsible?: boolean
  sticky?: boolean
  className?: string
  onFieldClick?: (fieldName: string) => void
}

interface ProcessedError {
  field: string
  label: string
  message: string
  type: string
}

/**
 * FormValidationSummary Component
 * Displays a comprehensive summary of form validation errors
 */
export function FormValidationSummary({
  errors,
  fieldLabels = {},
  showSuccessMessage = true,
  successMessage = 'All fields are valid',
  maxErrorsToShow = 10,
  collapsible = false,
  sticky = false,
  className,
  onFieldClick
}: ValidationSummaryProps) {
  const processedErrors = useMemo(() => {
    const flattenErrors = (errors: FieldErrors, prefix = ''): ProcessedError[] => {
      const result: ProcessedError[] = []

      Object.entries(errors).forEach(([key, error]) => {
        const fieldName = prefix ? `${prefix}.${key}` : key
        
        if (error && typeof error === 'object') {
          // Handle nested field errors
          if ('message' in error || 'type' in error) {
            const fieldError = error as FieldError
            result.push({
              field: fieldName,
              label: fieldLabels[fieldName] || formatFieldName(key),
              message: fieldError.message || `Invalid ${formatFieldName(key)}`,
              type: fieldError.type || 'validation'
            })
          } else {
            // Recursively process nested errors
            result.push(...flattenErrors(error as FieldErrors, fieldName))
          }
        }
      })

      return result
    }

    return flattenErrors(errors).slice(0, maxErrorsToShow)
  }, [errors, fieldLabels, maxErrorsToShow])

  const formatFieldName = (fieldName: string): string => {
    return fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/\./g, ' › ')
  }

  const handleFieldClick = (fieldName: string) => {
    onFieldClick?.(fieldName)
    
    // Try to focus the field
    const field = document.querySelector(`[name="${fieldName}"]`) as HTMLElement
    if (field) {
      field.focus()
      field.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const hasErrors = processedErrors.length > 0
  const totalErrors = Object.keys(errors).length

  if (!hasErrors && !showSuccessMessage) {
    return null
  }

  const SummaryContent = () => (
    <Card className={cn(
      'border',
      hasErrors 
        ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/50' 
        : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/50',
      sticky && 'sticky top-4 z-40',
      className
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          {hasErrors ? (
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
          )}
          
          <CardTitle className={cn(
            'text-lg font-medium',
            hasErrors 
              ? 'text-red-800 dark:text-red-200' 
              : 'text-green-800 dark:text-green-200'
          )}>
            {hasErrors 
              ? `${totalErrors} ${totalErrors === 1 ? 'Error' : 'Errors'} Found`
              : successMessage
            }
          </CardTitle>
        </div>
        
        {hasErrors && totalErrors > maxErrorsToShow && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Showing {maxErrorsToShow} of {totalErrors} errors
          </p>
        )}
      </CardHeader>

      {hasErrors && (
        <CardContent className="pt-0">
          <div className="space-y-2">
            {processedErrors.map((error, index) => (
              <div
                key={`${error.field}-${index}`}
                className={cn(
                  'flex items-start space-x-3 p-3 rounded-lg',
                  'bg-white dark:bg-gray-900 border border-red-200 dark:border-red-800',
                  onFieldClick && 'cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/70 transition-colors'
                )}
                onClick={() => handleFieldClick(error.field)}
              >
                <div className="flex-shrink-0 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">
                    {error.label}
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                    {error.message}
                  </p>
                  
                  {error.type !== 'validation' && (
                    <p className="text-xs text-red-500 dark:text-red-500 mt-1">
                      Type: {error.type}
                    </p>
                  )}
                </div>
                
                {onFieldClick && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-100 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900"
                  >
                    →
                  </Button>
                )}
              </div>
            ))}
          </div>
          
          {totalErrors > processedErrors.length && (
            <div className="mt-4 p-3 rounded-lg bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800">
              <div className="flex items-center space-x-2">
                <Info className="w-4 h-4 text-red-600 dark:text-red-400" />
                <p className="text-sm text-red-800 dark:text-red-200">
                  {totalErrors - processedErrors.length} additional {totalErrors - processedErrors.length === 1 ? 'error' : 'errors'} not shown
                </p>
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )

  if (collapsible && hasErrors) {
    return <CollapsibleSummary>{SummaryContent()}</CollapsibleSummary>
  }

  return <SummaryContent />
}

/**
 * Collapsible wrapper for validation summary
 */
interface CollapsibleSummaryProps {
  children: React.ReactNode
  defaultOpen?: boolean
}

function CollapsibleSummary({ children, defaultOpen = true }: CollapsibleSummaryProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div>
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between p-4 h-auto text-left"
      >
        <span>Form Validation Summary</span>
        <X className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-45')} />
      </Button>
      
      {isOpen && children}
    </div>
  )
}

/**
 * Inline field error display
 */
interface InlineFieldErrorProps {
  error?: FieldError
  className?: string
}

export function InlineFieldError({ error, className }: InlineFieldErrorProps) {
  if (!error?.message) return null

  return (
    <div className={cn('flex items-center space-x-1 mt-1', className)}>
      <AlertCircle className="w-3 h-3 text-red-500" />
      <span className="text-xs text-red-600 dark:text-red-400">
        {error.message}
      </span>
    </div>
  )
}

/**
 * Field validation status indicator
 */
interface FieldStatusIndicatorProps {
  hasError: boolean
  isValid?: boolean
  className?: string
}

export function FieldStatusIndicator({ 
  hasError, 
  isValid = false, 
  className 
}: FieldStatusIndicatorProps) {
  if (hasError) {
    return (
      <div className={cn('flex items-center justify-center w-5 h-5', className)}>
        <AlertCircle className="w-4 h-4 text-red-500" />
      </div>
    )
  }

  if (isValid) {
    return (
      <div className={cn('flex items-center justify-center w-5 h-5', className)}>
        <CheckCircle2 className="w-4 h-4 text-green-500" />
      </div>
    )
  }

  return null
}

export default FormValidationSummary
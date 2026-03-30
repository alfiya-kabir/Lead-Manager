import React from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ValidationMessageProps {
  error?: string
  className?: string
  showIcon?: boolean
}

export const ValidationMessage: React.FC<ValidationMessageProps> = ({
  error,
  className,
  showIcon = true
}) => {
  const { t } = useTranslation()

  if (!error) return null

  // Check if error message is a translation key or plain text
  const errorMessage = error.includes('.') ? t(error) : error

  return (
    <div className={cn(
      'flex items-center space-x-2 text-sm text-red-600 dark:text-red-400',
      className
    )}>
      {showIcon && <AlertCircle className="h-4 w-4 flex-shrink-0" />}
      <span>{errorMessage}</span>
    </div>
  )
}

interface FormErrorSummaryProps {
  errors: Record<string, any>
  className?: string
}

export const FormErrorSummary: React.FC<FormErrorSummaryProps> = ({
  errors,
  className
}) => {
  const { t } = useTranslation()
  
  const errorEntries = Object.entries(errors).filter(([_, error]) => error?.message)
  
  if (errorEntries.length === 0) return null

  return (
    <div className={cn(
      'rounded-md bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-4',
      className
    )}>
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5 text-red-400" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
            {t('leads.form.validationErrors')}
          </h3>
          <div className="mt-2 text-sm text-red-700 dark:text-red-300">
            <ul className="list-disc space-y-1 pl-5">
              {errorEntries.map(([field, error]) => (
                <li key={field}>
                  <strong>{t(`leads.form.${field}`)}:</strong>{' '}
                  {error.message.includes('.') ? t(error.message) : error.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

interface ServerErrorMessageProps {
  error: string | null
  className?: string
}

export const ServerErrorMessage: React.FC<ServerErrorMessageProps> = ({
  error,
  className
}) => {
  const { t } = useTranslation()

  if (!error) return null

  return (
    <div className={cn(
      'rounded-md bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-4',
      className
    )}>
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5 text-red-400" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
            {t('leads.form.serverError')}
          </h3>
          <div className="mt-2 text-sm text-red-700 dark:text-red-300">
            {error.includes('.') ? t(error) : error}
          </div>
        </div>
      </div>
    </div>
  )
}
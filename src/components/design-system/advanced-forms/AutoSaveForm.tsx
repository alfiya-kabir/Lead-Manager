import { useEffect, useCallback, useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Save, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface AutoSaveOptions {
  interval?: number // Auto-save interval in milliseconds
  debounceDelay?: number // Debounce delay for onChange saves
  storageKey?: string // Local storage key for drafts
  onSave?: (data: any) => Promise<void> | void
  onSaveSuccess?: (data: any) => void
  onSaveError?: (error: any) => void
  enableManualSave?: boolean
  saveOnUnmount?: boolean
  validateBeforeSave?: boolean
}

export interface AutoSaveStatus {
  status: 'idle' | 'saving' | 'saved' | 'error'
  lastSaved?: Date
  error?: string
  hasUnsavedChanges: boolean
}

interface AutoSaveFormProps {
  form: UseFormReturn<any>
  options: AutoSaveOptions
  className?: string
  showStatus?: boolean
  statusPosition?: 'top' | 'bottom' | 'floating'
}

/**
 * AutoSaveForm Component
 * Provides automatic saving functionality for forms with draft management
 */
export function AutoSaveForm({
  form,
  options,
  className,
  showStatus = true,
  statusPosition = 'floating'
}: AutoSaveFormProps) {
  const {
    interval = 30000, // 30 seconds
    debounceDelay = 1000, // 1 second
    storageKey,
    onSave,
    onSaveSuccess,
    onSaveError,
    enableManualSave = true,
    saveOnUnmount = true,
    validateBeforeSave = false
  } = options

  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>({
    status: 'idle',
    hasUnsavedChanges: false
  })

  const [saveTimeoutId, setSaveTimeoutId] = useState<NodeJS.Timeout>()
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout>()

  const { watch, getValues, formState } = form
  const { isDirty, isValid } = formState

  // Save function
  const performSave = useCallback(async (data: any) => {
    setAutoSaveStatus(prev => ({ ...prev, status: 'saving', error: undefined }))

    try {
      // Validate before save if required
      if (validateBeforeSave && !isValid) {
        throw new Error('Form validation failed')
      }

      // Call custom save handler
      if (onSave) {
        await onSave(data)
      }

      // Save to local storage if key provided
      if (storageKey) {
        localStorage.setItem(storageKey, JSON.stringify({
          data,
          timestamp: new Date().toISOString(),
          version: '1.0'
        }))
      }

      setAutoSaveStatus(prev => ({
        ...prev,
        status: 'saved',
        lastSaved: new Date(),
        hasUnsavedChanges: false,
        error: undefined
      }))

      onSaveSuccess?.(data)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Save failed'
      
      setAutoSaveStatus(prev => ({
        ...prev,
        status: 'error',
        error: errorMessage,
        hasUnsavedChanges: true
      }))

      onSaveError?.(error)
    }
  }, [onSave, onSaveSuccess, onSaveError, storageKey, validateBeforeSave, isValid])

  // Debounced save
  const debouncedSave = useCallback(() => {
    if (saveTimeoutId) {
      clearTimeout(saveTimeoutId)
    }

    const timeoutId = setTimeout(() => {
      const data = getValues()
      performSave(data)
    }, debounceDelay)

    setSaveTimeoutId(timeoutId)
  }, [saveTimeoutId, debounceDelay, getValues, performSave])

  // Manual save
  const manualSave = useCallback(() => {
    if (saveTimeoutId) {
      clearTimeout(saveTimeoutId)
    }
    
    const data = getValues()
    performSave(data)
  }, [saveTimeoutId, getValues, performSave])

  // Load draft from storage (for future use)
  const _loadDraft = useCallback(() => {
    if (!storageKey) return null

    try {
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const parsed = JSON.parse(stored)
        return parsed.data
      }
    } catch (error) {
    }

    return null
  }, [storageKey])

  // Clear draft (for future use)
  const _clearDraft = useCallback(() => {
    if (storageKey) {
      localStorage.removeItem(storageKey)
    }
  }, [storageKey])

  // Watch form changes
  useEffect(() => {
    const subscription = watch(() => {
      setAutoSaveStatus(prev => ({ ...prev, hasUnsavedChanges: true }))
      debouncedSave()
    })

    return () => subscription.unsubscribe()
  }, [watch, debouncedSave])

  // Interval-based auto save
  useEffect(() => {
    if (interval > 0) {
      const id = setInterval(() => {
        if (isDirty) {
          const data = getValues()
          performSave(data)
        }
      }, interval)

      setIntervalId(id)

      return () => clearInterval(id)
    }
  }, [interval, isDirty, getValues, performSave])

  // Save on unmount
  useEffect(() => {
    return () => {
      if (saveOnUnmount && isDirty) {
        const data = getValues()
        // Synchronous save on unmount
        if (onSave) {
          try {
            onSave(data)
          } catch (error) {
          }
        }

        if (storageKey) {
          localStorage.setItem(storageKey, JSON.stringify({
            data,
            timestamp: new Date().toISOString(),
            version: '1.0'
          }))
        }
      }
    }
  }, [saveOnUnmount, isDirty, getValues, onSave, storageKey])

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (saveTimeoutId) clearTimeout(saveTimeoutId)
      if (intervalId) clearInterval(intervalId)
    }
  }, [saveTimeoutId, intervalId])

  const StatusIndicator = () => {
    const getStatusContent = () => {
      switch (autoSaveStatus.status) {
        case 'saving':
          return {
            icon: <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600" />,
            text: 'Saving...',
            color: 'text-blue-600 dark:text-blue-400'
          }
        case 'saved':
          return {
            icon: <CheckCircle className="w-3 h-3" />,
            text: `Saved ${autoSaveStatus.lastSaved ? formatTime(autoSaveStatus.lastSaved) : ''}`,
            color: 'text-green-600 dark:text-green-400'
          }
        case 'error':
          return {
            icon: <AlertCircle className="w-3 h-3" />,
            text: autoSaveStatus.error || 'Save failed',
            color: 'text-red-600 dark:text-red-400'
          }
        default:
          return autoSaveStatus.hasUnsavedChanges ? {
            icon: <Clock className="w-3 h-3" />,
            text: 'Unsaved changes',
            color: 'text-orange-600 dark:text-orange-400'
          } : null
      }
    }

    const statusContent = getStatusContent()
    if (!statusContent) return null

    return (
      <div className={cn(
        'flex items-center space-x-2 text-xs',
        statusContent.color,
        statusPosition === 'floating' && 'fixed bottom-4 right-4 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-lg border z-50',
        statusPosition === 'top' && 'mb-4',
        statusPosition === 'bottom' && 'mt-4'
      )}>
        {statusContent.icon}
        <span>{statusContent.text}</span>
        
        {enableManualSave && autoSaveStatus.hasUnsavedChanges && (
          <button
            onClick={manualSave}
            disabled={autoSaveStatus.status === 'saving'}
            className="ml-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            title="Save now"
          >
            <Save className="w-3 h-3" />
          </button>
        )}
      </div>
    )
  }

  const formatTime = (date: Date): string => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return 'just now'
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes}m ago`
    } else {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours}h ago`
    }
  }

  return (
    <div className={className}>
      {showStatus && statusPosition === 'top' && <StatusIndicator />}
      
      {/* Form content would be rendered here as children */}
      
      {showStatus && statusPosition === 'bottom' && <StatusIndicator />}
      {showStatus && statusPosition === 'floating' && <StatusIndicator />}
    </div>
  )
}

/**
 * Hook for using auto-save functionality
 */
export function useAutoSave(form: UseFormReturn<any>, options: AutoSaveOptions) {
  const [status, setStatus] = useState<AutoSaveStatus>({
    status: 'idle',
    hasUnsavedChanges: false
  })

  const save = useCallback(async () => {
    const data = form.getValues()
    
    setStatus(prev => ({ ...prev, status: 'saving' }))

    try {
      if (options.onSave) {
        await options.onSave(data)
      }

      if (options.storageKey) {
        localStorage.setItem(options.storageKey, JSON.stringify({
          data,
          timestamp: new Date().toISOString()
        }))
      }

      setStatus({
        status: 'saved',
        lastSaved: new Date(),
        hasUnsavedChanges: false
      })

      options.onSaveSuccess?.(data)
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Save failed'
      }))

      options.onSaveError?.(error)
    }
  }, [form, options])

  const loadDraft = useCallback(() => {
    if (!options.storageKey) return null

    try {
      const stored = localStorage.getItem(options.storageKey)
      return stored ? JSON.parse(stored).data : null
    } catch {
      return null
    }
  }, [options.storageKey])

  return {
    save,
    loadDraft,
    status,
    clearDraft: () => {
      if (options.storageKey) {
        localStorage.removeItem(options.storageKey)
      }
    }
  }
}

export default AutoSaveForm
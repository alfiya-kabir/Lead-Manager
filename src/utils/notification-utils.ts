import toast from 'react-hot-toast'
import type { TFunction } from 'i18next'

export interface BulkOperationResult {
  operation: 'delete' | 'statusUpdate' | 'assign' | 'unassign'
  totalCount: number
  successCount?: number
  failedCount?: number
  errors?: string[]
  operationData?: Record<string, any>
}

export interface NotificationOptions {
  duration?: number
  position?: 'top-center' | 'top-right' | 'bottom-center' | 'bottom-right'
  style?: React.CSSProperties
}

export class BulkOperationNotification {
  private t: TFunction;
  constructor( t: TFunction) {
    this.t = t
  }

  /**
   * Show success notification for bulk operations
   */
  showBulkSuccess(result: BulkOperationResult, options?: NotificationOptions): void {
    const { operation, totalCount, operationData } = result
    let message = ''

    switch (operation) {
      case 'delete':
        message = this.t('leads.bulk.messages.deleteSuccess', { count: totalCount })
        break
      case 'statusUpdate':
        message = this.t('leads.bulk.messages.statusUpdateSuccess', {
          count: totalCount,
          status: operationData?.status || 'unknown'
        })
        break
      case 'assign':
        message = this.t('leads.bulk.messages.assignSuccess', {
          count: totalCount,
          assignee: operationData?.assigneeName || 'user'
        })
        break
      case 'unassign':
        message = this.t('leads.bulk.messages.unassignSuccess', { count: totalCount })
        break
    }

    toast.success(message, {
      duration: options?.duration || 4000,
      position: options?.position || 'top-right',
      style: {
        background: '#10B981',
        color: 'white',
        fontWeight: '500',
        ...options?.style
      },
      icon: '✅'
    })
  }

  /**
   * Show error notification for bulk operations
   */
  showBulkError(result: BulkOperationResult, error?: string, options?: NotificationOptions): void {
    const { operation, totalCount } = result
    let message = error || ''

    if (!message) {
      switch (operation) {
        case 'delete':
          message = this.t('leads.bulk.messages.deleteError', { count: totalCount })
          break
        case 'statusUpdate':
          message = this.t('leads.bulk.messages.statusUpdateError', { count: totalCount })
          break
        case 'assign':
          message = this.t('leads.bulk.messages.assignError', { count: totalCount })
          break
        case 'unassign':
          message = this.t('leads.bulk.messages.assignError', { count: totalCount })
          break
      }
    }

    toast.error(message, {
      duration: options?.duration || 6000,
      position: options?.position || 'top-right',
      style: {
        background: '#EF4444',
        color: 'white',
        fontWeight: '500',
        maxWidth: '400px',
        ...options?.style
      },
      icon: '❌'
    })
  }

  /**
   * Show partial success notification for bulk operations
   */
  showPartialSuccess(result: BulkOperationResult, options?: NotificationOptions): void {
    const { operation, totalCount, successCount = 0, failedCount = 0 } = result
    
    const message = this.t('leads.bulk.messages.partialSuccess', {
      defaultValue: `Bulk ${operation} completed with {{successCount}} successful and {{failedCount}} failed operations out of {{totalCount}} total`,
      successCount,
      failedCount,
      totalCount,
      operation: operation.charAt(0).toUpperCase() + operation.slice(1)
    })

    toast(message, {
      duration: options?.duration || 8000,
      position: options?.position || 'top-right',
      style: {
        background: '#F59E0B',
        color: 'white',
        fontWeight: '500',
        maxWidth: '450px',
        ...options?.style
      },
      icon: '⚠️'
    })
  }

  /**
   * Show operation summary with detailed information
   */
  showOperationSummary(result: BulkOperationResult, options?: NotificationOptions): void {
    const { successCount, failedCount, errors } = result
    
    // If all succeeded, show simple success
    if (!failedCount || failedCount === 0) {
      this.showBulkSuccess(result, options)
      return
    }

    // If all failed, show error
    if (successCount === 0) {
      this.showBulkError(result, errors?.[0], options)
      return
    }

    // Show partial success
    this.showPartialSuccess(result, options)
  }

  /**
   * Show progress update notification
   */
  showProgressUpdate(
    _operation: string,
    current: number,
    total: number,
    options?: NotificationOptions
  ): void {
    const percentage = Math.round((current / total) * 100)
    const message = this.t('leads.bulk.progress.processing', {
      current,
      total,
      defaultValue: `Processing ${current} of ${total} leads... (${percentage}%)`
    })

    toast.loading(message, {
      duration: 2000,
      position: options?.position || 'top-right',
      style: {
        background: '#3B82F6',
        color: 'white',
        fontWeight: '500',
        ...options?.style
      }
    })
  }
}

/**
 * Utility functions for common notification patterns
 */
export const createBulkNotification = (t: TFunction) => new BulkOperationNotification(t)

export const showQuickSuccess = (message: string, options?: NotificationOptions) => {
  toast.success(message, {
    duration: 3000,
    position: 'top-right',
    style: { fontWeight: '500' },
    ...options
  })
}

export const showQuickError = (message: string, options?: NotificationOptions) => {
  toast.error(message, {
    duration: 5000,
    position: 'top-right',
    style: { fontWeight: '500', maxWidth: '400px' },
    ...options
  })
}

export const showQuickWarning = (message: string, options?: NotificationOptions) => {
  toast(message, {
    duration: 4000,
    position: 'top-right',
    style: { 
      background: '#F59E0B', 
      color: 'white', 
      fontWeight: '500' 
    },
    icon: '⚠️',
    ...options
  })
}
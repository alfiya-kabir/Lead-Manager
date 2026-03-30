import React from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle, XCircle, Loader2, X } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './Dialog'
import { Button } from './Button'
import type { BulkOperationProgress } from '@/hooks/useBulkOperationProgress'

interface BulkOperationProgressDialogProps {
  progress: BulkOperationProgress | any
  onCancel?: () => void
  onClose?: () => void
  isOpen?: boolean
  title?: string
  currentItem?: string
  successCount?: number
  failureCount?: number
  errors?: any[]
  totalItems?: number
}

export const BulkOperationProgressDialog: React.FC<BulkOperationProgressDialogProps> = ({
  progress,
  onCancel,
  onClose
}) => {
  const { t } = useTranslation()

  if (!progress.isActive) {
    return null
  }

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'preparing':
      case 'processing':
        return <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />
      default:
        return <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
    }
  }

  const getStatusColor = () => {
    switch (progress.status) {
      case 'completed':
        return 'bg-green-500'
      case 'error':
        return 'bg-red-500'
      case 'processing':
        return 'bg-blue-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getTitle = () => {
    if (progress.operation) {
      return t(`leads.bulk.progress.${progress.operation}`, {
        defaultValue: `${progress.operation.charAt(0).toUpperCase() + progress.operation.slice(1)} Operation`
      })
    }
    return t('leads.bulk.progress.title', 'Bulk Operation')
  }

  return (
    <Dialog open={progress.isActive} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {getStatusIcon()}
            {getTitle()}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>
                {progress.processedItems} of {progress.totalItems} items
              </span>
              <span>{progress.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-300 ${getStatusColor()}`}
                style={{ width: `${progress.progress}%` }}
              />
            </div>
          </div>

          {/* Status Message */}
          <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
            {progress.message}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            {progress.canCancel && onCancel && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                {t('buttons.cancel', 'Cancel')}
              </Button>
            )}

            {(progress.status === 'completed' || progress.status === 'error') && onClose && (
              <Button
                variant={progress.status === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={onClose}
              >
                {t('buttons.close', 'Close')}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
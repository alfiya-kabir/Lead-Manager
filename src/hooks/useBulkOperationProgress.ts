import { useState, useCallback } from 'react'

export interface BulkOperationProgress {
  isActive: boolean
  operation: string | null
  totalItems: number
  processedItems: number
  progress: number // 0-100
  status: 'preparing' | 'processing' | 'completed' | 'error'
  message: string
  canCancel: boolean
}

export interface BulkOperationControls {
  progress: BulkOperationProgress
  startOperation: (operation: string, totalItems: number) => void
  updateProgress: (processedItems: number, message?: string) => void
  completeOperation: (message?: string) => void
  failOperation: (error: string) => void
  cancelOperation: () => void
  resetOperation: () => void
}

export const useBulkOperationProgress = (): BulkOperationControls => {
  const [progress, setProgress] = useState<BulkOperationProgress>({
    isActive: false,
    operation: null,
    totalItems: 0,
    processedItems: 0,
    progress: 0,
    status: 'preparing',
    message: '',
    canCancel: false
  })

  const startOperation = useCallback((operation: string, totalItems: number) => {
    setProgress({
      isActive: true,
      operation,
      totalItems,
      processedItems: 0,
      progress: 0,
      status: 'preparing',
      message: `Preparing to ${operation.toLowerCase()} ${totalItems} lead${totalItems > 1 ? 's' : ''}...`,
      canCancel: true
    })
  }, [])

  const updateProgress = useCallback((processedItems: number, message?: string) => {
    setProgress(prev => {
      const newProgress = prev.totalItems > 0 ? Math.round((processedItems / prev.totalItems) * 100) : 0
      return {
        ...prev,
        processedItems,
        progress: newProgress,
        status: 'processing' as const,
        message: message || `Processing ${processedItems} of ${prev.totalItems} leads...`,
        canCancel: false // Don't allow cancellation while processing
      }
    })
  }, [])

  const completeOperation = useCallback((message?: string) => {
    setProgress(prev => ({
      ...prev,
      processedItems: prev.totalItems,
      progress: 100,
      status: 'completed',
      message: message || `Successfully processed ${prev.totalItems} lead${prev.totalItems > 1 ? 's' : ''}`,
      canCancel: false
    }))

    // Auto-reset after 3 seconds
    setTimeout(() => {
      setProgress(prev => ({ ...prev, isActive: false }))
    }, 3000)
  }, [])

  const failOperation = useCallback((error: string) => {
    setProgress(prev => ({
      ...prev,
      status: 'error',
      message: error,
      canCancel: false
    }))

    // Auto-reset after 5 seconds for errors
    setTimeout(() => {
      setProgress(prev => ({ ...prev, isActive: false }))
    }, 5000)
  }, [])

  const cancelOperation = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      status: 'error',
      message: 'Operation cancelled by user',
      canCancel: false
    }))

    // Auto-reset after 2 seconds for cancellation
    setTimeout(() => {
      setProgress(prev => ({ ...prev, isActive: false }))
    }, 2000)
  }, [])

  const resetOperation = useCallback(() => {
    setProgress({
      isActive: false,
      operation: null,
      totalItems: 0,
      processedItems: 0,
      progress: 0,
      status: 'preparing',
      message: '',
      canCancel: false
    })
  }, [])

  return {
    progress,
    startOperation,
    updateProgress,
    completeOperation,
    failOperation,
    cancelOperation,
    resetOperation
  }
}
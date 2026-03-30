/**
 * Utility functions for batching large operations
 */

export interface BatchConfig {
  batchSize: number
  delayBetweenBatches?: number // milliseconds
  maxConcurrentBatches?: number
}

export interface BatchResult<T> {
  results: T[]
  errors: Array<{
    batchIndex: number
    error: string
    items: any[]
  }>
  totalProcessed: number
  totalFailed: number
}

/**
 * Execute a function in batches with configurable batch size and delays
 */
export async function executeBatched<TInput, TOutput>(
  items: TInput[],
  batchFunction: (batch: TInput[]) => Promise<TOutput>,
  config: BatchConfig,
  onProgress?: (processed: number, total: number) => void
): Promise<BatchResult<TOutput>> {
  const { batchSize, delayBetweenBatches = 0, maxConcurrentBatches = 1 } = config
  const results: TOutput[] = []
  const errors: Array<{ batchIndex: number; error: string; items: TInput[] }> = []
  
  // Split items into batches
  const batches: TInput[][] = []
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize))
  }
  
  let processed = 0
  
  // Process batches with concurrency control
  if (maxConcurrentBatches === 1) {
    // Sequential processing
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i]
      
      try {
        const result = await batchFunction(batch)
        results.push(result)
        processed += batch.length
        
        if (onProgress) {
          onProgress(processed, items.length)
        }
        
        // Add delay between batches if specified
        if (delayBetweenBatches > 0 && i < batches.length - 1) {
          await delay(delayBetweenBatches)
        }
      } catch (error) {
        errors.push({
          batchIndex: i,
          error: error instanceof Error ? error.message : 'Unknown error',
          items: batch
        })
        processed += batch.length // Count failed items as processed
        
        if (onProgress) {
          onProgress(processed, items.length)
        }
      }
    }
  } else {
    // Concurrent processing with limit
    const semaphore = new Semaphore(maxConcurrentBatches)
    
    const batchPromises = batches.map(async (batch, index) => {
      await semaphore.acquire()
      
      try {
        const result = await batchFunction(batch)
        results[index] = result
        processed += batch.length
        
        if (onProgress) {
          onProgress(processed, items.length)
        }
      } catch (error) {
        errors.push({
          batchIndex: index,
          error: error instanceof Error ? error.message : 'Unknown error',
          items: batch
        })
        processed += batch.length
        
        if (onProgress) {
          onProgress(processed, items.length)
        }
      } finally {
        semaphore.release()
        
        // Add delay between batch completions if specified
        if (delayBetweenBatches > 0) {
          await delay(delayBetweenBatches)
        }
      }
    })
    
    await Promise.allSettled(batchPromises)
  }
  
  return {
    results: results.filter(Boolean), // Remove undefined results from failed batches
    errors,
    totalProcessed: processed,
    totalFailed: errors.reduce((sum, error) => sum + error.items.length, 0)
  }
}

/**
 * Simple semaphore implementation for controlling concurrency
 */
class Semaphore {
  private count: number
  private waiting: Array<() => void> = []
  
  constructor(initialCount: number) {
    this.count = initialCount
  }
  
  async acquire(): Promise<void> {
    if (this.count > 0) {
      this.count--
      return Promise.resolve()
    }
    
    return new Promise<void>((resolve) => {
      this.waiting.push(resolve)
    })
  }
  
  release(): void {
    if (this.waiting.length > 0) {
      const next = this.waiting.shift()
      if (next) {
        next()
      }
    } else {
      this.count++
    }
  }
}

/**
 * Utility function to add delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Predefined batch configurations for different operation types
 */
export const BATCH_CONFIGS = {
  // For bulk delete operations
  BULK_DELETE: {
    batchSize: 50,
    delayBetweenBatches: 100,
    maxConcurrentBatches: 2
  },
  
  // For bulk update operations
  BULK_UPDATE: {
    batchSize: 25,
    delayBetweenBatches: 200,
    maxConcurrentBatches: 3
  },
  
  // For bulk assignment operations
  BULK_ASSIGN: {
    batchSize: 100,
    delayBetweenBatches: 50,
    maxConcurrentBatches: 2
  },
  
  // For very large operations (1000+ items)
  LARGE_OPERATION: {
    batchSize: 20,
    delayBetweenBatches: 500,
    maxConcurrentBatches: 2
  }
} as const

/**
 * Determine the appropriate batch configuration based on operation size
 */
export function getBatchConfig(itemCount: number, operationType: keyof typeof BATCH_CONFIGS): BatchConfig {
  if (itemCount > 1000) {
    return BATCH_CONFIGS.LARGE_OPERATION
  }
  
  return BATCH_CONFIGS[operationType]
}
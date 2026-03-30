import { useEffect, useState, useCallback, useRef } from 'react'
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export interface InfiniteScrollItem {
  id: string
  [key: string]: any
}

interface InfiniteScrollListProps<T extends InfiniteScrollItem> {
  items: T[]
  hasNextPage: boolean
  isLoading: boolean
  isError: boolean
  fetchNextPage: () => void
  renderItem: (item: T, index: number) => React.ReactNode
  getItemKey?: (item: T) => string
  threshold?: number
  className?: string
  itemClassName?: string
  loadingComponent?: React.ReactNode
  errorComponent?: React.ReactNode
  emptyComponent?: React.ReactNode
  endComponent?: React.ReactNode
  retryButton?: boolean
  estimatedItemHeight?: number
  onRetry?: () => void
}

/**
 * InfiniteScrollList Component
 * Infinite scrolling list with automatic loading and error handling
 */
export function InfiniteScrollList<T extends InfiniteScrollItem>({
  items,
  hasNextPage,
  isLoading,
  isError,
  fetchNextPage,
  renderItem,
  getItemKey = (item) => item.id,
  threshold = 300,
  className,
  itemClassName,
  loadingComponent,
  errorComponent,
  emptyComponent,
  endComponent,
  retryButton = true,
  estimatedItemHeight = 100,
  onRetry
}: InfiniteScrollListProps<T>) {
  const [isFetching, setIsFetching] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadingElementRef = useRef<HTMLDivElement>(null)

  // Handle intersection observer for infinite scroll
  useEffect(() => {
    const currentRef = loadingElementRef.current
    
    if (!currentRef || !hasNextPage || isFetching || isLoading) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting && hasNextPage && !isFetching && !isLoading) {
          setIsFetching(true)
          fetchNextPage()
        }
      },
      {
        rootMargin: `${threshold}px`,
        threshold: 0.1
      }
    )

    observerRef.current.observe(currentRef)

    return () => {
      if (observerRef.current && currentRef) {
        observerRef.current.unobserve(currentRef)
      }
    }
  }, [hasNextPage, isFetching, isLoading, fetchNextPage, threshold])

  // Reset fetching state when loading completes
  useEffect(() => {
    if (!isLoading) {
      setIsFetching(false)
    }
  }, [isLoading])

  // Handle manual retry
  const handleRetry = useCallback(() => {
    if (onRetry) {
      onRetry()
    } else {
      setIsFetching(true)
      fetchNextPage()
    }
  }, [onRetry, fetchNextPage])

  // Scroll to top
  const scrollToTop = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  // Default components
  const DefaultLoadingComponent = () => (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="w-6 h-6 animate-spin mr-2" />
      <span className="text-gray-600 dark:text-gray-400">Loading more items...</span>
    </div>
  )

  const DefaultErrorComponent = () => (
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      <div className="flex items-center text-red-600 dark:text-red-400">
        <AlertCircle className="w-5 h-5 mr-2" />
        <span>Failed to load more items</span>
      </div>
      {retryButton && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={isFetching}
          className="flex items-center space-x-2"
        >
          <RefreshCw className={cn('w-4 h-4', isFetching && 'animate-spin')} />
          <span>Try Again</span>
        </Button>
      )}
    </div>
  )

  const DefaultEmptyComponent = () => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
        No items found
      </h3>
      <p className="text-gray-600 dark:text-gray-400">
        There are no items to display at the moment.
      </p>
    </div>
  )

  const DefaultEndComponent = () => (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-3">
        <div className="w-6 h-6 rounded-full bg-green-500" />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        You've reached the end of the list
      </p>
      <Button
        variant="ghost"
        size="sm"
        onClick={scrollToTop}
        className="mt-2"
      >
        Back to top
      </Button>
    </div>
  )

  // Show empty state if no items
  if (!isLoading && items.length === 0) {
    return (
      <div className={cn('w-full', className)}>
        {emptyComponent || <DefaultEmptyComponent />}
      </div>
    )
  }

  return (
    <div
      ref={listRef}
      className={cn('w-full overflow-y-auto', className)}
      role="list"
      aria-label="Infinite scroll list"
    >
      {/* Items */}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={getItemKey(item)}
            className={cn('w-full', itemClassName)}
            role="listitem"
            style={{ minHeight: estimatedItemHeight }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* Loading/Error/End states */}
      <div className="w-full">
        {isError && (errorComponent || <DefaultErrorComponent />)}
        
        {!isError && hasNextPage && (
          <div ref={loadingElementRef}>
            {(isLoading || isFetching) && (
              loadingComponent || <DefaultLoadingComponent />
            )}
          </div>
        )}
        
        {!isError && !hasNextPage && items.length > 0 && (
          endComponent || <DefaultEndComponent />
        )}
      </div>
    </div>
  )
}

/**
 * Hook for managing infinite scroll state
 */
export function useInfiniteScroll<T extends InfiniteScrollItem>(
  initialItems: T[] = [],
  fetchFunction: (page: number) => Promise<{ items: T[]; hasMore: boolean }>
) {
  const [items, setItems] = useState<T[]>(initialItems)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isError, setIsError] = useState(false)
  const [page, setPage] = useState(1)

  const fetchNextPage = useCallback(async () => {
    if (isLoading || !hasNextPage) return

    setIsLoading(true)
    setIsError(false)

    try {
      const result = await fetchFunction(page)
      
      setItems(prevItems => [...prevItems, ...result.items])
      setHasNextPage(result.hasMore)
      setPage(prevPage => prevPage + 1)
    } catch (error) {
      setIsError(true)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, hasNextPage, page, fetchFunction])

  const reset = useCallback(() => {
    setItems(initialItems)
    setHasNextPage(true)
    setIsLoading(false)
    setIsError(false)
    setPage(1)
  }, [initialItems])

  const retry = useCallback(() => {
    setIsError(false)
    fetchNextPage()
  }, [fetchNextPage])

  return {
    items,
    hasNextPage,
    isLoading,
    isError,
    fetchNextPage,
    reset,
    retry
  }
}

/**
 * Simple infinite scroll list for basic use cases
 */
interface SimpleInfiniteScrollProps<T extends InfiniteScrollItem> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
  onLoadMore: () => void
  hasMore: boolean
  loading?: boolean
  className?: string
}

export function SimpleInfiniteScrollList<T extends InfiniteScrollItem>({
  items,
  renderItem,
  onLoadMore,
  hasMore,
  loading = false,
  className
}: SimpleInfiniteScrollProps<T>) {
  return (
    <InfiniteScrollList
      items={items}
      hasNextPage={hasMore}
      isLoading={loading}
      isError={false}
      fetchNextPage={onLoadMore}
      renderItem={(item) => renderItem(item)}
      className={className}
    />
  )
}

export default InfiniteScrollList
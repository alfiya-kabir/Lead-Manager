
import { UserCardSkeleton } from '@/components/ui'

export const CardListSkeleton = () => {
  return (
    <>
      {/* User Cards Skeleton */}
      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {Array(9).fill(0).map((_, index) => (
          <UserCardSkeleton key={index} />
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="flex items-center justify-between gap-1 mt-8">
        {/* Pagination Info Skeleton */}
        <div className="flex text-sm">
          <div className="h-4 w-32 bg-muted animate-pulse rounded"></div>
        </div>

        {/* Pagination Controls Skeleton */}
        <div className="flex items-center justify-end gap-1">
          <div className="w-8 h-8 bg-muted animate-pulse rounded"></div>
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="w-8 h-8 bg-muted animate-pulse rounded-full"></div>
          ))}
          <div className="w-8 h-8 bg-muted animate-pulse rounded"></div>
        </div>
      </div>
    </>
  )
}
import { cn } from "@/lib/utils"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200/70 dark:bg-gray-800/50",
        className
      )}
      {...props}
    />
  )
}

interface UserCardSkeletonProps {
  className?: string
}

function UserCardSkeleton({ className }: UserCardSkeletonProps) {
  return (
    <div className={cn("relative p-6 glass-border rounded-lg bg-card", className)}>
      {/* Action buttons skeleton */}
      <div className="absolute top-4 right-4 flex gap-2">
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-4" />
      </div>

      <div className="flex flex-col space-y-4 text-left">
        {/* Avatar + Name section */}
        <div className="grid grid-cols-[auto,1fr] gap-3 items-center">
          {/* Avatar skeleton */}
          <Skeleton className="w-14 h-14 rounded-full" />
          
          {/* Name and username skeleton */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>

        {/* Email section */}
        <div className="flex items-center gap-2">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="h-3 w-48" />
        </div>

        {/* Badge section */}
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="flex items-center justify-start gap-1">
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-3 w-12" />
          </div>
          <div className="flex items-center justify-start gap-1">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex items-center justify-start gap-1">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-10" />
          </div>
          <div className="flex items-center justify-start gap-1">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-14" />
          </div>
        </div>
      </div>
    </div>
  )
}

interface FormSkeletonProps {
  className?: string;
  fieldCount?: number;
}

function FormSkeleton({ className, fieldCount = 6 }: FormSkeletonProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {/* Form header skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>

      {/* Form fields skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: fieldCount }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>

      {/* Form actions skeleton */}
      <div className="flex justify-end gap-3 pt-6">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  )
}

function WorkflowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("h-full w-full flex flex-col gap-4 p-4 bg-background", className)}>
      {/* Search and Navigation Skeleton */}
      <div className="flex items-center justify-between gap-4 mb-2">
        <Skeleton className="h-10 w-64" /> {/* Name/Search */}
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>

      <div className="flex-1 flex gap-4">
        {/* Sidebar Skeleton */}
        <div className="w-1/4 h-full space-y-4">
          <Skeleton className="h-10 w-full" /> {/* Tab switcher */}
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </div>

        {/* Canvas Area Skeleton */}
        <div className="flex-1 h-full relative overflow-hidden rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
           {/* Visual elements to mimic nodes and connections */}
           <div className="absolute top-1/4 left-1/4">
             <Skeleton className="h-24 w-48 rounded-lg" />
           </div>
           <div className="absolute top-1/2 left-1/2">
             <Skeleton className="h-24 w-48 rounded-lg" />
           </div>
           <div className="absolute bottom-1/4 right-1/4">
             <Skeleton className="h-24 w-48 rounded-lg" />
           </div>
           
           {/* Controls skeleton */}
           <div className="absolute bottom-6 left-6 space-y-2">
             <Skeleton className="h-8 w-8" />
             <Skeleton className="h-8 w-8" />
             <Skeleton className="h-8 w-8" />
           </div>
        </div>
      </div>
    </div>
  )
}

export { Skeleton, UserCardSkeleton, FormSkeleton, WorkflowSkeleton }

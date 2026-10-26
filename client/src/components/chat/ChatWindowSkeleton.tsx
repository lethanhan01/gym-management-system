import { Skeleton } from '@/components/ui/feedback'

export function ChatWindowSkeleton() {
  return (
    <div className="space-y-4 py-6">
      <div className="flex items-start gap-3">
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 max-w-[60%]">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-14 w-64 rounded-2xl" />
        </div>
      </div>
      <div className="flex items-start justify-end gap-3">
        <div className="space-y-2 max-w-[60%] flex flex-col items-end">
          <Skeleton className="h-12 w-48 rounded-2xl" />
        </div>
      </div>
      <div className="flex items-start gap-3">
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 max-w-[60%]">
          <Skeleton className="h-20 w-72 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

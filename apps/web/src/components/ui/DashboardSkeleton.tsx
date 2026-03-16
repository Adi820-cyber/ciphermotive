import { Skeleton } from "./Skeleton"

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Skeleton className="h-[300px] md:col-span-4" />
        <Skeleton className="h-[300px] md:col-span-3" />
      </div>
      <Skeleton className="h-[400px] w-full" />
    </div>
  )
}

import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function RewardsLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="w-8 h-8" />
          <Skeleton className="h-9 w-64" />
        </div>

        {/* Stats Overview Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <Skeleton className="w-8 h-8 mx-auto mb-2" />
                <Skeleton className="h-8 w-16 mx-auto mb-2" />
                <Skeleton className="h-4 w-20 mx-auto" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Badges Section Skeleton */}
        <div className="mb-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 bg-gradient-to-br from-background/40 to-background/20 backdrop-blur-xl">
                <CardContent className="p-6 text-center">
                  <Skeleton className="w-16 h-16 mx-auto mb-3 rounded-full" />
                  <Skeleton className="h-6 w-24 mx-auto mb-2" />
                  <Skeleton className="h-4 w-32 mx-auto mb-3" />
                  <Skeleton className="h-6 w-16 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Challenges Section Skeleton */}
        <div>
          <Skeleton className="h-8 w-40 mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-12 h-12" />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-6 w-16 rounded" />
                      </div>
                      <Skeleton className="h-4 w-48 mb-3" />
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-2 flex-1" />
                        <Skeleton className="h-4 w-12" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-8 w-12 mb-1" />
                      <Skeleton className="h-3 w-8" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

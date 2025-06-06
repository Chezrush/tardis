import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      {/* Search Bar Skeleton */}
      <div className="fixed inset-x-0 top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50">
        <div className="flex items-center gap-3 p-4 pt-16">
          <Skeleton className="w-10 h-10 rounded-full" />
          <Skeleton className="flex-1 h-14 rounded-2xl" />
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 mt-20">
        {/* Suggested Searches Skeleton */}
        <div className="mb-12">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-0 bg-gradient-to-r from-background/60 to-background/30 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex items-center gap-2">
                        <Skeleton className="w-3 h-3 rounded-full" />
                        <div>
                          <Skeleton className="h-4 w-24 mb-1" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                      </div>
                      <Skeleton className="w-4 h-4" />
                      <div className="flex items-center gap-2">
                        <Skeleton className="w-3 h-3 rounded-full" />
                        <div>
                          <Skeleton className="h-4 w-24 mb-1" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                      </div>
                    </div>
                    <Skeleton className="h-4 w-12" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Frequent Stations Skeleton */}
        <div className="mb-12">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card
                key={i}
                className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg"
              >
                <CardContent className="p-0">
                  <div className="relative">
                    <Skeleton className="absolute top-0 left-0 w-1 h-full" />
                    <div className="p-6 pl-8">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-5 w-12 rounded" />
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <Skeleton className="w-3 h-3 rounded-full" />
                            <Skeleton className="h-4 w-20" />
                          </div>
                        </div>
                        <div className="text-right">
                          <Skeleton className="w-16 h-16 rounded-2xl" />
                          <Skeleton className="h-3 w-16 mt-1" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                            <Skeleton className="w-4 h-4" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Skeleton className="w-4 h-4" />
                            <Skeleton className="h-4 w-20" />
                          </div>
                        </div>
                        <Skeleton className="h-6 w-16 rounded" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Search Tips Skeleton */}
        <div className="text-center mt-16 mb-8">
          <Skeleton className="h-6 w-32 mx-auto mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-background/60 to-background/30 backdrop-blur-sm border border-border/50"
              >
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

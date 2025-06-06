import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function FriendsLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      {/* Header Skeleton */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border/50 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <div className="space-y-8">
          {/* Online Friends Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Skeleton className="w-3 h-3 rounded-full" />
              <Skeleton className="h-6 w-24" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Card
                  key={i}
                  className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl"
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Skeleton className="w-14 h-14 rounded-full" />
                        <Skeleton className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Skeleton className="h-5 w-24" />
                          <Skeleton className="w-2 h-2 rounded-full" />
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Skeleton className="w-3 h-3" />
                            <Skeleton className="h-4 w-12" />
                          </div>
                          <div className="flex items-center gap-1">
                            <Skeleton className="w-3 h-3" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Skeleton className="h-8 w-12 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Offline Friends Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Skeleton className="w-3 h-3 rounded-full" />
              <Skeleton className="h-6 w-24" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 1 }).map((_, i) => (
                <Card
                  key={i}
                  className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl"
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Skeleton className="w-14 h-14 rounded-full" />
                        <Skeleton className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full" />
                      </div>
                      <div className="flex-1">
                        <Skeleton className="h-5 w-24 mb-2" />
                        <Skeleton className="h-3 w-20 mb-2" />
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Skeleton className="w-3 h-3" />
                            <Skeleton className="h-4 w-12" />
                          </div>
                          <div className="flex items-center gap-1">
                            <Skeleton className="w-3 h-3" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Skeleton className="h-8 w-12 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MapPin, TrendingUp, UserMinus, UserPlus } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { useToast } from "@/hooks/use-toast"
import { AuthGuard } from "@/components/auth/auth-guard"

interface Friend {
  id: string
  username: string
  firstName: string
  lastName: string
  profilePicture?: string
  totalSearches: number
  totalDelayMinutes: number
  createdAt: string
  isFriend: boolean
  isOnline: boolean
  searches: any[]
}

function FriendDetailPageContent() {
  const params = useParams()
  const router = useRouter()
  const { t } = useI18nStore()
  const { toast } = useToast()
  const [friend, setFriend] = useState<Friend | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    const fetchFriend = async () => {
      try {
        const response = await fetch(`/api/friends/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setFriend(data)
        }
      } catch (error) {
        console.error("Error fetching friend:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (params.id) {
      fetchFriend()
    }
  }, [params.id])

  const handleFriendAction = async () => {
    if (!friend) return

    setIsUpdating(true)
    try {
      if (friend.isFriend) {
        // Remove friend
        const response = await fetch(`/api/friends/${friend.id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          setFriend((prev) => (prev ? { ...prev, isFriend: false } : null))
          toast({
            title: "Friend removed",
            description: `You are no longer friends with ${friend.username}`,
          })
        }
      } else {
        // Add friend
        const response = await fetch("/api/friends", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ friendId: friend.id }),
        })

        if (response.ok) {
          setFriend((prev) => (prev ? { ...prev, isFriend: true } : null))
          toast({
            title: "Friend added",
            description: `You are now friends with ${friend.username}`,
          })
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update friendship status",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!friend) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">User not found</h1>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    )
  }

  const averageDelay = friend.totalSearches > 0 ? Math.round(friend.totalDelayMinutes / friend.totalSearches) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border/50 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                {friend.firstName} {friend.lastName}
              </h1>
              <p className="text-muted-foreground">@{friend.username}</p>
            </div>
            <Button
              onClick={handleFriendAction}
              disabled={isUpdating}
              variant={friend.isFriend ? "outline" : "default"}
              className="gap-2"
            >
              {isUpdating ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : friend.isFriend ? (
                <>
                  <UserMinus className="w-4 h-4" />
                  Remove Friend
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Add Friend
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Profile Overview */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-center gap-6 mb-6">
                  <div className="relative">
                    <Avatar className="w-24 h-24 ring-4 ring-background shadow-xl">
                      <AvatarImage src={friend.profilePicture || "/placeholder.svg"} alt={friend.username} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-bold text-2xl">
                        {friend.firstName[0]}
                        {friend.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-background ${
                        friend.isOnline ? "bg-green-500" : "bg-gray-400"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">
                      {friend.firstName} {friend.lastName}
                    </h2>
                    <p className="text-muted-foreground text-lg">@{friend.username}</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Member since {new Date(friend.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{friend.totalSearches}</div>
                    <p className="text-sm text-muted-foreground">Total Searches</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">{averageDelay}</div>
                    <p className="text-sm text-muted-foreground">Avg Delay ({t("minutes")})</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">{friend.totalDelayMinutes}</div>
                    <p className="text-sm text-muted-foreground">Total Delay ({t("minutes")})</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Searches */}
          {friend.isFriend && friend.searches.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5" />
                    Recent Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {friend.searches.slice(0, 5).map((search, index) => (
                      <div key={search.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <MapPin className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {search.fromStation.name} → {search.toStation.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(search.searchedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary">{search.predictedDelay}m delay</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Privacy Message for Non-Friends */}
          {!friend.isFriend && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
                <CardContent className="p-8 text-center">
                  <div className="text-4xl mb-4">🔒</div>
                  <h3 className="text-xl font-bold mb-2">Private Profile</h3>
                  <p className="text-muted-foreground">
                    Add {friend.firstName} as a friend to see their recent searches and detailed stats.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function FriendDetailPage() {
  return (
    <AuthGuard requireAuth={true}>
      <FriendDetailPageContent />
    </AuthGuard>
  )
}

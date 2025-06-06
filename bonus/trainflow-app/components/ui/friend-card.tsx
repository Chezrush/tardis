"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { motion } from "framer-motion"

interface Friend {
  id: string
  username: string
  avatar?: string
  delayStats: {
    averageDelay: number
    totalTrips: number
  }
}

interface FriendCardProps {
  friend: Friend
  onClick?: () => void
}

export function FriendCard({ friend, onClick }: FriendCardProps) {
  const { t } = useI18nStore()

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={friend.avatar || "/placeholder.svg"} alt={friend.username} />
              <AvatarFallback>{friend.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">{friend.username}</h3>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>
                    {friend.delayStats.averageDelay} {t("minutes")}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{friend.delayStats.totalTrips} trips</span>
                </div>
              </div>
            </div>
            <Badge variant="secondary">{friend.delayStats.averageDelay < 3 ? "On Time" : "Delayed"}</Badge>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Clock, MapPin, UserPlus, Loader2 } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

interface Friend {
  id: string
  username: string
  profilePicture?: string | null
  firstName?: string
  lastName?: string
  totalSearches: number
  totalDelayMinutes: number
}

interface FriendCardModernProps {
  friend: Friend
  onClick?: () => void
  index?: number
}

export function FriendCardModern({ friend, onClick, index = 0 }: FriendCardModernProps) {
  const { t } = useI18nStore()
  const [isSending, setIsSending] = useState(false)

  const averageDelay =
    friend.totalSearches > 0 ? Math.round(friend.totalDelayMinutes / friend.totalSearches) : 0

  const handleAddFriend = async () => {
    setIsSending(true)
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ friendId: "tatataatat" }), // ✅ Utilise bien friendId ici
      })

      const data = await res.json()

      if (!res.ok) {
        console.error("Erreur lors de l'ajout :", data?.error || res.statusText)
        alert("Erreur : " + (data?.error || "Impossible d'ajouter cet ami."))
      } else {
        alert("Demande d'ami envoyée avec succès ✅")
      }
    } catch (error) {
      console.error("Erreur réseau :", error)
      alert("Une erreur est survenue lors de la demande d'ami.")
    } finally {
      setIsSending(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        type: "spring",
        stiffness: 100,
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="cursor-pointer overflow-hidden border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl hover:shadow-lg transition-all duration-300"
        onClick={onClick}
      >
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <Avatar className="w-14 h-14 ring-2 ring-background shadow-lg">
              <AvatarImage src={friend.profilePicture || "/placeholder.svg"} alt={friend.username} />
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold">
                {friend.username?.slice(0, 2)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <h3 className="font-bold text-lg mb-1">
                {friend.firstName} {friend.lastName}{" "}
                <span className="text-muted-foreground">({friend.username})</span>
              </h3>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{averageDelay} {t("minutes")}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{friend.totalSearches} {t("searches")}</span>
                </div>
              </div>

{/*              <Button
                onClick={handleAddFriend}
                size="sm"
                className="gap-2 mt-1"
                disabled={isSending}
              >
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                {isSending ? t("sending") : t("add-friend") || "Ajouter"}
              </Button>*/}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

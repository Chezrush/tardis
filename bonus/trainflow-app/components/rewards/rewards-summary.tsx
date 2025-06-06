"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useRewardsStore } from "@/lib/stores/rewards-store"
import { Trophy, Star, Target } from "lucide-react"
import { motion } from "framer-motion"

export function RewardsSummary() {
  const { totalPoints, getCompletedChallenges, getUnlockedBadges, getProgressToNextBadge, badges } = useRewardsStore()

  const completedChallenges = getCompletedChallenges()
  const unlockedBadges = getUnlockedBadges()
  const progressToNextBadge = getProgressToNextBadge()
  const nextBadge = badges.find((b) => !b.unlockedAt && completedChallenges.length < b.requiredChallenges)

  return (
    <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-yellow-500/10 mb-2 mx-auto">
              <Star className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="text-xl font-bold">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">Points</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-green-500/10 mb-2 mx-auto">
              <Target className="w-6 h-6 text-green-500" />
            </div>
            <div className="text-xl font-bold">{completedChallenges.length}</div>
            <p className="text-xs text-muted-foreground">Challenges</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-purple-500/10 mb-2 mx-auto">
              <Trophy className="w-6 h-6 text-purple-500" />
            </div>
            <div className="text-xl font-bold">{unlockedBadges.length}</div>
            <p className="text-xs text-muted-foreground">Badges</p>
          </div>
        </div>

        {/* Latest Badges */}
        {unlockedBadges.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3">Latest Badges</h4>
            <div className="flex gap-2 flex-wrap">
              {unlockedBadges.slice(-3).map((badge, index) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-2 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-2"
                >
                  <span className="text-lg">{badge.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{badge.name}</p>
                    <Badge variant="secondary" className="text-xs">
                      {badge.rarity}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Next Badge Progress */}
        {nextBadge && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">Next Badge</h4>
              <span className="text-sm text-muted-foreground">
                {completedChallenges.length}/{nextBadge.requiredChallenges}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{nextBadge.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">{nextBadge.name}</p>
                <Progress value={progressToNextBadge} className="h-2" />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

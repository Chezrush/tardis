"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useRewardsStore } from "@/lib/stores/rewards-store"
import { Trophy, Star, Target, Gift } from "lucide-react"
import { cn } from "@/lib/utils"

export default function RewardsPage() {
  const {
    challenges,
    badges,
    totalPoints,
    getCompletedChallenges,
    getActiveChallenges,
    getUnlockedBadges,
    getProgressToNextBadge,
  } = useRewardsStore()

  const completedChallenges = getCompletedChallenges()
  const activeChallenges = getActiveChallenges()
  const unlockedBadges = getUnlockedBadges()
  const progressToNextBadge = getProgressToNextBadge()

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "from-gray-400 to-gray-600"
      case "rare":
        return "from-blue-400 to-blue-600"
      case "epic":
        return "from-purple-400 to-purple-600"
      case "legendary":
        return "from-yellow-400 to-yellow-600"
      default:
        return "from-gray-400 to-gray-600"
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "search":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "social":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      case "timing":
        return "bg-purple-500/10 text-purple-700 dark:text-purple-400"
      case "exploration":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      <div className="container mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="flex items-center gap-3 mb-8">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h1 className="text-3xl font-bold">Rewards & Achievements</h1>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <div className="text-2xl font-bold">{totalPoints}</div>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <div className="text-2xl font-bold">{completedChallenges.length}</div>
                <p className="text-sm text-muted-foreground">Challenges Complete</p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <Gift className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <div className="text-2xl font-bold">{unlockedBadges.length}</div>
                <p className="text-sm text-muted-foreground">Badges Earned</p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <Trophy className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <div className="text-2xl font-bold">{Math.round(progressToNextBadge)}%</div>
                <p className="text-sm text-muted-foreground">Next Badge</p>
              </CardContent>
            </Card>
          </div>

          {/* Badges Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-8"
          >
            <h2 className="text-2xl font-bold mb-6">Badges</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {badges.map((badge, index) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <Card
                    className={cn(
                      "border-0 backdrop-blur-xl transition-all duration-300",
                      badge.unlockedAt
                        ? `bg-gradient-to-br ${getRarityColor(badge.rarity)} shadow-lg`
                        : "bg-gradient-to-br from-background/40 to-background/20 opacity-50",
                    )}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="text-4xl mb-3">{badge.icon}</div>
                      <h3 className={cn("font-bold mb-2", badge.unlockedAt ? "text-white" : "text-muted-foreground")}>
                        {badge.name}
                      </h3>
                      <p className={cn("text-sm", badge.unlockedAt ? "text-white/80" : "text-muted-foreground")}>
                        {badge.description}
                      </p>
                      {badge.unlockedAt && (
                        <Badge variant="secondary" className="mt-3">
                          {badge.rarity}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Active Challenges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-8"
          >
            <h2 className="text-2xl font-bold mb-6">Active Challenges</h2>
            <div className="space-y-4">
              {activeChallenges.map((challenge, index) => (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{challenge.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-lg">{challenge.title}</h3>
                            <Badge className={getCategoryColor(challenge.category)}>{challenge.category}</Badge>
                          </div>
                          <p className="text-muted-foreground mb-3">{challenge.description}</p>
                          <div className="flex items-center gap-3">
                            <Progress value={(challenge.progress / challenge.target) * 100} className="flex-1" />
                            <span className="text-sm font-medium">
                              {challenge.progress}/{challenge.target}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-yellow-500">{challenge.points}</div>
                          <p className="text-xs text-muted-foreground">points</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Completed Challenges */}
          {completedChallenges.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold mb-6">Completed Challenges</h2>
              <div className="space-y-4">
                {completedChallenges.map((challenge, index) => (
                  <motion.div
                    key={challenge.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                  >
                    <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-xl border-green-500/20">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="text-3xl">{challenge.icon}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-bold text-lg">{challenge.title}</h3>
                              <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">Completed</Badge>
                            </div>
                            <p className="text-muted-foreground">{challenge.description}</p>
                            {challenge.completedAt && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Completed on {challenge.completedAt}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-500">✓</div>
                            <p className="text-sm text-green-600 dark:text-green-400">+{challenge.points} pts</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

"use client"

import { useEffect } from "react"
import { useRewardsStore } from "@/lib/stores/rewards-store"
import { toast } from "sonner"

export function useChallengeTracker() {
  const {
    initializeChallenges,
    updateChallenge,
    completeChallenge,
    updateUserStats,
    userStats,
    getCompletedChallenges,
    getUnlockedBadges,
  } = useRewardsStore()

  useEffect(() => {
    initializeChallenges()
  }, [initializeChallenges])

  const trackSearch = (fromStation: string, toStation: string, predictedDelay: number) => {
    const now = new Date()
    const hour = now.getHours()
    const isWeekend = now.getDay() === 0 || now.getDay() === 6

    // Update user stats
    const newStats = {
      totalSearches: userStats.totalSearches + 1,
      fastestJourney: Math.min(userStats.fastestJourney, predictedDelay),
      stationsVisited: Array.from(new Set([...userStats.stationsVisited, fromStation, toStation])),
      searchesUnder5Min: predictedDelay < 5 ? userStats.searchesUnder5Min + 1 : userStats.searchesUnder5Min,
      earlyMorningSearches: hour < 7 ? userStats.earlyMorningSearches + 1 : userStats.earlyMorningSearches,
      lateNightSearches: hour >= 22 ? userStats.lateNightSearches + 1 : userStats.lateNightSearches,
      weekendSearches: isWeekend ? userStats.weekendSearches + 1 : userStats.weekendSearches,
    }

    updateUserStats(newStats)

    // Track challenges
    updateChallenge("first_search", newStats.totalSearches)
    updateChallenge("delay_predictor", newStats.totalSearches)
    updateChallenge("station_explorer", newStats.stationsVisited.length)
    updateChallenge("early_bird", newStats.earlyMorningSearches)
    updateChallenge("night_owl", newStats.lateNightSearches)
    updateChallenge("weekend_warrior", newStats.weekendSearches)

    if (predictedDelay < 5) {
      updateChallenge("quick_journey", 1)
      updateChallenge("speed_demon_pro", newStats.searchesUnder5Min)

      // Show achievement toast for quick journey
      if (newStats.searchesUnder5Min === 1) {
        toast.success("🎉 Challenge Complete!", {
          description: "You found a journey under 5 minutes!",
        })
      }
    }
  }

  const trackFriendAdded = () => {
    const newFriendCount = userStats.totalFriends + 1
    updateUserStats({ totalFriends: newFriendCount })
    updateChallenge("add_friend", newFriendCount)
    updateChallenge("social_butterfly", newFriendCount)

    toast.success("🎉 Challenge Progress!", {
      description: `Friend added! (${newFriendCount}/5 for Social Butterfly)`,
    })
  }

  const showChallengeComplete = (challengeTitle: string, points: number) => {
    toast.success("🏆 Challenge Complete!", {
      description: `${challengeTitle} - ${points} points earned!`,
      duration: 5000,
    })
  }

  const showBadgeUnlocked = (badgeName: string) => {
    toast.success("🎖️ Badge Unlocked!", {
      description: `You earned the ${badgeName} badge!`,
      duration: 5000,
    })
  }

  return {
    trackSearch,
    trackFriendAdded,
    showChallengeComplete,
    showBadgeUnlocked,
    completedChallenges: getCompletedChallenges(),
    unlockedBadges: getUnlockedBadges(),
  }
}

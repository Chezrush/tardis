import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ChallengeType =
  | "first_search"
  | "add_friend"
  | "quick_journey"
  | "early_bird"
  | "night_owl"
  | "weekend_warrior"
  | "station_explorer"
  | "delay_predictor"
  | "social_butterfly"
  | "speed_demon"

export interface Challenge {
  id: string
  type: ChallengeType
  title: string
  description: string
  icon: string
  progress: number
  target: number
  completed: boolean
  completedAt?: Date
  points: number
  category: "search" | "social" | "timing" | "exploration"
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: Date
  requiredChallenges: number
  rarity: "common" | "rare" | "epic" | "legendary"
}

export interface UserStats {
  totalSearches: number
  totalFriends: number
  fastestJourney: number
  stationsVisited: string[]
  searchesUnder5Min: number
  earlyMorningSearches: number
  lateNightSearches: number
  weekendSearches: number
}

interface RewardsStore {
  challenges: Challenge[]
  badges: Badge[]
  userStats: UserStats
  totalPoints: number

  // Actions
  initializeChallenges: () => void
  updateChallenge: (challengeId: string, progress: number) => void
  completeChallenge: (challengeId: string) => void
  checkAndUnlockBadges: () => void
  updateUserStats: (stats: Partial<UserStats>) => void

  // Getters
  getCompletedChallenges: () => Challenge[]
  getActiveChallenges: () => Challenge[]
  getUnlockedBadges: () => Badge[]
  getProgressToNextBadge: () => number
}

const defaultChallenges: Omit<Challenge, "progress" | "completed" | "completedAt">[] = [
  {
    id: "first_search",
    type: "first_search",
    title: "First Journey",
    description: "Make your first train search",
    icon: "🚂",
    target: 1,
    points: 100,
    category: "search",
  },
  {
    id: "add_friend",
    type: "add_friend",
    title: "Social Traveler",
    description: "Add your first friend",
    icon: "👥",
    target: 1,
    points: 150,
    category: "social",
  },
  {
    id: "quick_journey",
    type: "quick_journey",
    title: "Speed Demon",
    description: "Find a journey under 5 minutes",
    icon: "⚡",
    target: 1,
    points: 200,
    category: "timing",
  },
  {
    id: "early_bird",
    type: "early_bird",
    title: "Early Bird",
    description: "Search for trains before 7 AM",
    icon: "🌅",
    target: 3,
    points: 150,
    category: "timing",
  },
  {
    id: "night_owl",
    type: "night_owl",
    title: "Night Owl",
    description: "Search for trains after 10 PM",
    icon: "🦉",
    target: 3,
    points: 150,
    category: "timing",
  },
  {
    id: "weekend_warrior",
    type: "weekend_warrior",
    title: "Weekend Warrior",
    description: "Make 5 searches on weekends",
    icon: "🎉",
    target: 5,
    points: 200,
    category: "timing",
  },
  {
    id: "station_explorer",
    type: "station_explorer",
    title: "Station Explorer",
    description: "Visit 10 different stations",
    icon: "🗺️",
    target: 10,
    points: 300,
    category: "exploration",
  },
  {
    id: "delay_predictor",
    type: "delay_predictor",
    title: "Delay Predictor",
    description: "Make 20 successful searches",
    icon: "🔮",
    target: 20,
    points: 400,
    category: "search",
  },
  {
    id: "social_butterfly",
    type: "social_butterfly",
    title: "Social Butterfly",
    description: "Add 5 friends",
    icon: "🦋",
    target: 5,
    points: 500,
    category: "social",
  },
  {
    id: "speed_demon_pro",
    type: "speed_demon",
    title: "Speed Demon Pro",
    description: "Find 10 journeys under 5 minutes",
    icon: "🏎️",
    target: 10,
    points: 600,
    category: "timing",
  },
]

const defaultBadges: Badge[] = [
  {
    id: "bronze_explorer",
    name: "Bronze Explorer",
    description: "Complete 3 challenges",
    icon: "🥉",
    requiredChallenges: 3,
    rarity: "common",
  },
  {
    id: "silver_traveler",
    name: "Silver Traveler",
    description: "Complete 5 challenges",
    icon: "🥈",
    requiredChallenges: 5,
    rarity: "rare",
  },
  {
    id: "gold_navigator",
    name: "Gold Navigator",
    description: "Complete 7 challenges",
    icon: "🥇",
    requiredChallenges: 7,
    rarity: "epic",
  },
  {
    id: "platinum_master",
    name: "Platinum Master",
    description: "Complete all 10 challenges",
    icon: "💎",
    requiredChallenges: 10,
    rarity: "legendary",
  },
]

export const useRewardsStore = create<RewardsStore>()(
  persist(
    (set, get) => ({
      challenges: [],
      badges: defaultBadges,
      userStats: {
        totalSearches: 0,
        totalFriends: 0,
        fastestJourney: Number.POSITIVE_INFINITY,
        stationsVisited: [],
        searchesUnder5Min: 0,
        earlyMorningSearches: 0,
        lateNightSearches: 0,
        weekendSearches: 0,
      },
      totalPoints: 0,

      initializeChallenges: () => {
        const existingChallenges = get().challenges
        if (existingChallenges.length === 0) {
          const initializedChallenges = defaultChallenges.map((challenge) => ({
            ...challenge,
            progress: 0,
            completed: false,
          }))
          set({ challenges: initializedChallenges })
        }
      },

      updateChallenge: (challengeId: string, progress: number) => {
        set((state) => ({
          challenges: state.challenges.map((challenge) => {
            if (challenge.id === challengeId) {
              const newProgress = Math.min(progress, challenge.target)
              const completed = newProgress >= challenge.target && !challenge.completed

              return {
                ...challenge,
                progress: newProgress,
                completed: completed || challenge.completed,
                completedAt: completed ? new Date() : challenge.completedAt,
              }
            }
            return challenge
          }),
        }))

        // Check for newly completed challenges and update points
        const updatedState = get()
        const newlyCompleted = updatedState.challenges.find(
          (c) =>
            c.id === challengeId && c.completed && !get().challenges.find((old) => old.id === challengeId)?.completed,
        )

        if (newlyCompleted) {
          set((state) => ({
            totalPoints: state.totalPoints + newlyCompleted.points,
          }))
          get().checkAndUnlockBadges()
        }
      },

      completeChallenge: (challengeId: string) => {
        const challenge = get().challenges.find((c) => c.id === challengeId)
        if (challenge && !challenge.completed) {
          get().updateChallenge(challengeId, challenge.target)
        }
      },

      checkAndUnlockBadges: () => {
        const completedCount = get().getCompletedChallenges().length

        set((state) => ({
          badges: state.badges.map((badge) => {
            if (completedCount >= badge.requiredChallenges && !badge.unlockedAt) {
              return {
                ...badge,
                unlockedAt: new Date(),
              }
            }
            return badge
          }),
        }))
      },

      updateUserStats: (newStats: Partial<UserStats>) => {
        set((state) => ({
          userStats: { ...state.userStats, ...newStats },
        }))
      },

      getCompletedChallenges: () => {
        return get().challenges.filter((c) => c.completed)
      },

      getActiveChallenges: () => {
        return get().challenges.filter((c) => !c.completed)
      },

      getUnlockedBadges: () => {
        return get().badges.filter((b) => b.unlockedAt)
      },

      getProgressToNextBadge: () => {
        const completedCount = get().getCompletedChallenges().length
        const nextBadge = get().badges.find((b) => !b.unlockedAt && completedCount < b.requiredChallenges)

        if (nextBadge) {
          return (completedCount / nextBadge.requiredChallenges) * 100
        }
        return 100
      },
    }),
    {
      name: "rewards-storage",
    },
  ),
)

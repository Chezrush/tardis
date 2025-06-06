import { create } from "zustand"
import { persist } from "zustand/middleware"
import { upfetch, authUpfetch } from "@/lib/upfetch"

interface Station {
  id: string
  name: string
  delayScore: number
  averageDelay: number
  line: string
  lineColor: string
  latitude?: number
  longitude?: number
}

interface Search {
  id: string
  fromStation: Station
  toStation: Station
  predictedDelay: number
  actualDelay?: number
  searchedAt: string
}

interface Friend {
  id: string
  username: string
  firstName: string
  lastName: string
  profilePicture?: string
  isOnline: boolean
  totalSearches: number
  totalDelayMinutes: number
  friendshipStatus: "pending" | "accepted" | "blocked"
}

interface SuggestedSearch {
  id: string
  from: Pick<Station, "id" | "name" | "lineColor">
  to: Pick<Station, "id" | "name" | "lineColor">
  popularity: number
}

interface AppStore {
  searchQuery: string
  searchResults: Station[] | Friend[]
  recentSearches: Search[]
  isSearching: boolean
  suggestedSearches: SuggestedSearch[]
  setSearchQuery: (query: string) => void
  setSearchResults: (results: Station[] | Friend[]) => void
  addRecentSearch: (search: Search) => void
  setSearching: (searching: boolean) => void
  fetchStations: (query?: string) => Promise<void>

  users: Friend[]
  fetchUsers: (query?: string) => Promise<void>

  friends: Friend[]
  friendRequests: Friend[]
  setFriends: (friends: Friend[]) => void
  setFriendRequests: (requests: Friend[]) => void
  addFriend: (friend: Friend) => void
  removeFriend: (friendId: string) => void
  fetchFriends: () => Promise<void>

  showTutorial: boolean
  tutorialStep: number
  setShowTutorial: (show: boolean) => void
  setTutorialStep: (step: number) => void
  completeTutorial: () => void

  stations: Station[]
  setStations: (stations: Station[]) => void
}

const mockSuggestedSearches: SuggestedSearch[] = [
  {
    id: "1",
    from: { id: "1", name: "Paris ", lineColor: "#ff6b6b" },
    to: { id: "2", name: "Airport Terminal", lineColor: "#4ecdc4" },
    popularity: 95,
  },
  {
    id: "2",
    from: { id: "3", name: "Downtown Hub", lineColor: "#45b7d1" },
    to: { id: "4", name: "Business District", lineColor: "#96ceb4" },
    popularity: 87,
  },
  {
    id: "3",
    from: { id: "5", name: "University Campus", lineColor: "#feca57" },
    to: { id: "1", name: "Central Station", lineColor: "#ff6b6b" },
    popularity: 76,
  },
]

const mockStations: Station[] = [
  {
    id: "1",
    name: "Central Station",
    delayScore: 85,
    averageDelay: 3,
    line: "Main Line",
    lineColor: "#ff6b6b",
    latitude: 40.7128,
    longitude: -74.006,
  },
  {
    id: "2",
    name: "Airport Terminal",
    delayScore: 92,
    averageDelay: 2,
    line: "Express Line",
    lineColor: "#4ecdc4",
    latitude: 40.6892,
    longitude: -74.1745,
  },
  {
    id: "3",
    name: "Downtown Hub",
    delayScore: 78,
    averageDelay: 5,
    line: "Metro Line",
    lineColor: "#45b7d1",
    latitude: 40.7589,
    longitude: -73.9851,
  },
  {
    id: "4",
    name: "Business District",
    delayScore: 88,
    averageDelay: 4,
    line: "Business Line",
    lineColor: "#96ceb4",
    latitude: 40.7505,
    longitude: -73.9934,
  },
]

const mockUsers: Friend[] = [
  {
    id: "1",
    username: "mockuser1",
    firstName: "Mock",
    lastName: "User",
    profilePicture: undefined,
    isOnline: false,
    totalSearches: 12,
    totalDelayMinutes: 120,
    friendshipStatus: "accepted",
  },
  {
    id: "2",
    username: "jdoe",
    firstName: "John",
    lastName: "Doe",
    profilePicture: undefined,
    isOnline: true,
    totalSearches: 34,
    totalDelayMinutes: 80,
    friendshipStatus: "pending",
  },
]

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Search state
      searchQuery: "",
      searchResults: [],
      recentSearches: [],
      isSearching: false,
      suggestedSearches: mockSuggestedSearches,
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSearchResults: (results) => set({ searchResults: results }),
      addRecentSearch: (search) => {
        const updated = [
          search,
          ...get().recentSearches.filter((s) => s.id !== search.id),
        ].slice(0, 10)
        set({ recentSearches: updated })
      },
      setSearching: (searching) => set({ isSearching: searching }),

      fetchStations: async (query) => {
        set({ isSearching: true })
        try {
          const stations: Station[] = await upfetch("/api/stations", {
            params: query ? { q: query } : undefined,
          })

          if (query) {
            set({ searchResults: stations })
          } else {
            set({ stations })
          }
        } catch (error) {
          console.error("Error fetching stations:", error)
          const fallback = query
            ? mockStations.filter((station) =>
                `${station.name}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
            : mockStations
          query
            ? set({ searchResults: fallback })
            : set({ stations: fallback })
        } finally {
          set({ isSearching: false })
        }
      },

      // Users search (like stations)
      users: [],
      fetchUsers: async (query) => {
        set({ isSearching: true })
        try {
          const users: Friend[] = await authUpfetch("/api/friends/search", {
            params: query ? { q: query } : undefined,
          })
          set({ searchResults: users })
        } catch (error) {
          console.error("Error fetching users:", error)
          const fallback = query
            ? mockUsers.filter((user) =>
                `${user.firstName} ${user.lastName} ${user.username}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
            : mockUsers
          set({ searchResults: fallback })
        } finally {
          set({ isSearching: false })
        }
      },

      // Friends state
      friends: [],
      friendRequests: [],
      setFriends: (friends) => set({ friends }),
      setFriendRequests: (requests) => set({ friendRequests: requests }),
      addFriend: (friend) => {
        set({ friends: [...get().friends, friend] })
      },
      removeFriend: (friendId) => {
        set({ friends: get().friends.filter((f) => f.id !== friendId) })
      },
      fetchFriends: async () => {
        try {
          const friends: Friend[] = await authUpfetch("/api/friends")
          set({ friends })
        } catch (error) {
          console.error("Error fetching friends:", error)
        }
      },

      // UI state
      showTutorial: false,
      tutorialStep: 0,
      setShowTutorial: (show) => set({ showTutorial: show }),
      setTutorialStep: (step) => set({ tutorialStep: step }),
      completeTutorial: () => set({ showTutorial: false, tutorialStep: 0 }),

      // Station cache
      stations: mockStations,
      setStations: (stations) => set({ stations }),
    }),
    {
      name: "app-storage",
      partialize: (state) => ({
        recentSearches: state.recentSearches,
        showTutorial: state.showTutorial,
        tutorialStep: state.tutorialStep,
        stations: state.stations,
      }),
    },
  ),
)

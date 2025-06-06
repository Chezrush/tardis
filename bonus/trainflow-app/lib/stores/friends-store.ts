// /lib/stores/friends-store.ts - Version améliorée
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
    id: string
    username: string
    firstName: string
    lastName: string
    profilePicture?: string
    totalSearches: number
    totalDelayMinutes: number
    isOnline?: boolean
}

interface FriendsStore {
    friends: User[]
    friendRequests: User[]
    sentRequests: User[]
    isLoading: boolean
    error: string | null
    lastUpdated: number | null

    // Actions
    setFriends: (friends: User[]) => void
    setFriendRequests: (requests: User[]) => void
    setSentRequests: (requests: User[]) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    clearError: () => void

    // Actions pour gérer les demandes
    addFriend: (friend: User) => void
    removeFriend: (userId: string) => void
    removeFriendRequest: (userId: string) => void
    addSentRequest: (user: User) => void
    removeSentRequest: (userId: string) => void

    // Action pour charger toutes les données
    loadFriendsData: (force?: boolean) => Promise<void>

    // Actions pour les demandes d'amis
    sendFriendRequest: (userId: string) => Promise<boolean>
    acceptFriendRequest: (userId: string) => Promise<boolean>
    rejectFriendRequest: (userId: string) => Promise<boolean>

    // Actions de recherche
    searchFriends: (query: string) => User[]

    // Reset store
    reset: () => void
}

const initialState = {
    friends: [],
    friendRequests: [],
    sentRequests: [],
    isLoading: false,
    error: null,
    lastUpdated: null,
}

export const useFriendsStore = create<FriendsStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            setFriends: (friends) => set({ friends, lastUpdated: Date.now() }),
            setFriendRequests: (friendRequests) => set({ friendRequests, lastUpdated: Date.now() }),
            setSentRequests: (sentRequests) => set({ sentRequests, lastUpdated: Date.now() }),
            setLoading: (isLoading) => set({ isLoading }),
            setError: (error) => set({ error }),
            clearError: () => set({ error: null }),

            addFriend: (friend) => set((state) => ({
                friends: [...state.friends.filter(f => f.id !== friend.id), friend],
                lastUpdated: Date.now()
            })),

            removeFriend: (userId) => set((state) => ({
                friends: state.friends.filter(f => f.id !== userId),
                lastUpdated: Date.now()
            })),

            removeFriendRequest: (userId) => set((state) => ({
                friendRequests: state.friendRequests.filter(req => req.id !== userId),
                lastUpdated: Date.now()
            })),

            addSentRequest: (user) => set((state) => ({
                sentRequests: [...state.sentRequests.filter(r => r.id !== user.id), user],
                lastUpdated: Date.now()
            })),

            removeSentRequest: (userId) => set((state) => ({
                sentRequests: state.sentRequests.filter(req => req.id !== userId),
                lastUpdated: Date.now()
            })),

            searchFriends: (query: string) => {
                const { friends } = get()
                if (!query.trim()) return friends

                const searchTerm = query.toLowerCase()
                return friends.filter((friend) =>
                    friend.username.toLowerCase().includes(searchTerm) ||
                    friend.firstName.toLowerCase().includes(searchTerm) ||
                    friend.lastName.toLowerCase().includes(searchTerm)
                )
            },

            loadFriendsData: async (force = false) => {
                const { setLoading, setError, setFriends, setFriendRequests, setSentRequests, lastUpdated } = get()

                // Éviter les rechargements trop fréquents (cache de 30 secondes)
                if (!force && lastUpdated && Date.now() - lastUpdated < 30000) {
                    return
                }

                setLoading(true)
                setError(null)

                try {
                    const response = await fetch('/api/friends', {
                        headers: {
                            'Cache-Control': 'no-cache',
                        },
                    })

                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}: Failed to fetch friends data`)
                    }

                    const data = await response.json()

                    setFriends(data.friends || [])
                    setFriendRequests(data.friendRequests || [])
                    setSentRequests(data.sentRequests || [])
                } catch (error) {
                    console.error('Error loading friends data:', error)
                    setError(error instanceof Error ? error.message : 'Unknown error occurred')
                } finally {
                    setLoading(false)
                }
            },

            sendFriendRequest: async (userId: string) => {
                const { setError, clearError, loadFriendsData } = get()
                clearError()

                try {
                    const response = await fetch('/api/friends/request', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ userId }),
                    })

                    if (!response.ok) {
                        const errorData = await response.json()
                        throw new Error(errorData.error || 'Failed to send friend request')
                    }

                    // Recharger les données pour synchroniser
                    await loadFriendsData(true)
                    return true
                } catch (error) {
                    console.error('Error sending friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to send friend request')
                    return false
                }
            },

            acceptFriendRequest: async (userId: string) => {
                const { setError, clearError, loadFriendsData } = get()
                clearError()

                try {
                    const response = await fetch('/api/friends/accept', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ userId }),
                    })

                    if (!response.ok) {
                        const errorData = await response.json()
                        throw new Error(errorData.error || 'Failed to accept friend request')
                    }

                    // Recharger toutes les données pour être sûr de la synchronisation
                    await loadFriendsData(true)
                    return true
                } catch (error) {
                    console.error('Error accepting friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to accept friend request')
                    return false
                }
            },

            rejectFriendRequest: async (userId: string) => {
                const { setError, clearError, removeFriendRequest } = get()
                clearError()

                try {
                    const response = await fetch('/api/friends/reject', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ userId }),
                    })

                    if (!response.ok) {
                        const errorData = await response.json()
                        throw new Error(errorData.error || 'Failed to reject friend request')
                    }

                    // Mise à jour optimiste pour la réactivité
                    removeFriendRequest(userId)
                    return true
                } catch (error) {
                    console.error('Error rejecting friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to reject friend request')
                    // Recharger en cas d'erreur pour revenir à l'état cohérent
                    get().loadFriendsData(true)
                    return false
                }
            },

            reset: () => set(initialState),
        }),
        {
            name: 'friends-storage',
            partialize: (state) => ({
                friends: state.friends,
                friendRequests: state.friendRequests,
                sentRequests: state.sentRequests,
                lastUpdated: state.lastUpdated,
            }),
            // Éviter la persistance si les données sont obsolètes (> 5 minutes)
            migrate: (persistedState: any, version) => {
                if (persistedState.lastUpdated && Date.now() - persistedState.lastUpdated > 300000) {
                    return initialState
                }
                return persistedState
            },
        }
    )
)
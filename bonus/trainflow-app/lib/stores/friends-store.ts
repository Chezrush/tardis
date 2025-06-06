// /lib/stores/friends-store.ts - Store dédié aux amis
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

    // Actions
    setFriends: (friends: User[]) => void
    setFriendRequests: (requests: User[]) => void
    setSentRequests: (requests: User[]) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void

    // Actions pour gérer les demandes
    addFriend: (friend: User) => void
    removeFriendRequest: (userId: string) => void
    addSentRequest: (user: User) => void
    removeSentRequest: (userId: string) => void

    // Action pour charger toutes les données
    loadFriendsData: () => Promise<void>

    // Actions pour les demandes d'amis
    sendFriendRequest: (userId: string) => Promise<boolean>
    acceptFriendRequest: (userId: string) => Promise<boolean>
    rejectFriendRequest: (userId: string) => Promise<boolean>
}

export const useFriendsStore = create<FriendsStore>()(
    persist(
        (set, get) => ({
            friends: [],
            friendRequests: [],
            sentRequests: [],
            isLoading: false,
            error: null,

            setFriends: (friends) => set({ friends }),
            setFriendRequests: (friendRequests) => set({ friendRequests }),
            setSentRequests: (sentRequests) => set({ sentRequests }),
            setLoading: (isLoading) => set({ isLoading }),
            setError: (error) => set({ error }),

            addFriend: (friend) => set((state) => ({
                friends: [...state.friends, friend]
            })),

            removeFriendRequest: (userId) => set((state) => ({
                friendRequests: state.friendRequests.filter(req => req.id !== userId)
            })),

            addSentRequest: (user) => set((state) => ({
                sentRequests: [...state.sentRequests, user]
            })),

            removeSentRequest: (userId) => set((state) => ({
                sentRequests: state.sentRequests.filter(req => req.id !== userId)
            })),

            loadFriendsData: async () => {
                const { setLoading, setError, setFriends, setFriendRequests, setSentRequests } = get()

                setLoading(true)
                setError(null)

                try {
                    const response = await fetch('/api/friends')

                    if (!response.ok) {
                        throw new Error('Failed to fetch friends data')
                    }

                    const data = await response.json()

                    setFriends(data.friends || [])
                    setFriendRequests(data.friendRequests || [])
                    setSentRequests(data.sentRequests || [])
                } catch (error) {
                    console.error('Error loading friends data:', error)
                    setError(error instanceof Error ? error.message : 'Unknown error')
                } finally {
                    setLoading(false)
                }
            },

            sendFriendRequest: async (userId: string) => {
                const { setError } = get()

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

                    // Optionnel: ajouter à sentRequests si on veut l'afficher
                    return true
                } catch (error) {
                    console.error('Error sending friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to send friend request')
                    return false
                }
            },

            acceptFriendRequest: async (userId: string) => {
                const { setError, removeFriendRequest, addFriend } = get()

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

                    const data = await response.json()

                    // Mettre à jour le store
                    removeFriendRequest(userId)
                    if (data.friend) {
                        addFriend(data.friend)
                    }

                    return true
                } catch (error) {
                    console.error('Error accepting friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to accept friend request')
                    return false
                }
            },

            rejectFriendRequest: async (userId: string) => {
                const { setError, removeFriendRequest } = get()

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

                    // Mettre à jour le store
                    removeFriendRequest(userId)

                    return true
                } catch (error) {
                    console.error('Error rejecting friend request:', error)
                    setError(error instanceof Error ? error.message : 'Failed to reject friend request')
                    return false
                }
            },
        }),
        {
            name: 'friends-storage',
            partialize: (state) => ({
                friends: state.friends,
                friendRequests: state.friendRequests,
                sentRequests: state.sentRequests,
            }),
        }
    )
)
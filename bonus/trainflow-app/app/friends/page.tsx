"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AnimatedSearchBar } from "@/components/ui/animated-search-bar"
import { FriendCardModern } from "@/components/ui/friend-card-modern"
import { Button } from "@/components/ui/button"
import { UserPlus, Loader2, Check, X, AlertCircle } from "lucide-react"
import { useAppStore } from "@/lib/stores/app-store"
import { useFriendsStore } from "@/lib/stores/friends-store"
import { useI18nStore } from "@/lib/i18n"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth/auth-guard"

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

function FriendsPageContent() {
  const router = useRouter()
  const {
    showTutorial,
    tutorialStep,
    setTutorialStep,
    completeTutorial,
  } = useAppStore()

  const {
    friends,
    friendRequests,
    sentRequests,
    isLoading,
    error,
    loadFriendsData,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
  } = useFriendsStore()

  const { t } = useI18nStore()

  const [searchQuery, setSearchQuery] = useState("")
  const [localResults, setLocalResults] = useState(friends)
  const [externalResults, setExternalResults] = useState<User[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [sendingRequests, setSendingRequests] = useState(new Set<string>())
  const [processingRequests, setProcessingRequests] = useState(new Set<string>())

  const friendsListRef = useRef<HTMLDivElement>(null)

  // Charger les données au montage du composant
  useEffect(() => {
    loadFriendsData()
  }, [loadFriendsData])

  // Mettre à jour les résultats locaux quand les amis changent
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setLocalResults(friends)
      setExternalResults([])
      return
    }

    const filtered = friends.filter((friend) =>
        friend.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        friend.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        friend.lastName.toLowerCase().includes(searchQuery.toLowerCase())
    )
    setLocalResults(filtered)

    // Recherche externe avec debounce
    setSearchLoading(true)
    const delayDebounce = setTimeout(async () => {
      try {
        const response = await fetch(`/api/friends/search?q=${encodeURIComponent(searchQuery)}`)
        if (response.ok) {
          const data = await response.json()
          setExternalResults(data)
        } else {
          setExternalResults([])
        }
      } catch (err) {
        console.error("Error fetching users", err)
        setExternalResults([])
      } finally {
        setSearchLoading(false)
      }
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [searchQuery, friends])

  const handleClearSearch = () => {
    setSearchQuery("")
    setLocalResults(friends)
    setExternalResults([])
  }

  const handleSendRequest = async (userId: string) => {
    setSendingRequests(prev => new Set(prev).add(userId))

    try {
      const success = await sendFriendRequest(userId)
      if (success) {
        // Retirer l'utilisateur des résultats externes
        setExternalResults(prev => prev.filter(user => user.id !== userId))
      }
    } finally {
      setSendingRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  const handleAcceptRequest = async (userId: string) => {
    setProcessingRequests(prev => new Set(prev).add(userId))

    try {
      await acceptFriendRequest(userId)
    } finally {
      setProcessingRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  const handleRejectRequest = async (userId: string) => {
    setProcessingRequests(prev => new Set(prev).add(userId))

    try {
      await rejectFriendRequest(userId)
    } finally {
      setProcessingRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  const tutorialSteps = [
    {
      title: t("friends"),
      description: t("tutorial-step-4"),
      targetRef: friendsListRef,
      position: "bottom" as const,
    },
  ]

  // Afficher un spinner pendant le chargement initial
  if (isLoading && friends.length === 0) {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="animate-spin h-8 w-8 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Loading friends...</p>
          </div>
        </div>
    )
  }

  return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/40">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold">{t("friends")}</h1>
                <p className="text-sm text-muted-foreground">
                  {friends.length} friends
                  {friendRequests.length > 0 && ` • ${friendRequests.length} pending requests`}
                </p>
              </div>
              <Button
                  className="gap-2 rounded-xl"
                  onClick={() => setSearchQuery("")}
              >
                <UserPlus className="w-4 h-4" />
                Add Friend
              </Button>
            </div>
            <AnimatedSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onClear={handleClearSearch}
                placeholder="Search users..."
            />
          </div>
        </div>

        {/* Error Display */}
        {error && (
            <div className="container mx-auto px-6 py-4">
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <p className="text-destructive">{error}</p>
              </div>
            </div>
        )}

        {/* Main Content */}
        <div ref={friendsListRef} className="container mx-auto px-6 py-6">
          <AnimatePresence mode="wait">
            {searchQuery ? (
                <motion.div
                    key="search"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                >
                  {searchLoading && (
                      <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
                      </div>
                  )}

                  {/* Friend Requests in Search */}
                  {friendRequests.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold mb-3">Pending Requests</h2>
                        <div className="space-y-3">
                          {friendRequests.map((request) => (
                              <div
                                  key={request.id}
                                  className="p-4 border rounded-xl flex justify-between items-center bg-card"
                              >
                                <div className="flex items-center gap-3">
                                  {request.profilePicture && (
                                      <img
                                          src={request.profilePicture}
                                          alt={request.username}
                                          className="w-10 h-10 rounded-full object-cover"
                                      />
                                  )}
                                  <div>
                                    <p className="font-medium">{request.username}</p>
                                    <p className="text-muted-foreground text-sm">
                                      {request.firstName} {request.lastName}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                      size="sm"
                                      variant="default"
                                      onClick={() => handleAcceptRequest(request.id)}
                                      disabled={processingRequests.has(request.id)}
                                      className="bg-green-600 hover:bg-green-700"
                                  >
                                    {processingRequests.has(request.id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Check className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleRejectRequest(request.id)}
                                      disabled={processingRequests.has(request.id)}
                                  >
                                    {processingRequests.has(request.id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <X className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                          ))}
                        </div>
                      </div>
                  )}

                  {/* Search Results - Friends */}
                  {localResults.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold mb-3">Friends</h2>
                        <div className="space-y-3">
                          {localResults.map((friend, index) => (
                              <FriendCardModern key={friend.id} friend={friend} index={index} />
                          ))}
                        </div>
                      </div>
                  )}

                  {/* Search Results - External Users */}
                  {externalResults.length > 0 && (
                      <div>
                        <h2 className="text-lg font-semibold mb-3">Other users</h2>
                        <div className="space-y-3">
                          {externalResults.map((user) => (
                              <div
                                  key={user.id}
                                  className="p-4 border rounded-xl flex justify-between items-center bg-card hover:bg-accent/50 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  {user.profilePicture && (
                                      <img
                                          src={user.profilePicture}
                                          alt={user.username}
                                          className="w-10 h-10 rounded-full object-cover"
                                      />
                                  )}
                                  <div>
                                    <p className="font-medium">{user.username}</p>
                                    <p className="text-muted-foreground text-sm">
                                      {user.firstName} {user.lastName}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                    size="sm"
                                    onClick={() => handleSendRequest(user.id)}
                                    variant="default"
                                    className="gap-1"
                                    disabled={sendingRequests.has(user.id)}
                                >
                                  {sendingRequests.has(user.id) ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                      <UserPlus className="h-4 w-4" />
                                  )}
                                  {sendingRequests.has(user.id) ? "Sending..." : "Send Request"}
                                </Button>
                              </div>
                          ))}
                        </div>
                      </div>
                  )}

                  {/* No Results */}
                  {!searchLoading && localResults.length === 0 && externalResults.length === 0 && friendRequests.length === 0 && (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-lg font-semibold mb-2">No results found</h3>
                        <p className="text-muted-foreground">
                          Try searching with a different username or name.
                        </p>
                      </div>
                  )}
                </motion.div>
            ) : (
                <motion.div
                    key="default"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                  {/* Friend Requests */}
                  {friendRequests.length > 0 && (
                      <div className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          Friend Requests
                          <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                      {friendRequests.length}
                    </span>
                        </h2>
                        <div className="space-y-3">
                          {friendRequests.map((request) => (
                              <div
                                  key={request.id}
                                  className="p-4 border rounded-xl flex justify-between items-center bg-card shadow-sm"
                              >
                                <div className="flex items-center gap-3">
                                  {request.profilePicture ? (
                                      <img
                                          src={request.profilePicture}
                                          alt={request.username}
                                          className="w-12 h-12 rounded-full object-cover"
                                      />
                                  ) : (
                                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                              <span className="text-lg font-semibold">
                                {request.firstName[0]}{request.lastName[0]}
                              </span>
                                      </div>
                                  )}
                                  <div>
                                    <p className="font-medium text-base">{request.username}</p>
                                    <p className="text-muted-foreground text-sm">
                                      {request.firstName} {request.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {request.totalSearches} searches
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                      size="sm"
                                      onClick={() => handleAcceptRequest(request.id)}
                                      disabled={processingRequests.has(request.id)}
                                      className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    {processingRequests.has(request.id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Check className="h-4 w-4" />
                                    )}
                                    Accept
                                  </Button>
                                  <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleRejectRequest(request.id)}
                                      disabled={processingRequests.has(request.id)}
                                  >
                                    {processingRequests.has(request.id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <X className="h-4 w-4" />
                                    )}
                                    Decline
                                  </Button>
                                </div>
                              </div>
                          ))}
                        </div>
                      </div>
                  )}

                  {/* Friends List */}
                  {friends.length > 0 ? (
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            Friends
                            <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full">
                        {friends.length}
                      </span>
                          </h2>
                          <div className="grid gap-3">
                            {friends.map((friend, index) => (
                                <FriendCardModern key={friend.id} friend={friend} index={index} />
                            ))}
                          </div>
                        </div>
                      </div>
                  ) : (
                      <div className="text-center py-20">
                        <div className="text-6xl mb-6">👥</div>
                        <h2 className="text-2xl font-bold mb-2">No friends yet</h2>
                        <p className="text-muted-foreground mb-6">
                          Start by searching for users to add as friends.
                        </p>
                        <Button
                            onClick={() => setSearchQuery("")}
                            className="gap-2"
                        >
                          <UserPlus className="w-4 h-4" />
                          Find Friends
                        </Button>
                      </div>
                  )}

                  {/* Sent Requests (Optional) */}
                  {sentRequests.length > 0 && (
                      <div className="mt-8">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          Sent Requests
                          <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full">
                      {sentRequests.length}
                    </span>
                        </h2>
                        <div className="space-y-3">
                          {sentRequests.map((request) => (
                              <div
                                  key={request.id}
                                  className="p-4 border rounded-xl flex justify-between items-center bg-muted/30"
                              >
                                <div className="flex items-center gap-3">
                                  {request.profilePicture ? (
                                      <img
                                          src={request.profilePicture}
                                          alt={request.username}
                                          className="w-10 h-10 rounded-full object-cover"
                                      />
                                  ) : (
                                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                              <span className="text-sm font-semibold">
                                {request.firstName[0]}{request.lastName[0]}
                              </span>
                                      </div>
                                  )}
                                  <div>
                                    <p className="font-medium">{request.username}</p>
                                    <p className="text-muted-foreground text-sm">
                                      {request.firstName} {request.lastName}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  Pending...
                                </div>
                              </div>
                          ))}
                        </div>
                      </div>
                  )}
                </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tutorial Overlay */}
        {showTutorial && tutorialStep === 4 && (
            <TutorialOverlay
                steps={tutorialSteps}
                onComplete={() => {
                  setTutorialStep(5)
                  router.push("/settings")
                }}
                onSkip={completeTutorial}
            />
        )}
      </div>
  )
}

export default function FriendsSearchPage() {
  return (
      <AuthGuard requireAuth={true}>
        <FriendsPageContent />
      </AuthGuard>
  )
}
"use client"

import { useEffect } from "react"
import { useSession } from "@/lib/auth-client"
import { useAuthStore } from "@/lib/stores/auth-store"
import { authUpfetch } from "@/lib/upfetch"

export function useAuth() {
  const { data: session, isPending } = useSession()
  const { user, setUser, setLoading, logout } = useAuthStore()

  useEffect(() => {
    if (!isPending) {
      if (session?.user) {
        // Try to fetch full user profile from API, fallback to session data
        authUpfetch("/api/user/profile")
          .then((userData) => {
            setUser(userData)
          })
          .catch((error) => {
            console.error("Error fetching user profile:", error)
            // Fallback to session user data
            const sessionUser = session.user
            setUser({
              id: sessionUser.id,
              email: sessionUser.email,
              firstName: sessionUser.firstName || sessionUser.name?.split(" ")[0] || "User",
              lastName: sessionUser.lastName || sessionUser.name?.split(" ").slice(1).join(" ") || "Name",
              username: sessionUser.username || sessionUser.email.split("@")[0],
              profilePicture: sessionUser.profilePicture || sessionUser.image,
              language: sessionUser.language || "en",
              theme: sessionUser.theme || "system",
              totalSearches: sessionUser.totalSearches || 0,
              totalDelayMinutes: sessionUser.totalDelayMinutes || 0,
              onboardingCompleted: sessionUser.onboardingCompleted || false,
              createdAt: sessionUser.createdAt || new Date().toISOString(),
              updatedAt: sessionUser.updatedAt || new Date().toISOString(),
            })
          })
      } else {
        logout()
      }
    }
  }, [session, isPending, setUser, setLoading, logout])

  return {
    user,
    isAuthenticated: !!session?.user,
    isLoading: isPending,
    session,
  }
}

"use client"

import type React from "react"

import { useAuth } from "@/hooks/use-auth"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  redirectTo?: string
}

export function AuthGuard({ children, requireAuth = true, redirectTo = "/auth/signin" }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  // Only the homepage and auth pages are public
  const publicRoutes = ["/", "/auth/signin", "/auth/signup"]
  const isPublicRoute = publicRoutes.includes(pathname)
  const isAuthPage = pathname.startsWith("/auth/")

  useEffect(() => {
    if (!isLoading) {
      // If user is not authenticated and trying to access protected routes
      if (!isAuthenticated && !isPublicRoute) {
        router.push(redirectTo)
        return
      }

      // If user is authenticated and trying to access auth pages
      if (isAuthenticated && isAuthPage) {
        router.push("/")
        return
      }
    }
  }, [isAuthenticated, isLoading, router, pathname, redirectTo, isPublicRoute, isAuthPage])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background/95 to-background/90">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading TrainFlow...</p>
        </div>
      </div>
    )
  }

  // Show nothing while redirecting for protected routes
  if (!isAuthenticated && !isPublicRoute) {
    return null
  }

  return <>{children}</>
}

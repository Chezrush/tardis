"use client"

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AnimatedSearchBar } from "@/components/ui/animated-search-bar"
import { RecentTripCard } from "@/components/ui/recent-trip-card"
import { useAppStore } from "@/lib/stores/app-store"
import { useI18nStore } from "@/lib/i18n"
import { useRouter } from "next/navigation"
import { Clock, TrendingUp, Zap } from "lucide-react"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { useAuth } from "@/hooks/use-auth"
import Image from "next/image"
import { toast } from "sonner"
import { authUpfetch } from "@/lib/upfetch"

export default function HomePage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const { searchQuery, setSearchQuery, recentSearches, showTutorial, setShowTutorial, completeTutorial } = useAppStore()
  const { t, loadTranslations, language } = useI18nStore()
  const [greeting, setGreeting] = useState("")
  const searchBarRef = useRef<HTMLDivElement>(null)
  const recentTripsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadTranslations(language)
  }, [language, loadTranslations])

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting(t("good-morning"))
    else if (hour < 18) setGreeting(t("good-afternoon"))
    else setGreeting(t("good-evening"))
  }, [t])

  useEffect(() => {
    // Show tutorial for first-time users
    if (user && !user.onboardingCompleted) {
      setShowTutorial(true)
    }
  }, [user, setShowTutorial])

  const handleSearchClick = () => {
    if (!isAuthenticated) {
      toast.info("Sign up required", {
        description: "Please sign up to start searching for trains.",
        action: {
          label: "Sign Up",
          onClick: () => router.push("/auth/signup"),
        },
      })
      return
    }
    router.push("/search")
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    if (value && isAuthenticated) {
      router.push("/search")
    } else if (value && !isAuthenticated) {
      toast.info("Sign up required", {
        description: "Please sign up to start searching for trains.",
        action: {
          label: "Sign Up",
          onClick: () => router.push("/auth/signup"),
        },
      })
    }
  }

  const tutorialSteps = [
    {
      title: t("welcome-tutorial"),
      description: t("tutorial-step-1"),
      position: "center" as const,
    },
    {
      title: t("search-placeholder"),
      description: t("tutorial-step-2"),
      targetRef: searchBarRef,
      position: "bottom" as const,
    },
    {
      title: t("recent-trips"),
      description: t("tutorial-step-3"),
      targetRef: recentTripsRef,
      position: "top" as const,
    },
  ]

  const features = [
    {
      icon: Clock,
      title: t("real-time-info"),
      description: "Live delay updates",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: TrendingUp,
      title: t("smart-predictions"),
      description: "AI-powered forecasts",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Zap,
      title: t("plan-your-journey"),
      description: "Optimized routes",
      color: "from-amber-500 to-orange-500",
    },
  ]

  // @ts-ignore
  // @ts-ignore
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      {/* Background Image */}
      <div className="relative h-[50vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            //src="/placeholder.svg?height=800&width=1200"
            src="https://dynamic-media-cdn.tripadvisor.com/media/photo-o/17/78/61/d8/vue-generale-de-la-gare.jpg?w=900&h=500&s=1"
            alt="Train station"
            fill
            className="object-cover opacity-40 dark:opacity-40"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b via-60% from-transparent via-background/50 to-background" />

        {/* Hero Content */}
        <div className="relative container mx-auto px-6 pt-20 pb-8 h-full flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, type: "spring", stiffness: 100 }}
            className="text-center mb-8"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{duration: 0.2 }}
              className="text-sm font-medium text-muted-foreground mb-2 tracking-wide uppercase"
            >
              {greeting}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{duration: 0.2 }}
              className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight"
            >
              {t("hello-main-page", { user: user?.firstName || "Guest" })}
            </motion.h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, type: "spring", stiffness: 100 }}
            className="max-w-md mx-auto mb-12"
          >
            <AnimatedSearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onExpand={handleSearchClick}
              placeholder={isAuthenticated ? t("search-placeholder") : "Sign up to start searching..."}
              className="mb-8"
              tutorialRef={searchBarRef}
            />
          </motion.div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-6 -mt-16 mb-12 z-10 relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{duration: 0.6 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-background/60 to-background/30 backdrop-blur-sm border border-border/50"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Recent Searches */}
      <AnimatePresence>
        {isAuthenticated && recentSearches.length > 0 && (
          <motion.div
            ref={recentTripsRef}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{duration: 0.6 }}
            className="container mx-auto px-6"
          >
            <h2 className="text-2xl font-bold mb-6">{t("recent-trips")}</h2>
            <div className="space-y-3">
              {recentSearches.slice(0, 3).map((search, index) => (
                <RecentTripCard key={search.id} trip={search} index={index} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Call to Action for Non-Authenticated Users */}
      {!isAuthenticated && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{duration: 0.6 }}
          className="container mx-auto px-6 text-center"
        >
          <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-8 border border-border/50">
            <h2 className="text-2xl font-bold mb-4">Ready to start your journey?</h2>
            <p className="text-muted-foreground mb-6">
              Sign up to track your searches, connect with friends, and get personalized delay predictions.
            </p>
            <div className="flex gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/auth/signup")}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium"
              >
                Get Started
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/auth/signin")}
                className="px-6 py-3 border border-border rounded-xl font-medium"
              >
                Sign In
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Floating Animation */}
      <motion.div
        className="fixed top-1/2 right-8 w-32 h-32 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-xl"
        animate={{
          y: [0, -20, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 4,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />

      {/* Tutorial Overlay */}
      {showTutorial && user && !user.onboardingCompleted && (
        <TutorialOverlay
          steps={tutorialSteps}
          onComplete={async () => {
            // Update user's onboarding status using upfetch
            try {
              await authUpfetch("/api/user/profile", {
                method: "PUT",
                body: { onboardingCompleted: true },
              })
            } catch (error) {
              console.error("Error updating onboarding status:", error)
            }
            completeTutorial()
          }}
          onSkip={async () => {
            try {
              await authUpfetch("/api/user/profile", {
                method: "PUT",
                body: { onboardingCompleted: true },
              })
            } catch (error) {
              console.error("Error updating onboarding status:", error)
            }
            completeTutorial()
          }}
        />
      )}
    </div>
  )
}

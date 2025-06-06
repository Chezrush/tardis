"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AnimatedSearchBar } from "@/components/ui/animated-search-bar"
import { StationCardModern } from "@/components/ui/station-card-modern"
import { RouteCard } from "@/components/ui/route-card"
import { useAppStore } from "@/lib/stores/app-store"
import { useI18nStore } from "@/lib/i18n"
import { useRouter } from "next/navigation"
import { Sparkles, MapPin, Clock } from "lucide-react"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useChallengeTracker } from "@/hooks/use-challenge-tracker"
import { toast } from "sonner"

function SearchPageContent() {
  const router = useRouter()
  const {
    searchQuery,
    setSearchQuery,
    stations,
    searchResults,
    setSearchResults,
    suggestedSearches,
    showTutorial,
    tutorialStep,
    setTutorialStep,
    completeTutorial,
    isSearching,
    setSearching,
  } = useAppStore()
  const { t } = useI18nStore()
  const [filteredStations, setFilteredStations] = useState(stations)
  const suggestedSearchesRef = useRef<HTMLDivElement>(null)
  const { trackSearch } = useChallengeTracker()

  useEffect(() => {
    setSearching(true)
    const timer = setTimeout(() => {
      if (searchQuery) {
        const filtered = stations.filter(
          (station) =>
            station.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        setFilteredStations(filtered)
        setSearchResults(filtered)
      } else {
        setFilteredStations([])
        setSearchResults([])
      }
      setSearching(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, stations, setSearchResults, setSearching])

  const handleClearSearch = () => {
    setSearchQuery("")
    setFilteredStations([])
  }

  const handleBack = () => {
    router.back()
  }

  const tutorialSteps = [
    {
      title: t("suggested-searches"),
      description: "Quickly find popular routes by tapping on suggestions",
      targetRef: suggestedSearchesRef,
      position: "bottom" as const,
    },
  ]

  const handleStationClick = (station: any) => {
    // Simulate a search with random delay
    const mockDelay = Math.floor(Math.random() * 15) + 1
    trackSearch("mock-from", station.id, mockDelay)

    // Show some feedback
    toast.success("Search completed!", {
      description: `Journey found with ${mockDelay} minute delay`,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      <AnimatedSearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onClear={handleClearSearch}
        onBack={handleBack}
        placeholder={t("search-station-placeholder")}
        expanded={true}
        autoFocus={true}
      />

      <div className="container mx-auto px-6 py-6 mt-20">
        <AnimatePresence mode="wait">
          {isSearching ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-20"
            >
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-muted-foreground">{t("loading")}</span>
              </div>
            </motion.div>
          ) : searchQuery ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {filteredStations.length > 0 ? (
                <>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">
                      {filteredStations.length} {filteredStations.length === 1 ? "station" : "stations"} found
                    </h2>
                    <p className="text-muted-foreground">for "{searchQuery}"</p>
                  </motion.div>
                  <div className="space-y-4">
                    {filteredStations.map((station, index) => (
                      <StationCardModern
                        key={station.id}
                        station={station}
                        index={index}
                        onClick={() => handleStationClick(station)}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20"
                >
                  <div className="text-6xl mb-6">🔍</div>
                  <h3 className="text-xl font-bold mb-2">{t("no-results")}</h3>
                  <p className="text-muted-foreground mb-6">{t("try-different-search")}</p>
                  <p className="text-sm text-muted-foreground">Searched for: "{searchQuery}"</p>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12"
            >
              {/* Suggested Searches */}
              <div ref={suggestedSearchesRef} className="mb-12">
                <h2 className="text-2xl font-bold mb-6">{t("suggested-searches")}</h2>
                <div className="space-y-3">
                  {suggestedSearches.map((route, index) => (
                    <RouteCard
                      key={route.id}
                      route={route}
                      index={index}
                      onClick={() => {
                        setSearchQuery(`${route.from.name} to ${route.to.name}`)
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Frequent Stations */}
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6">{t("frequent-stations")}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stations.slice(0, 4).map((station, index) => (
                    <StationCardModern key={station.id} station={station} index={index} />
                  ))}
                </div>
              </div>

              {/* Search Tips */}
              <div className="text-center mt-16 mb-8">
                <h3 className="text-xl font-bold mb-4">Search Tips</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                  {[
                    {
                      icon: MapPin,
                      text: "Search by station name or code",
                      color: "from-blue-500 to-cyan-500",
                    },
                    {
                      icon: Clock,
                      text: "Get real-time delay information",
                      color: "from-purple-500 to-pink-500",
                    },
                    {
                      icon: Sparkles,
                      text: "Discover popular routes",
                      color: "from-amber-500 to-orange-500",
                    },
                  ].map((tip, index) => (
                    <motion.div
                      key={tip.text}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.6 }}
                      className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-background/60 to-background/30 backdrop-blur-sm border border-border/50"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tip.color} flex items-center justify-center`}
                      >
                        <tip.icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm font-medium">{tip.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tutorial Overlay */}
      {showTutorial && tutorialStep === 3 && (
        <TutorialOverlay
          steps={tutorialSteps}
          onComplete={() => {
            setTutorialStep(4)
            router.push("/friends")
          }}
          onSkip={completeTutorial}
        />
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <AuthGuard requireAuth={true}>
      <SearchPageContent />
    </AuthGuard>
  )
}

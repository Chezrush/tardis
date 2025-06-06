// /search

"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AnimatedSearchBar } from "@/components/ui/animated-search-bar"
import { StationCardModern } from "@/components/ui/station-card-modern"
import { RouteCard } from "@/components/ui/route-card"
import { useAppStore } from "@/lib/stores/app-store"
import { useI18nStore } from "@/lib/i18n"
import { useRouter } from "next/navigation"
import { Sparkles, MapPin, Clock, Upload, Train, Activity, TrendingUp } from "lucide-react"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useChallengeTracker } from "@/hooks/use-challenge-tracker"
import { toast } from "sonner"
import { csvStationLoader, type StationData } from "@/lib/csv-stations"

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
  const [filteredStations, setFilteredStations] = useState<any[]>(stations)
  const [csvStations, setCsvStations] = useState<StationData[]>([])
  const [csvLoaded, setCsvLoaded] = useState(false)
  const suggestedSearchesRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { trackSearch } = useChallengeTracker()

  // Fonction améliorée pour nettoyer le nom de la gare pour l'URL
  const sanitizeStationName = (name: string) => {
    return encodeURIComponent(name.trim())
  }

  // Charger le CSV au montage du composant
  useEffect(() => {
    const loadDefaultCSV = async () => {
      try {
        const response = await fetch('/clean_dataset.csv')
        if (response.ok) {
          const csvContent = await response.text()
          await csvStationLoader.loadCSV(csvContent)
          const stations = csvStationLoader.getAllStations()
          setCsvStations(stations)
          setCsvLoaded(true)
          toast.success('Données des gares chargées avec succès!')
        }
      } catch (error) {
        console.error('Erreur lors du chargement du CSV par défaut:', error)
        toast.error('Erreur lors du chargement des données par défaut')
      }
    }

    loadDefaultCSV()
  }, [])

  useEffect(() => {
    setSearching(true)
    const timer = setTimeout(() => {
      if (searchQuery) {
        let filtered: any[] = []

        // Rechercher d'abord dans les stations CSV si disponibles
        if (csvLoaded && csvStations.length > 0) {
          const csvResults = csvStationLoader.searchStations(searchQuery)
          filtered = csvResults.map(station => ({
            id: station.id,
            name: station.name,
            delayScore: station.delayScore,
            averageDelay: station.averageDelay,
            line: `Ligne SNCF`,
            lineColor: station.lineColor,
            totalTrains: station.totalTrains,
            cancelledTrains: station.cancelledTrains,
            isFromCSV: true // Marquer comme provenant du CSV
          }))
        }

        // Compléter avec les stations par défaut si nécessaire
        if (filtered.length < 5) {
          const defaultFiltered = stations.filter(
              (station) =>
                  station.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
                  !filtered.some(f => f.name === station.name) // Éviter les doublons
          ).map(station => ({
            ...station,
            isFromCSV: false
          }))
          filtered = [...filtered, ...defaultFiltered].slice(0, 10)
        }

        setFilteredStations(filtered)
        setSearchResults(filtered)
      } else {
        setFilteredStations([])
        setSearchResults([])
      }
      setSearching(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, stations, setSearchResults, setSearching, csvLoaded, csvStations])

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.csv')) {
      toast.error('Veuillez sélectionner un fichier CSV')
      return
    }

    try {
      const text = await file.text()
      await csvStationLoader.loadCSV(text)
      const stations = csvStationLoader.getAllStations()
      setCsvStations(stations)
      setCsvLoaded(true)
      toast.success(`${stations.length} gares chargées depuis le fichier CSV!`)
    } catch (error) {
      console.error('Erreur lors du chargement du CSV:', error)
      toast.error('Erreur lors du chargement du fichier CSV')
    }
  }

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

  // Fonction améliorée pour gérer le clic sur une gare
  const handleStationClick = (station: any) => {
    try {
      // Utiliser le nom exact pour l'URL
      const stationName = sanitizeStationName(station.name)

      console.log('Navigation vers:', station.name, '-> URL:', stationName)

      // Tracker la recherche si c'est une station CSV
      if (station.isFromCSV) {
        trackSearch("search-page", station.id, station.averageDelay || 0)
      }

      // Naviguer vers la page de la gare
      router.push(`/search/${stationName}`)

      // Feedback utilisateur
      toast.success("Navigation vers la gare", {
        description: `Redirection vers ${station.name}`,
      })
    } catch (error) {
      console.error('Erreur lors de la navigation:', error)
      toast.error('Erreur lors de la navigation')
    }
  }

  // Fonction pour obtenir la couleur du status basée sur le score de délai
  const getStatusColor = (delayScore: number) => {
    if (delayScore >= 80) return "text-green-500"
    if (delayScore >= 60) return "text-yellow-500"
    if (delayScore >= 40) return "text-orange-500"
    return "text-red-500"
  }

  const getStatusText = (delayScore: number) => {
    if (delayScore >= 80) return "Excellent"
    if (delayScore >= 60) return "Bon"
    if (delayScore >= 40) return "Moyen"
    return "À améliorer"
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

        {/* Input caché pour l'upload de fichier */}
        <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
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
                            {filteredStations.length} {filteredStations.length === 1 ? "gare trouvée" : "gares trouvées"}
                          </h2>
                          <p className="text-muted-foreground">pour "{searchQuery}"</p>
                          {csvLoaded && (
                              <div className="flex items-center gap-2 mt-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <p className="text-sm text-green-600">
                                  Données SNCF chargées ({csvStations.length} gares disponibles)
                                </p>
                              </div>
                          )}
                        </motion.div>
                        <div className="space-y-4">
                          {filteredStations.map((station, index) => (
                              <motion.div
                                  key={`${station.id}-${index}`}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="group"
                              >
                                <div
                                    className="p-6 bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group-hover:bg-card/90"
                                    onClick={() => handleStationClick(station)}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                      <div className="flex items-center gap-3">
                                        <div
                                            className="w-12 h-12 rounded-xl flex items-center justify-center"
                                            style={{ backgroundColor: `${station.lineColor || '#3b82f6'}20` }}
                                        >
                                          <Train className="w-6 h-6 text-primary" />
                                        </div>
                                        <div>
                                          <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                                            {station.name}
                                          </h3>
                                          <div className="flex items-center gap-2 mt-1">
                                            <div
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: station.lineColor || '#3b82f6' }}
                                            />
                                            <span className="text-sm text-muted-foreground">
                                              {station.line || 'Ligne SNCF'}
                                            </span>
                                            {station.isFromCSV && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                                  Données temps réel
                                                </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                      {/* Score de ponctualité */}
                                      <div className="text-center">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Activity className="w-4 h-4 text-primary" />
                                          <span className="text-2xl font-bold text-primary">
                                            {station.delayScore || 75}/100
                                          </span>
                                        </div>
                                        <div className="text-xs text-muted-foreground">Score ponctualité</div>
                                      </div>

                                      {/* Délai moyen */}
                                      <div className="text-center">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Clock className="w-4 h-4 text-orange-500" />
                                          <span className={`text-2xl font-bold ${getStatusColor(station.delayScore || 75)}`}>
                                            {(station.averageDelay || 0).toFixed(1)}min
                                          </span>
                                        </div>
                                        <div className="text-xs text-muted-foreground">Délai moyen</div>
                                      </div>

                                      {/* Nombre de trains */}
                                      {station.totalTrains && (
                                          <div className="text-center">
                                            <div className="flex items-center gap-2 mb-1">
                                              <TrendingUp className="w-4 h-4 text-blue-500" />
                                              <span className="text-2xl font-bold text-blue-500">
                                                {station.totalTrains}
                                              </span>
                                            </div>
                                            <div className="text-xs text-muted-foreground">Trains/jour</div>
                                          </div>
                                      )}

                                      {/* Indicateur de status */}
                                      <div className="text-center">
                                        <div className={`text-sm font-semibold ${getStatusColor(station.delayScore || 75)}`}>
                                          {getStatusText(station.delayScore || 75)}
                                        </div>
                                        {station.cancelledTrains > 0 && (
                                            <div className="text-xs text-red-500 mt-1">
                                              {station.cancelledTrains} annulés
                                            </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Barre de progression pour le score */}
                                  <div className="mt-4">
                                    <div className="w-full bg-border/30 rounded-full h-2">
                                      <div
                                          className="h-2 rounded-full bg-gradient-to-r from-primary/60 to-primary transition-all duration-1000"
                                          style={{ width: `${station.delayScore || 75}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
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
                        <p className="text-sm text-muted-foreground">Recherché: "{searchQuery}"</p>
                        {!csvLoaded && (
                            <div className="mt-4">
                              <p className="text-sm text-orange-600 mb-3">
                                Chargez un fichier CSV pour plus de résultats
                              </p>
                              <button
                                  onClick={() => fileInputRef.current?.click()}
                                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                              >
                                Charger un fichier CSV
                              </button>
                            </div>
                        )}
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
                  {/* Header avec actions */}
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h1 className="text-3xl font-bold mb-2">Recherche de gares</h1>
                      <p className="text-muted-foreground">
                        Trouvez des informations détaillées sur les gares SNCF
                      </p>
                    </div>
                    {!csvLoaded && (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          <Upload className="w-4 h-4" />
                          Charger CSV
                        </button>
                    )}
                  </div>

                  {/* Suggested Searches from CSV */}
                  <div ref={suggestedSearchesRef} className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">{t("suggested-searches")}</h2>
                    {csvLoaded && csvStations.length > 0 ? (
                        <div className="space-y-3">
                          {csvStations.slice(0, 5).map((station, index) => (
                              <motion.div
                                  key={station.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="p-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border/50 hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group"
                                  onClick={() => handleStationClick({ ...station, isFromCSV: true })}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div
                                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                                        style={{ backgroundColor: station.lineColor }}
                                    >
                                      <MapPin className="w-4 h-4 text-white" />
                                    </div>
                                    <div>
                                      <h3 className="font-semibold group-hover:text-primary transition-colors">
                                        {station.name}
                                      </h3>
                                      <p className="text-sm text-muted-foreground">
                                        {station.totalTrains} trains • {station.averageDelay.toFixed(1)}min délai moyen
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <div className="text-lg font-bold text-primary">
                                        {station.delayScore}/100
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        Ponctualité
                                      </div>
                                    </div>
                                    <Sparkles className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                                  </div>
                                </div>
                              </motion.div>
                          ))}
                        </div>
                    ) : (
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
                    )}
                  </div>

                  {/* Frequent Stations from CSV */}
                  <div className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">{t("frequent-stations")}</h2>
                    {csvLoaded && csvStations.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {csvStations
                              .sort((a, b) => b.totalTrains - a.totalTrains)
                              .slice(0, 6)
                              .map((station, index) => (
                                  <motion.div
                                      key={station.id}
                                      initial={{ opacity: 0, y: 20 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: index * 0.1 }}
                                      className="p-6 bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group"
                                      onClick={() => handleStationClick({ ...station, isFromCSV: true })}
                                  >
                                    <div className="flex items-start justify-between mb-4">
                                      <div className="flex items-center gap-3">
                                        <div
                                            className="w-12 h-12 rounded-xl flex items-center justify-center"
                                            style={{ backgroundColor: `${station.lineColor}20` }}
                                        >
                                          <div
                                              className="w-6 h-6 rounded-full"
                                              style={{ backgroundColor: station.lineColor }}
                                          />
                                        </div>
                                        <div>
                                          <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                                            {station.name}
                                          </h3>
                                          <p className="text-sm text-muted-foreground">
                                            Gare SNCF
                                          </p>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-2xl font-bold text-primary">
                                          {station.delayScore}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          /100
                                        </div>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                                      <div className="text-center">
                                        <div className="text-xl font-bold text-blue-500">
                                          {station.totalTrains}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          Trains/jour
                                        </div>
                                      </div>
                                      <div className="text-center">
                                        <div className={`text-xl font-bold ${getStatusColor(station.delayScore)}`}>
                                          {station.averageDelay.toFixed(1)}min
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          Délai moyen
                                        </div>
                                      </div>
                                    </div>

                                    {station.cancelledTrains > 0 && (
                                        <div className="mt-4 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                                          <div className="text-sm text-red-600 text-center">
                                            {station.cancelledTrains} trains annulés
                                          </div>
                                        </div>
                                    )}
                                  </motion.div>
                              ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {stations.slice(0, 4).map((station, index) => (
                              <StationCardModern key={station.id} station={station} index={index} />
                          ))}
                        </div>
                    )}
                  </div>

                  {/* Search Tips */}
                  <div className="text-center mt-16 mb-8">
                    <h3 className="text-xl font-bold mb-6">Conseils de recherche</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                      {[
                        {
                          icon: MapPin,
                          title: "Recherche par nom",
                          text: "Tapez le nom de la gare pour obtenir des informations détaillées",
                          color: "from-blue-500 to-cyan-500",
                        },
                        {
                          icon: Clock,
                          title: "Données temps réel",
                          text: "Consultez les délais moyens et scores de ponctualité",
                          color: "from-purple-500 to-pink-500",
                        },
                        {
                          icon: Upload,
                          title: "Import CSV",
                          text: "Chargez vos propres données CSV pour plus de précision",
                          color: "from-amber-500 to-orange-500",
                        },
                      ].map((tip, index) => (
                          <motion.div
                              key={tip.title}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.15, duration: 0.6 }}
                              className="p-6 rounded-2xl bg-gradient-to-br from-background/60 to-background/30 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all"
                          >
                            <div
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tip.color} flex items-center justify-center mx-auto mb-4`}
                            >
                              <tip.icon className="w-6 h-6 text-white" />
                            </div>
                            <h4 className="font-bold mb-2">{tip.title}</h4>
                            <p className="text-sm text-muted-foreground">{tip.text}</p>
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
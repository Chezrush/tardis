// /search/[gare_name]

"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Clock, TrendingUp, AlertTriangle, CheckCircle, Calendar, Train, Users, MapPin, Activity } from "lucide-react"
import { csvStationLoader, type StationData } from "@/lib/csv-stations"
import { useI18nStore } from "@/lib/i18n"
import { toast } from "sonner"
import Image from "next/image"

interface StationStats {
  totalTrains: number
  cancelledTrains: number
  delayedTrains: number
  averageDelay: number
  delayScore: number
  onTimePercentage: number
  majorDelaysCount: number
  externalCauses: number
  infrastructureCauses: number
  trafficCauses: number
  rollingStockCauses: number
  stationCauses: number
  passengerCauses: number
}

interface RouteData {
  destination: string
  averageJourneyTime: number
  scheduledTrains: number
  cancelledTrains: number
  delayedTrains: number
  averageDelay: number
  comments?: string
}

export default function StationProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { t } = useI18nStore()
  const [station, setStation] = useState<StationData | null>(null)
  const [stats, setStats] = useState<StationStats | null>(null)
  const [routes, setRoutes] = useState<RouteData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const stationName = decodeURIComponent(params.gare_name as string)

  console.log("stationName", stationName);

  useEffect(() => {
    const loadStationData = async () => {
      try {
        setLoading(true)

        // Charger le CSV si pas déjà fait
          const response = await fetch('/clean_dataset.csv')
          if (response.ok) {
            const csvContent = await response.text()
            await csvStationLoader.loadCSV(csvContent)
          }

        // Chercher la gare par nom
        const foundStation = csvStationLoader.searchStations(stationName)[0]

        if (!foundStation) {
          setError("Gare non trouvée")
          return
        }

        setStation(foundStation)

        // Calculer les statistiques à partir des données CSV
        const stationStats: StationStats = {
          totalTrains: foundStation.totalTrains,
          cancelledTrains: foundStation.cancelledTrains,
          delayedTrains: Math.round(foundStation.totalTrains * 0.3), // Estimation
          averageDelay: foundStation.averageDelay,
          delayScore: foundStation.delayScore,
          onTimePercentage: Math.max(0, 100 - (foundStation.averageDelay * 2)),
          majorDelaysCount: Math.round(foundStation.totalTrains * 0.1),
          externalCauses: 35,
          infrastructureCauses: 30,
          trafficCauses: 15,
          rollingStockCauses: 12,
          stationCauses: 5,
          passengerCauses: 3
        }

        setStats(stationStats)

        // Simuler des routes (dans un vrai cas, cela viendrait du CSV)
        const mockRoutes: RouteData[] = [
          {
            destination: "PARIS MONTPARNASSE",
            averageJourneyTime: 120,
            scheduledTrains: 50,
            cancelledTrains: 2,
            delayedTrains: 15,
            averageDelay: foundStation.averageDelay + Math.random() * 5,
            comments: "Ligne principale avec service fréquent"
          },
          {
            destination: "LYON PART DIEU",
            averageJourneyTime: 180,
            scheduledTrains: 30,
            cancelledTrains: 1,
            delayedTrains: 8,
            averageDelay: foundStation.averageDelay + Math.random() * 3,
            comments: "Service TGV direct"
          },
          {
            destination: "MARSEILLE ST CHARLES",
            averageJourneyTime: 210,
            scheduledTrains: 25,
            cancelledTrains: 0,
            delayedTrains: 6,
            averageDelay: foundStation.averageDelay + Math.random() * 4,
            comments: "Liaison quotidienne"
          }
        ]

        setRoutes(mockRoutes)

      } catch (err) {
        console.error("Erreur lors du chargement:", err)
        setError("Erreur lors du chargement des données")
        toast.error("Impossible de charger les données de la gare")
      } finally {
        setLoading(false)
      }
    }

    loadStationData()
  }, [stationName])

  const getDelayStatusColor = (delay: number) => {
    if (delay <= 2) return "text-green-500"
    if (delay <= 5) return "text-yellow-500"
    if (delay <= 10) return "text-orange-500"
    return "text-red-500"
  }

  const getDelayStatusText = (delay: number) => {
    if (delay <= 2) return "Excellent"
    if (delay <= 5) return "Bon"
    if (delay <= 10) return "Moyen"
    return "À améliorer"
  }

  if (loading) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-xl">Chargement des données...</span>
          </div>
        </div>
    )
  }

  if (error || !station || !stats) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🚂</div>
            <h1 className="text-2xl font-bold mb-2">Gare non trouvée</h1>
            <p className="text-muted-foreground mb-6">
              La gare "{stationName}" n'a pas été trouvée dans nos données.
            </p>
            <button
                onClick={() => router.back()}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              Retour
            </button>
          </div>
        </div>
    )
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
        {/* Header avec image de fond */}
        <div className="relative h-64 overflow-hidden">
          <div className="absolute inset-0">
            <Image
                src="https://dynamic-media-cdn.tripadvisor.com/media/photo-o/17/78/61/d8/vue-generale-de-la-gare.jpg?w=900&h=500&s=1"
                alt={`Gare ${station.name}`}
                fill
                className="object-cover opacity-30"
                priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />

          {/* Navigation */}
          <div className="relative z-10 p-6">
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-foreground hover:text-primary transition-colors mb-8"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Retour</span>
            </button>

            {/* Titre de la gare */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
            >
              <h1 className="text-4xl font-bold text-foreground mb-2">
                {station.name}
              </h1>
              <div className="flex items-center justify-center gap-2">
                <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: station.lineColor }}
                />
                <span className="text-muted-foreground">Gare SNCF</span>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-6 -mt-16 relative z-10">
          {/* Statistiques principales */}
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {stats.delayScore}/100
                  </div>
                  <div className="text-sm text-muted-foreground">Score de ponctualité</div>
                </div>
              </div>
            </div>

            <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center">
                  <Train className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {stats.totalTrains}
                  </div>
                  <div className="text-sm text-muted-foreground">Trains/jour</div>
                </div>
              </div>
            </div>

            <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <div className={`text-2xl font-bold ${getDelayStatusColor(stats.averageDelay)}`}>
                    {stats.averageDelay.toFixed(1)}min
                  </div>
                  <div className="text-sm text-muted-foreground">Délai moyen</div>
                </div>
              </div>
            </div>

            <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-500">
                    {stats.onTimePercentage.toFixed(0)}%
                  </div>
                  <div className="text-sm text-muted-foreground">À l'heure</div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Statistiques détaillées */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-2 space-y-6"
            >
              {/* Répartition des retards */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Analyse des retards
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Trains en retard</span>
                    <span className="font-semibold">{stats.delayedTrains} / {stats.totalTrains}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Trains annulés</span>
                    <span className="font-semibold text-red-500">
                    {stats.cancelledTrains}
                  </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Retards majeurs (&gt;15min)</span>
                    <span className="font-semibold text-orange-500">
                    {stats.majorDelaysCount}
                  </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Status général</span>
                    <span className={`font-semibold ${getDelayStatusColor(stats.averageDelay)}`}>
                    {getDelayStatusText(stats.averageDelay)}
                  </span>
                  </div>
                </div>
              </div>

              {/* Causes des retards */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Causes des retards
                </h3>

                <div className="space-y-3">
                  {[
                    { label: "Causes externes", value: stats.externalCauses, color: "bg-red-500" },
                    { label: "Infrastructure", value: stats.infrastructureCauses, color: "bg-orange-500" },
                    { label: "Gestion du trafic", value: stats.trafficCauses, color: "bg-yellow-500" },
                    { label: "Matériel roulant", value: stats.rollingStockCauses, color: "bg-blue-500" },
                    { label: "Gestion gare", value: stats.stationCauses, color: "bg-purple-500" },
                    { label: "Gestion voyageurs", value: stats.passengerCauses, color: "bg-green-500" }
                  ].map((cause, index) => (
                      <motion.div
                          key={cause.label}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="flex items-center gap-3"
                      >
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{cause.label}</span>
                            <span className="text-sm font-medium">{cause.value}%</span>
                          </div>
                          <div className="w-full bg-border/30 rounded-full h-2">
                            <div
                                className={`h-2 rounded-full ${cause.color} transition-all duration-1000`}
                                style={{ width: `${cause.value}%` }}
                            />
                          </div>
                        </div>
                      </motion.div>
                  ))}
                </div>
              </div>

              {/* Routes principales */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  Routes principales
                </h3>

                <div className="space-y-4">
                  {routes.map((route, index) => (
                      <motion.div
                          key={route.destination}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="p-4 bg-background/50 rounded-xl border border-border/30"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{station.name} → {route.destination}</h4>
                            <p className="text-sm text-muted-foreground">
                              {Math.floor(route.averageJourneyTime / 60)}h{route.averageJourneyTime % 60}min
                            </p>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${getDelayStatusColor(route.averageDelay)}`}>
                              +{route.averageDelay.toFixed(1)}min
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {route.scheduledTrains} trains/jour
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="text-center">
                            <div className="font-medium">{route.scheduledTrains - route.cancelledTrains}</div>
                            <div className="text-muted-foreground">En service</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-orange-500">{route.delayedTrains}</div>
                            <div className="text-muted-foreground">En retard</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-red-500">{route.cancelledTrains}</div>
                            <div className="text-muted-foreground">Annulés</div>
                          </div>
                        </div>

                        {route.comments && (
                            <div className="mt-3 p-2 bg-primary/5 rounded-lg">
                              <p className="text-sm text-muted-foreground">{route.comments}</p>
                            </div>
                        )}
                      </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Sidebar avec informations complémentaires */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-6"
            >
              {/* Indicateurs temps réel */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Situation actuelle
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Status</span>
                    <span className={`text-sm font-medium ${getDelayStatusColor(stats.averageDelay)}`}>
                    {getDelayStatusText(stats.averageDelay)}
                  </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Trafic</span>
                    <span className="text-sm font-medium text-green-500">Normal</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Incidents</span>
                    <span className="text-sm font-medium text-blue-500">Aucun</span>
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-lg font-bold mb-4">Actions rapides</h3>

                <div className="space-y-3">
                  <button
                      className="w-full p-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
                      onClick={() => router.push(`/search?from=${encodeURIComponent(station.name)}`)}
                  >
                    Rechercher un trajet
                  </button>
                  <button
                      className="w-full p-3 border border-border rounded-xl font-medium hover:bg-accent transition-colors"
                      onClick={() => toast.info("Fonctionnalité bientôt disponible")}
                  >
                    Suivre cette gare
                  </button>
                  <button
                      className="w-full p-3 border border-border rounded-xl font-medium hover:bg-accent transition-colors"
                      onClick={() => toast.info("Fonctionnalité bientôt disponible")}
                  >
                    Voir les horaires
                  </button>
                </div>
              </div>

              {/* Informations pratiques */}
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  Informations
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span>Gare SNCF</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Services</span>
                    <span>TGV, TER, Intercités</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Accessibilité</span>
                    <span className="text-green-500">✓ PMR</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Parking</span>
                    <span className="text-green-500">Disponible</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
  )
}
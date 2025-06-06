"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, TrendingUp, MapPin, Users } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { AuthGuard } from "@/components/auth/auth-guard"

interface Station {
  id: string
  name: string
  delayScore: number
  averageDelay: number
  line: string
  lineColor: string
  latitude?: number
  longitude?: number
  searchesFrom: any[]
  searchesTo: any[]
}

async function StationDetailPageContent() {
  const params = useParams()
  const router = useRouter()
  const { t } = useI18nStore()
  const [station, setStation] = useState<Station | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStation = async () => {
      try {
        const response = await fetch(`/api/stations/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setStation(data)
        }
      } catch (error) {
        console.error("Error fetching station:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (params.id) {
      fetchStation()
    }
  }, [params.id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!station) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Station not found</h1>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 80) return "text-blue-600"
    if (score >= 70) return "text-amber-600"
    return "text-red-600"
  }

  const totalSearches = station.searchesFrom.length + station.searchesTo.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border/50 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{station.name}</h1>
              <p className="text-muted-foreground">
                {station.line}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Station Overview */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: station.lineColor }} />
                  Station Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${getScoreColor(station.delayScore)}`}>
                      {station.delayScore}
                    </div>
                    <p className="text-sm text-muted-foreground">{t("delay-score")}</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">{station.averageDelay}</div>
                    <p className="text-sm text-muted-foreground">
                      {t("average-delay")} ({t("minutes")})
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-foreground">{totalSearches}</div>
                    <p className="text-sm text-muted-foreground">Total Searches</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Users className="w-5 h-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...station.searchesFrom, ...station.searchesTo]
                    .sort((a, b) => new Date(b.searchedAt).getTime() - new Date(a.searchedAt).getTime())
                    .slice(0, 5)
                    .map((search, index) => (
                      <div key={search.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <MapPin className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {search.fromStation.name} → {search.toStation.name}
                            </p>
                            <p className="text-sm text-muted-foreground">by @{search.user.username}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary">{search.predictedDelay}m delay</Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(search.searchedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <Button className="h-16 rounded-xl gap-3" onClick={() => router.push(`/search?from=${station.id}`)}>
              <MapPin className="w-5 h-5" />
              Search from {station.name}
            </Button>
            <Button
              variant="outline"
              className="h-16 rounded-xl gap-3"
              onClick={() => router.push(`/search?to=${station.id}`)}
            >
              <TrendingUp className="w-5 h-5" />
              Search to {station.name}
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default async function StationDetailPage() {
  return (
    <AuthGuard requireAuth={true}>
      <StationDetailPageContent />
    </AuthGuard>
  )
}

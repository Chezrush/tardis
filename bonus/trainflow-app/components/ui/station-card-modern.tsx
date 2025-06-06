"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, TrendingUp, Circle } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface Station {
  id: string
  name: string
  delayScore: number
  averageDelay: number
  line: string
  lineColor: string
  status: "on-time" | "delayed" | "cancelled"
}

interface StationCardModernProps {
  station: Station
  onClick?: () => void
  index?: number
}

export function StationCardModern({ station, onClick, index = 0 }: StationCardModernProps) {
  const { t } = useI18nStore()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "on-time":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      case "delayed":
        return "bg-amber-500/10 text-amber-700 dark:text-amber-400"
      case "cancelled":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  const getScoreGradient = (score: number) => {
    if (score >= 90) return "from-green-500 to-emerald-600"
    if (score >= 80) return "from-blue-500 to-cyan-600"
    if (score >= 70) return "from-amber-500 to-orange-600"
    return "from-red-500 to-rose-600"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        type: "spring",
        stiffness: 100,
      }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="cursor-pointer overflow-hidden border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300"
        onClick={onClick}
      >
        <CardContent className="p-0">
          <div className="relative">
            {/* Line color indicator */}
            <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: station.lineColor }} />

            <div className="p-6 pl-8">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-foreground">{station.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Circle className="w-3 h-3" style={{ color: station.lineColor }} fill="currentColor" />
                    <span>{station.line}</span>
                  </div>
                </div>

                {/* Delay Score */}
                <div className="text-right">
                  <div
                    className={cn(
                      "w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-lg shadow-lg",
                      getScoreGradient(station.delayScore),
                    )}
                  >
                    {station.delayScore}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{t("delay-score")}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {station.averageDelay} {t("minutes")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{t("average-delay")}</span>
                  </div>
                </div>

                <Badge className={cn("font-medium", getStatusColor(station.status))}>
                  {station.status === "on-time" ? t("on-time") : t("delayed")}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

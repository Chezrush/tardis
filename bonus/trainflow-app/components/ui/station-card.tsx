"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, TrendingUp } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { motion } from "framer-motion"

interface Station {
  id: string
  name: string
  delayScore: number
  averageDelay: number
}

interface StationCardProps {
  station: Station
  onClick?: () => void
}

export function StationCard({ station, onClick }: StationCardProps) {
  const { t } = useI18nStore()

  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-green-500"
    if (score >= 70) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{station.name}</h3>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>
                    {t("delay-score")}: {station.delayScore}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>
                    {station.averageDelay} {t("minutes")}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={`${getScoreColor(station.delayScore)} text-white`}>{station.delayScore}</Badge>
              <span className="text-xs text-muted-foreground">{t("average-delay")}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

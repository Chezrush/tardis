"use client"

import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Clock } from "lucide-react"
import { motion } from "framer-motion"

interface Station {
  id: string
  name: string
  lineColor: string
}

interface RecentTrip {
  id: string
  from: Station
  to: Station
  timestamp: Date
  duration: number
}

interface RecentTripCardProps {
  trip: RecentTrip
  onClick?: () => void
  index?: number
}

export function RecentTripCard({ trip, onClick, index = 0 }: RecentTripCardProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.1,
        type: "spring",
        stiffness: 100,
      }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="cursor-pointer overflow-hidden border-0 bg-gradient-to-r from-background/60 to-background/30 backdrop-blur-sm hover:shadow-md transition-all duration-300"
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              {/* From Station */}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: trip.from.lineColor }} />
                <div>
                  <p className="font-semibold text-sm">{trip.from.name}</p>
                </div>
              </div>

              {/* Arrow */}
              <ArrowRight className="w-4 h-4 text-muted-foreground mx-2" />

              {/* To Station */}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: trip.to.lineColor }} />
                <div>
                  <p className="font-semibold text-sm">{trip.to.name}</p>
                </div>
              </div>
            </div>

            {/* Time and Duration */}
            <div className="text-right">
              <p className="text-sm font-medium">{formatTime(trip.timestamp)}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{trip.duration}m</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

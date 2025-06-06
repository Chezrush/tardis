"use client"

import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, TrendingUp } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface Station {
  id: string
  name: string
  lineColor: string
}

interface Route {
  id: string
  from: Station
  to: Station
  popularity?: number
}

interface RouteCardProps {
  route: Route
  onClick?: () => void
  index?: number
  className?: string
}

export function RouteCard({ route, onClick, index = 0, className }: RouteCardProps) {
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
        className={cn(
          "cursor-pointer overflow-hidden border-0 bg-gradient-to-r from-background/60 to-background/30 backdrop-blur-sm hover:shadow-md transition-all duration-300",
          className,
        )}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              {/* From Station */}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: route.from.lineColor }} />
                <div>
                  <p className="font-semibold text-sm">{route.from.name}</p>
                </div>
              </div>

              {/* Arrow */}
              <ArrowRight className="w-4 h-4 text-muted-foreground mx-2" />

              {/* To Station */}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: route.to.lineColor }} />
                <div>
                  <p className="font-semibold text-sm">{route.to.name}</p>
                </div>
              </div>
            </div>

            {/* Popularity */}
            {route.popularity && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="w-3 h-3" />
                  <span>{route.popularity}%</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

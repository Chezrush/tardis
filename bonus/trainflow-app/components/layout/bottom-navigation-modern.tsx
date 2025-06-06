"use client"

import { Home, Search, Users, Settings, Trophy } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useI18nStore } from "@/lib/i18n"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export function BottomNavigationModern() {
  const pathname = usePathname()
  const { t } = useI18nStore()

  const navItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/search", icon: Search, label: t("search") },
    { href: "/rewards", icon: Trophy, label: "Rewards" },
    { href: "/friends", icon: Users, label: t("friends") },
    { href: "/settings", icon: Settings, label: t("settings") },
  ]

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="fixed bottom-0 left-0 right-0 z-50"
    >
      <div className="mx-4 mb-4 bg-background/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href
            return (
              <Link key={href} href={href} className="relative flex-1">
                <motion.div
                  className={cn(
                    "flex flex-col items-center justify-center h-12 rounded-xl transition-colors relative",
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-primary/10 rounded-xl"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className={cn("w-5 h-5 mb-1", isActive && "relative z-10")} />
                  <span className={cn("text-xs font-medium", isActive && "relative z-10")}>{label}</span>
                </motion.div>
              </Link>
            )
          })}
        </div>
      </div>
    </motion.nav>
  )
}

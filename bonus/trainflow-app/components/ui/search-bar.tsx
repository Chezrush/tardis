"use client"

import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { useI18nStore } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onClear?: () => void
  placeholder?: string
  expanded?: boolean
  onExpand?: () => void
  className?: string
}

export function SearchBar({
  value,
  onChange,
  onClear,
  placeholder,
  expanded = false,
  onExpand,
  className,
}: SearchBarProps) {
  const { t } = useI18nStore()

  return (
    <motion.div
      layout
      className={cn("relative flex items-center", expanded && "fixed inset-x-4 top-4 z-50", className)}
    >
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || t("search-placeholder")}
          className="pl-10 pr-10 h-12 rounded-xl border-2 focus:border-primary transition-colors"
          onClick={onExpand}
        />
        <AnimatePresence>
          {value && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
            >
              <Button variant="ghost" size="icon" className="w-6 h-6" onClick={onClear}>
                <X className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

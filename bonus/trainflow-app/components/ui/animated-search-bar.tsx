"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Search, ArrowLeft, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { useI18nStore } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface AnimatedSearchBarProps {
  value: string
  onChange: (value: string) => void
  onClear?: () => void
  onBack?: () => void
  placeholder?: string
  expanded?: boolean
  onExpand?: () => void
  onCollapse?: () => void
  className?: string
  autoFocus?: boolean
  tutorialRef?: React.RefObject<HTMLDivElement>
}

export function AnimatedSearchBar({
  value,
  onChange,
  onClear,
  onBack,
  placeholder,
  expanded = false,
  onExpand,
  onCollapse,
  className,
  autoFocus = false,
  tutorialRef,
}: AnimatedSearchBarProps) {
  const { t } = useI18nStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (expanded && autoFocus && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [expanded, autoFocus])

  const handleClick = () => {
    if (!expanded && onExpand) {
      onExpand()
    }
  }

  const handleBack = () => {
    if (onCollapse) {
      onCollapse()
    }
    if (onBack) {
      onBack()
    }
  }

  return (
    <motion.div
      layout
      ref={tutorialRef}
      className={cn(
        "relative",
        expanded && "fixed inset-x-0 top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50",
        className,
      )}
      initial={false}
      animate={{
        height: expanded ? "auto" : "auto",
      }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <div className={cn("flex items-center gap-3", expanded ? "p-4 pt-16" : "")}>
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <Button variant="ghost" size="icon" onClick={handleBack} className="shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          layout
          className="relative flex-1"
          whileTap={{ scale: expanded ? 1 : 0.98 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <div
            className={cn(
              "relative flex items-center transition-all duration-300",
              isFocused && "transform scale-[1.02]",
            )}
          >
            <Search
              className={cn(
                "absolute left-4 text-muted-foreground transition-all duration-300",
                isFocused ? "w-5 h-5 text-primary" : "w-4 h-4",
              )}
            />
            <Input
              ref={inputRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder || t("search-placeholder")}
              className={cn(
                "pl-12 pr-12 transition-all duration-300 border-2 focus:border-primary/50",
                expanded
                  ? "h-14 rounded-2xl text-lg bg-background/80 backdrop-blur-sm"
                  : "h-12 rounded-xl bg-background/60 backdrop-blur-sm",
                isFocused && "shadow-lg shadow-primary/10",
              )}
              onClick={handleClick}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
            <AnimatePresence>
              {value && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  className="absolute right-3"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 rounded-full hover:bg-muted/80"
                    onClick={onClear}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

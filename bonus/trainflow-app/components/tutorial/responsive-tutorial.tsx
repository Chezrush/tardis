"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/stores/app-store"
import { useI18nStore } from "@/lib/i18n"
import { ChevronRight, X, Smartphone, Monitor, Tablet } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface TutorialStep {
  title: string
  description: string
  mobileDescription?: string
  targetRef?: React.RefObject<HTMLElement>
  position?: "top" | "bottom" | "left" | "right" | "center"
}

interface ResponsiveTutorialProps {
  steps: TutorialStep[]
  onComplete: () => void
  onSkip: () => void
}

export function ResponsiveTutorial({ steps, onComplete, onSkip }: ResponsiveTutorialProps) {
  const { t } = useI18nStore()
  const { user } = useAuth()
  const { tutorialStep, setTutorialStep } = useAppStore()
  const [targetPosition, setTargetPosition] = useState({ top: 0, left: 0, width: 0, height: 0 })
  const [deviceType, setDeviceType] = useState<"mobile" | "tablet" | "desktop">("desktop")
  const currentStep = steps[tutorialStep]

  useEffect(() => {
    const checkDeviceType = () => {
      const width = window.innerWidth
      if (width < 640) setDeviceType("mobile")
      else if (width < 1024) setDeviceType("tablet")
      else setDeviceType("desktop")
    }

    checkDeviceType()
    window.addEventListener("resize", checkDeviceType)
    return () => window.removeEventListener("resize", checkDeviceType)
  }, [])

  useEffect(() => {
    if (currentStep?.targetRef?.current) {
      const updatePosition = () => {
        const element = currentStep.targetRef?.current
        if (element) {
          const rect = element.getBoundingClientRect()
          setTargetPosition({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          })
        }
      }

      updatePosition()
      const timeoutId = setTimeout(updatePosition, 100) // Delay to ensure element is rendered
      window.addEventListener("resize", updatePosition)
      window.addEventListener("scroll", updatePosition)
      return () => {
        clearTimeout(timeoutId)
        window.removeEventListener("resize", updatePosition)
        window.removeEventListener("scroll", updatePosition)
      }
    } else {
      // Center position for steps without a specific target
      setTargetPosition({
        top: window.innerHeight / 2 - 100,
        left: window.innerWidth / 2 - 150,
        width: 300,
        height: 200,
      })
    }
  }, [currentStep, tutorialStep])

  const handleNext = () => {
    if (tutorialStep < steps.length - 1) {
      setTutorialStep(tutorialStep + 1)
    } else {
      onComplete()
    }
  }

  const getTooltipPosition = () => {
    const position = currentStep?.position || "bottom"
    const padding = deviceType === "mobile" ? 16 : 20
    const tooltipWidth = deviceType === "mobile" ? 280 : deviceType === "tablet" ? 320 : 360
    const tooltipHeight = deviceType === "mobile" ? 160 : 180

    // Ensure tooltip stays within viewport
    let top = 0
    let left = 0

    switch (position) {
      case "top":
        top = Math.max(padding, targetPosition.top - tooltipHeight - padding)
        left = Math.max(
          padding,
          Math.min(
            window.innerWidth - tooltipWidth - padding,
            targetPosition.left + targetPosition.width / 2 - tooltipWidth / 2,
          ),
        )
        break
      case "bottom":
        top = Math.min(
          window.innerHeight - tooltipHeight - padding,
          targetPosition.top + targetPosition.height + padding,
        )
        left = Math.max(
          padding,
          Math.min(
            window.innerWidth - tooltipWidth - padding,
            targetPosition.left + targetPosition.width / 2 - tooltipWidth / 2,
          ),
        )
        break
      case "left":
        top = Math.max(
          padding,
          Math.min(
            window.innerHeight - tooltipHeight - padding,
            targetPosition.top + targetPosition.height / 2 - tooltipHeight / 2,
          ),
        )
        left = Math.max(padding, targetPosition.left - tooltipWidth - padding)
        break
      case "right":
        top = Math.max(
          padding,
          Math.min(
            window.innerHeight - tooltipHeight - padding,
            targetPosition.top + targetPosition.height / 2 - tooltipHeight / 2,
          ),
        )
        left = Math.min(
          window.innerWidth - tooltipWidth - padding,
          targetPosition.left + targetPosition.width + padding,
        )
        break
      case "center":
      default:
        top = window.innerHeight / 2 - tooltipHeight / 2
        left = window.innerWidth / 2 - tooltipWidth / 2
        break
    }

    return { top, left, width: tooltipWidth }
  }

  const tooltipPosition = getTooltipPosition()

  if (!user || user.onboardingCompleted) {
    return null
  }

  const getDeviceIcon = () => {
    switch (deviceType) {
      case "mobile":
        return <Smartphone className="w-4 h-4 text-primary" />
      case "tablet":
        return <Tablet className="w-4 h-4 text-primary" />
      default:
        return <Monitor className="w-4 h-4 text-primary" />
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
        onClick={(e) => {
          // Allow clicking on overlay to skip tutorial
          if (e.target === e.currentTarget) {
            onSkip()
          }
        }}
      >
        {/* Highlight around target element */}
        {currentStep?.targetRef?.current && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="absolute pointer-events-none"
            style={{
              top: targetPosition.top - (deviceType === "mobile" ? 8 : 10),
              left: targetPosition.left - (deviceType === "mobile" ? 8 : 10),
              width: targetPosition.width + (deviceType === "mobile" ? 16 : 20),
              height: targetPosition.height + (deviceType === "mobile" ? 16 : 20),
              borderRadius: deviceType === "mobile" ? "8px" : "12px",
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.75), 0 0 20px rgba(255, 255, 255, 0.3)",
              zIndex: 51,
            }}
          />
        )}

        {/* Tooltip */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, type: "spring", stiffness: 300 }}
          className="absolute bg-background rounded-xl shadow-2xl border border-border/50 z-52 overflow-hidden"
          style={{
            top: tooltipPosition.top,
            left: tooltipPosition.left,
            width: tooltipPosition.width,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`p-${deviceType === "mobile" ? "4" : "6"}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                {getDeviceIcon()}
                <h3 className={`font-bold ${deviceType === "mobile" ? "text-base" : "text-lg"}`}>
                  {currentStep?.title}
                </h3>
              </div>
              <Button variant="ghost" size="icon" onClick={onSkip} className="h-8 w-8 shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p
              className={`text-muted-foreground mb-6 ${deviceType === "mobile" ? "text-sm" : "text-base"} leading-relaxed`}
            >
              {deviceType === "mobile" && currentStep?.mobileDescription
                ? currentStep.mobileDescription
                : currentStep?.description}
            </p>
            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                {steps.map((_, index) => (
                  <motion.div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === tutorialStep ? "bg-primary" : "bg-muted"
                    }`}
                    animate={{
                      scale: index === tutorialStep ? 1.2 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                  />
                ))}
              </div>
              <Button onClick={handleNext} className={`gap-2 ${deviceType === "mobile" ? "text-sm px-4 py-2" : ""}`}>
                {tutorialStep < steps.length - 1 ? t("next-step") : t("finish-tutorial")}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Mobile-specific welcome message */}
        {deviceType === "mobile" && tutorialStep === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="absolute bottom-8 left-4 right-4 bg-primary/10 rounded-xl p-4 border border-primary/20"
          >
            <p className="text-center text-sm text-primary">
              💡 Tip: TrainFlow works great as a mobile app! Install it for the best experience.
            </p>
          </motion.div>
        )}

        {/* Skip tutorial hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.4 }}
          className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs text-muted-foreground text-center"
        >
          Tap anywhere outside to skip tutorial
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

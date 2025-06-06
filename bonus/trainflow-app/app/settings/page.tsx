"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Camera, Check, X, User, Palette, Shield, LogOut } from "lucide-react"
import { useI18nStore } from "@/lib/i18n"
import { useAppStore } from "@/lib/stores/app-store"
import { useTheme } from "next-themes"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useAuth } from "@/hooks/use-auth"
import { authUpfetch } from "@/lib/upfetch"
import { RewardsSummary } from "@/components/rewards/rewards-summary"

function SettingsPageContent() {
  const { t, language, setLanguage } = useI18nStore()
  const { user } = useAuth()
  const { showTutorial, tutorialStep, completeTutorial } = useAppStore()
  const { theme, setTheme } = useTheme()
  const profileSectionRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    username: user?.username || "",
    email: user?.email || "",
  })

  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "taken">("idle")
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = async (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    if (field === "username" && value !== user?.username && value.length > 0) {
      setUsernameStatus("checking")

      try {
        const response = await authUpfetch("/api/user/check-username", {
          method: "POST",
          body: { username: value },
        })

        setUsernameStatus(response.available ? "available" : "taken")
      } catch (error) {
        console.error("Error checking username:", error)
        setUsernameStatus("idle")
      }
    }
  }

  const handleSave = async () => {
    setIsLoading(true)

    try {
      await authUpfetch("/api/user/profile", {
        method: "PUT",
        body: formData,
      })

      toast.success("Settings saved", {
        description: "Your profile has been updated successfully.",
      })
    } catch (error) {
      toast.error("Failed to save", {
        description: "Failed to save changes. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getUsernameIcon = () => {
    switch (usernameStatus) {
      case "checking":
        return <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      case "available":
        return <Check className="w-4 h-4 text-green-500" />
      case "taken":
        return <X className="w-4 h-4 text-red-500" />
      default:
        return null
    }
  }

  const tutorialSteps = [
    {
      title: t("settings"),
      description: t("tutorial-step-5"),
      targetRef: profileSectionRef,
      position: "bottom" as const,
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90 pb-24">
      <div className="container mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-3xl font-bold mb-8">{t("settings")}</h1>

          <div className="space-y-6">
            {/* Profile Section */}
            <motion.div
              ref={profileSectionRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
            >
              <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <User className="w-5 h-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Profile Picture */}
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar className="w-24 h-24 ring-4 ring-background shadow-xl">
                        <AvatarImage src={user?.profilePicture || "/placeholder.svg"} alt={user?.username} />
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-bold text-xl">
                          {user?.firstName?.[0]}
                          {user?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute -bottom-2 -right-2"
                      >
                        <Button size="icon" className="rounded-full shadow-lg">
                          <Camera className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">
                        {user?.firstName} {user?.lastName}
                      </h3>
                      <p className="text-muted-foreground">@{user?.username}</p>
                      <Button variant="outline" className="mt-2 gap-2">
                        <Camera className="w-4 h-4" />
                        Change Photo
                      </Button>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">{t("first-name")}</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        className="h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">{t("last-name")}</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        className="h-12 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">{t("username")}</Label>
                    <div className="relative">
                      <Input
                        id="username"
                        value={formData.username}
                        onChange={(e) => handleInputChange("username", e.target.value)}
                        className="h-12 rounded-xl pr-12"
                      />
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">{getUsernameIcon()}</div>
                    </div>
                    {usernameStatus === "available" && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-green-600 dark:text-green-400"
                      >
                        {t("username-available")}
                      </motion.p>
                    )}
                    {usernameStatus === "taken" && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-600 dark:text-red-400"
                      >
                        {t("username-taken")}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">{t("email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={isLoading || usernameStatus === "taken"}
                    className="w-full h-12 rounded-xl"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </div>
                    ) : (
                      t("save-changes")
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Preferences Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <Card className="border-0 bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Palette className="w-5 h-5" />
                    Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("language")}</Label>
                      <p className="text-sm text-muted-foreground">Choose your preferred language</p>
                    </div>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-40 h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">🇺🇸 English</SelectItem>
                        <SelectItem value="fr">🇫🇷 Français</SelectItem>
                        <SelectItem value="es">🇪🇸 Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">Theme</Label>
                      <p className="text-sm text-muted-foreground">
                        {theme === "dark" ? "Dark mode enabled" : "Light mode enabled"}
                      </p>
                    </div>
                    <Switch
                      checked={theme === "dark"}
                      onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive delay alerts and updates</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Rewards Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
            >
              <RewardsSummary />
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="grid grid-cols-2 gap-4"
            >
              <Card className="border-0 bg-gradient-to-br from-background/60 to-background/30 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <Shield className="w-8 h-8 mx-auto mb-3 text-primary" />
                  <h3 className="font-semibold mb-1">Privacy</h3>
                  <p className="text-sm text-muted-foreground">Manage your data</p>
                </CardContent>
              </Card>

              <Card className="border-0 bg-gradient-to-br from-background/60 to-background/30 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <LogOut className="w-8 h-8 mx-auto mb-3 text-red-500" />
                  <h3 className="font-semibold mb-1">Sign Out</h3>
                  <p className="text-sm text-muted-foreground">End your session</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Tutorial Overlay */}
      {showTutorial && tutorialStep === 5 && (
        <TutorialOverlay steps={tutorialSteps} onComplete={completeTutorial} onSkip={completeTutorial} />
      )}
    </div>
  )
}

export default function SettingsPage() {
  return (
    <AuthGuard requireAuth={true}>
      <SettingsPageContent />
    </AuthGuard>
  )
}

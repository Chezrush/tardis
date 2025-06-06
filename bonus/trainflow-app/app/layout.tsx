import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { BottomNavigationModern } from "@/components/layout/bottom-navigation-modern"
import { Toaster } from "@/components/ui/sonner"
import { AuthGuard } from "@/components/auth/auth-guard"
import { InstallPrompt } from "@/components/pwa/install-prompt"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "TrainFlow - Next-Gen Journey Planning",
  description: "Experience the future of train travel with real-time delays, smart predictions, and immersive design",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TrainFlow",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "TrainFlow",
    title: "TrainFlow - Next-Gen Journey Planning",
    description: "Experience the future of train travel with real-time delays, smart predictions, and immersive design",
  },
  twitter: {
    card: "summary",
    title: "TrainFlow - Next-Gen Journey Planning",
    description: "Experience the future of train travel with real-time delays, smart predictions, and immersive design",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthGuard requireAuth={false}>
            <main className="min-h-screen">{children}</main>
            <BottomNavigationModern />
            <InstallPrompt />
            <Toaster />
          </AuthGuard>
        </ThemeProvider>
      </body>
    </html>
  )
}

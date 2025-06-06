import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/lib/prisma"
import { twoFactor } from "better-auth/plugins"

export const auth = betterAuth({
  appName: "TrainFlow", // nom pour l'issuer 2FA
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 jours
    updateAge: 60 * 60 * 24, // 1 jour
  },
  user: {
    additionalFields: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: true },
      username: { type: "string", required: false },
      language: { type: "string", required: false, defaultValue: "en" },
      theme: { type: "string", required: false, defaultValue: "system" },
      totalSearches: { type: "number", required: false, defaultValue: 0 },
      totalDelayMinutes: { type: "number", required: false, defaultValue: 0 },
      onboardingCompleted: { type: "boolean", required: false, defaultValue: false },
      twoFactorEnabled: { type: "boolean", required: false, defaultValue: false }, // champ 2FA
    },
  },
})

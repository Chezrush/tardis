import { create } from "zustand"
import { persist } from "zustand/middleware"

type Language = "en" | "fr" | "es"

interface I18nStore {
  language: Language
  translations: Record<string, string>
  setLanguage: (language: Language) => void
  loadTranslations: (language: Language) => Promise<void>
  t: (key: string, params?: Record<string, string>) => string
  isLoading: boolean
  error: string | null
}

// Default translations as fallback in case loading fails
const defaultTranslations = {
  en: {
    "hello-main-page": "Hello {{{user}}}, where are we going?",
    "search-placeholder": "Search for a destination",
    loading: "Loading...",
    "error-loading": "Error loading translations",
  },
  fr: {
    "hello-main-page": "Bonjour {{{user}}}, où allons-nous?",
    "search-placeholder": "Recherchez un destination",
    loading: "Chargement...",
    "error-loading": "Erreur de chargement des traductions",
  },
  es: {
    "hello-main-page": "Hola {{{user}}}, ¿a dónde vamos?",
    "search-placeholder": "Busque un destino",
    loading: "Cargando...",
    "error-loading": "Error al cargar las traducciones",
  },
}

export const useI18nStore = create<I18nStore>()(
  persist(
    (set, get) => ({
      language: "en",
      translations: defaultTranslations.en,
      isLoading: false,
      error: null,

      setLanguage: async (language: Language) => {
        set({ language })
        await get().loadTranslations(language)
      },

      loadTranslations: async (language: Language) => {
        set({ isLoading: true, error: null })
        try {
          // Use a more reliable approach to fetch translations
          const response = await fetch(`/languages/${language}.json`, {
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              // Add cache control to prevent caching issues
              "Cache-Control": "no-cache, no-store, must-revalidate",
              Pragma: "no-cache",
              Expires: "0",
            },
          })

          if (!response.ok) {
            throw new Error(`Failed to load translations: ${response.status}`)
          }

          const translations = await response.json()
          set({ translations, isLoading: false })
        } catch (error) {
          console.error("Failed to load translations:", error)
          // Fallback to default translations for the language
          set({
            translations: defaultTranslations[language] || defaultTranslations.en,
            isLoading: false,
            error: error instanceof Error ? error.message : "Unknown error loading translations",
          })
        }
      },

      t: (key: string, params?: Record<string, string>) => {
        const { translations } = get()
        let translation = translations[key] || key

        if (params) {
          Object.entries(params).forEach(([paramKey, value]) => {
            translation = translation.replace(`{{{${paramKey}}}}`, value)
          })
        }

        return translation
      },
    }),
    {
      name: "i18n-storage",
      partialize: (state) => ({ language: state.language }),
    },
  ),
)

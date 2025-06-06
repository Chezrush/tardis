import { up } from "up-fetch"

// Create the base upfetch instance
export const upfetch = up(fetch, () => ({
  baseUrl: typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  onError: (error, request) => {
    console.error("API Error:", error, "Request:", request)
  },
  onRequest: (request) => {
    console.log("Making request:", request.url)
  },
  retry: {
    attempts: 2,
    delay: 1000,
    when: (ctx) => {
      // Retry on network errors or 5xx server errors
      if (ctx.error) return true
      if (ctx.response) return ctx.response.status >= 500
      return false
    },
  },
}))

// Authenticated upfetch instance
export const authUpfetch = up(fetch, async () => {
  // Get auth headers if available
  const getAuthHeaders = async () => {
    try {
      // This would be replaced with actual auth token retrieval
      const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
      return token ? { Authorization: `Bearer ${token}` } : {}
    } catch {
      return {}
    }
  }

  return {
    baseUrl: typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
      ...(await getAuthHeaders()),
    },
    onError: (error, request) => {
      console.error("Auth API Error:", error, "Request:", request)
    },
    retry: {
      attempts: 2,
      delay: 1000,
      when: (ctx) => {
        if (ctx.error) return true
        if (ctx.response) return ctx.response.status >= 500
        return false
      },
    },
  }
})

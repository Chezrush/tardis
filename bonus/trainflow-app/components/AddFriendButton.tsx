"use client"

import { useSession } from "@/lib/auth-client"
import { useState } from "react"

export function AcceptFriendButton({ friendId }: { friendId: string }) {
  const [loading, setLoading] = useState(false)
  const [accepted, setAccepted] = useState(false)

  const handleAccept = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/friends/accept", {
        method: "POST",
        body: JSON.stringify({ friendId }),
        headers: { "Content-Type": "application/json" },
      })

      if (res.ok) {
        setAccepted(true)
      } else {
        const data = await res.json()
        alert(data.error || "Erreur lors de l’acceptation.")
      }
    } catch (err) {
      console.error(err)
      alert("Erreur réseau.")
    } finally {
      setLoading(false)
    }
  }

  if (accepted) return <span className="text-sm text-green-600">Demande acceptée</span>

  return (
    <button
      onClick={handleAccept}
      disabled={loading}
      className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded"
    >
      {loading ? "Acceptation..." : "Accepter"}
    </button>
  )
}

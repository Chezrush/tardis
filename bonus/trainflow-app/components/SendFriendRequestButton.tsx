"use client"

import { useState } from "react"

export function SendFriendRequestButton({ friendId }: { friendId: string }) {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const sendRequest = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        body: JSON.stringify({ friendId }),
        headers: { "Content-Type": "application/json" },
      })

      if (res.ok) {
        setSent(true)
      } else {
        const data = await res.json()
        alert(data.error || "Failed to send friend request.")
      }
    } catch (err) {
      console.error(err)
      alert("An error occurred.")
    } finally {
      setLoading(false)
    }
  }

  if (sent) return <span className="text-sm text-green-600">Demande envoyée</span>

  return (
    <button
      onClick={sendRequest}
      disabled={loading}
      className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded"
    >
      {loading ? "Envoi..." : "Envoyer une demande"}
    </button>
  )
}

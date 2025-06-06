"use client"

import { useState } from "react"

export function RejectFriendButton({ friendId }: { friendId: string }) {
  const [loading, setLoading] = useState(false)
  const [rejected, setRejected] = useState(false)

  const handleReject = async () => {
    if (!confirm("Refuser cette demande ?")) return

    setLoading(true)
    try {
      const res = await fetch("/api/friends/reject", {
        method: "POST",
        body: JSON.stringify({ friendId }),
        headers: { "Content-Type": "application/json" },
      })

      if (res.ok) {
        setRejected(true)
      } else {
        const data = await res.json()
        alert(data.error || "Erreur lors du refus.")
      }
    } catch (err) {
      console.error(err)
      alert("Erreur réseau.")
    } finally {
      setLoading(false)
    }
  }

  if (rejected) return <span className="text-sm text-gray-500">Demande refusée</span>

  return (
    <button
      onClick={handleReject}
      disabled={loading}
      className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded"
    >
      {loading ? "Refus..." : "Refuser"}
    </button>
  )
}

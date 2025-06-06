"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import QRCode from "react-qr-code"
import { authClient } from "@/lib/auth-client"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Label,
  Input,
  Button,
} from "@/components/ui"

export default function TwoFactorPage() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [totpUri, setTotpUri] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState("") // nécessaire pour getTotpUri et enable

  // Si utilisateur setup 2FA mais pas encore validé, on peut afficher QR Code
  // Ici on propose d'appeler getTotpUri (avec mot de passe) pour récupérer le QR code

  const fetchTotpUri = async () => {
    setError("")
    try {
      const res = await authClient.twoFactor.getTotpUri({ password })
      if (res.error) {
        setError(res.error)
      } else {
        setTotpUri(res.data.totpURI)
      }
    } catch (e) {
      setError("Erreur lors de la récupération du QR code.")
    }
  }

  const handleVerify = async () => {
    setError("")
    setLoading(true)
    try {
      const { data, error } = await authClient.twoFactor.verifyTotp({ code, trustDevice: true })
      if (error) {
        setError(error)
      } else {
        router.push("/") // redirige après succès 2FA
      }
    } catch {
      setError("Erreur lors de la vérification.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex justify-center mt-20 px-4">
      <Card className="max-w-md w-full space-y-4">
        <CardHeader>
          <CardTitle>Vérification à deux facteurs (2FA)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Label htmlFor="password">Mot de passe (nécessaire pour récupérer le QR Code)</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <Button onClick={fetchTotpUri} className="mt-2">
              Afficher le QR Code
            </Button>
          </div>
          {totpUri && (
            <div className="mb-4 flex justify-center bg-white p-4 rounded-md">
              <QRCode value={totpUri} size={200} />
            </div>
          )}

          <div>
            <Label htmlFor="code">Code 2FA</Label>
            <Input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
            />
          </div>
          {error && <p className="text-red-600 mt-2">{error}</p>}
          <Button onClick={handleVerify} disabled={loading} className="w-full mt-4">
            {loading ? "Vérification..." : "Valider"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

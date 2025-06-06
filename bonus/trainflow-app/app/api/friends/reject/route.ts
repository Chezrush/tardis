import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userId: requesterUserId } = await request.json()

    if (!requesterUserId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 })
    }

    // Trouver la demande en attente (où je suis le destinataire)
    const requestExists = await prisma.friendship.findFirst({
      where: {
        userId: requesterUserId,
        friendId: session.user.id,
        status: "pending",
      },
    })

    if (!requestExists) {
      return NextResponse.json({ error: "No pending request found" }, { status: 404 })
    }

    // Supprimer la demande
    await prisma.friendship.delete({
      where: {
        id: requestExists.id,
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Error rejecting friend request:", err)
    return NextResponse.json({ error: "Failed to reject request" }, { status: 500 })
  }
}
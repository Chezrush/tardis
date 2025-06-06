// /app/api/friends/accept/route.ts - Accepter une demande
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

    // Accepter la demande
    await prisma.friendship.update({
      where: {
        id: requestExists.id,
      },
      data: {
        status: "accepted",
      },
    })

    // Retourner les données de l'ami nouvellement accepté
    const newFriend = await prisma.user.findUnique({
      where: { id: requesterUserId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        totalSearches: true,
        totalDelayMinutes: true,
      },
    })

    return NextResponse.json({
      success: true,
      friend: { ...newFriend, isOnline: false }
    })
  } catch (err) {
    console.error("Error accepting friend request:", err)
    return NextResponse.json({ error: "Failed to accept request" }, { status: 500 })
  }
}
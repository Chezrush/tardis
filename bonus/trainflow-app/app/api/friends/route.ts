// /app/api/friends/route.ts - Pour récupérer amis et demandes
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Récupérer les amis acceptés
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { userId: session.user.id, status: "accepted" },
          { friendId: session.user.id, status: "accepted" },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profilePicture: true,
            totalSearches: true,
            totalDelayMinutes: true,
          },
        },
        friend: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profilePicture: true,
            totalSearches: true,
            totalDelayMinutes: true,
          },
        },
      },
    })

    // Récupérer les demandes en attente (où je suis le destinataire)
    const incomingRequests = await prisma.friendship.findMany({
      where: {
        friendId: session.user.id,
        status: "pending",
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profilePicture: true,
            totalSearches: true,
            totalDelayMinutes: true,
          },
        },
      },
    })

    // Récupérer les demandes envoyées (où je suis l'expéditeur)
    const outgoingRequests = await prisma.friendship.findMany({
      where: {
        userId: session.user.id,
        status: "pending",
      },
      include: {
        friend: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profilePicture: true,
            totalSearches: true,
            totalDelayMinutes: true,
          },
        },
      },
    })

    // Transformer les données pour le frontend
    const friends = friendships.map((friendship) => {
      const friend = friendship.userId === session.user.id ? friendship.friend : friendship.user
      return {
        ...friend,
        isOnline: false, // Vous pouvez implémenter la logique en ligne plus tard
      }
    })

    const friendRequests = incomingRequests.map((request) => ({
      ...request.user,
      isOnline: false,
    }))

    const sentRequests = outgoingRequests.map((request) => ({
      ...request.friend,
      isOnline: false,
    }))

    return NextResponse.json({
      friends,
      friendRequests,
      sentRequests,
    })
  } catch (err) {
    console.error("Error fetching friends:", err)
    return NextResponse.json({ error: "Failed to fetch friends" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { userId: targetUserId } = body

    if (!targetUserId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 })
    }

    if (targetUserId === session.user.id) {
      return NextResponse.json({ error: "You cannot add yourself" }, { status: 400 })
    }

    // Vérifier si une relation existe déjà
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: session.user.id, friendId: targetUserId },
          { userId: targetUserId, friendId: session.user.id },
        ],
      },
    })

    if (existing) {
      return NextResponse.json({ error: "Friendship already exists or pending" }, { status: 400 })
    }

    // Créer la demande (je suis l'expéditeur, targetUserId est le destinataire)
    await prisma.friendship.create({
      data: {
        userId: session.user.id,
        friendId: targetUserId,
        status: "pending",
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Error sending friend request:", err)
    return NextResponse.json({ error: "Failed to send friend request" }, { status: 500 })
  }
}
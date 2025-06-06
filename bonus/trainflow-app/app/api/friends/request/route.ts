// /app/api/friends/request/route.ts
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const friendId = body.friendId || body.userId // sécurise les 2 cas (temporairement)
    console.log("Reçu dans body:", body)
    console.log("Résultat friendID:", friendId)


    if (!friendId) {
      return NextResponse.json({ error: "Missing or invalid friendId" }, { status: 400 })
    }

    if (friendId === session.user.id) {
      return NextResponse.json({ error: "You cannot add yourself" }, { status: 400 })
    }

    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: session.user.id, friendId },
          { userId: friendId, friendId: session.user.id },
        ],
      },
    })

    if (existing) {
      return NextResponse.json({ error: "Friendship already exists or pending" }, { status: 400 })
    }

    await prisma.friendship.create({
      data: {
        userId: session.user.id,
        friendId,
        status: "pending",
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Error sending friend request:", err)
    return NextResponse.json({ error: "Failed to send friend request" }, { status: 500 })
  }
}


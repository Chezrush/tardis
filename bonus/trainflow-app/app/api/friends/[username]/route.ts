import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // 🔥 Récupère le username depuis l’URL
    const username = request.nextUrl.pathname.split("/").pop()

    if (!username) {
      return NextResponse.json({ error: "Missing username" }, { status: 400 })
    }

    const friend = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        totalSearches: true,
        totalDelayMinutes: true,
        createdAt: true,
        searches: {
          take: 10,
          orderBy: { searchedAt: "desc" },
          include: {
            fromStation: true,
            toStation: true,
          },
        },
      },
    })

    if (!friend) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // 👥 Vérifie si vous êtes amis
    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId: session.user.id, friendId: friend.id },
          { userId: friend.id, friendId: session.user.id },
        ],
        status: "accepted",
      },
    })

    return NextResponse.json({
      ...friend,
      isFriend: !!friendship,
      isOnline: Math.random() > 0.5,
    })
  } catch (error) {
    console.error("Error fetching friend by username:", error)
    return NextResponse.json({ error: "Failed to fetch friend" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const username = request.nextUrl.pathname.split("/").pop()

    if (!username) {
      return NextResponse.json({ error: "Missing username" }, { status: 400 })
    }

    const friend = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    })

    if (!friend) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userId: session.user.id, friendId: friend.id },
          { userId: friend.id, friendId: session.user.id },
        ],
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error removing friend:", error)
    return NextResponse.json({ error: "Failed to remove friend" }, { status: 500 })
  }
}

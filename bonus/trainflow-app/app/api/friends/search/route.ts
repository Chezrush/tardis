// /app/api/friends/search/route.ts - Recherche d'utilisateurs
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query || query.trim().length < 2) {
      return NextResponse.json([])
    }

    // Récupérer tous les IDs d'utilisateurs avec lesquels j'ai déjà une relation
    const existingRelations = await prisma.friendship.findMany({
      where: {
        OR: [
          { userId: session.user.id },
          { friendId: session.user.id },
        ],
      },
      select: {
        userId: true,
        friendId: true,
      },
    })

    const excludedIds = new Set([session.user.id])
    existingRelations.forEach((relation) => {
      excludedIds.add(relation.userId)
      excludedIds.add(relation.friendId)
    })

    // Rechercher des utilisateurs
    const users = await prisma.user.findMany({
      where: {
        id: {
          notIn: Array.from(excludedIds),
        },
        OR: [
          {
            username: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            firstName: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            lastName: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
      },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        totalSearches: true,
        totalDelayMinutes: true,
      },
      take: 20,
    })

    return NextResponse.json(users)
  } catch (err) {
    console.error("Error searching users:", err)
    return NextResponse.json({ error: "Failed to search users" }, { status: 500 })
  }
}
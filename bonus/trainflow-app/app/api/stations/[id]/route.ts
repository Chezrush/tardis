import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const station = await prisma.station.findUnique({
      where: { id: params.id },
      include: {
        searchesFrom: {
          take: 10,
          orderBy: { searchedAt: "desc" },
          include: {
            toStation: true,
            user: {
              select: { username: true, profilePicture: true },
            },
          },
        },
        searchesTo: {
          take: 10,
          orderBy: { searchedAt: "desc" },
          include: {
            fromStation: true,
            user: {
              select: { username: true, profilePicture: true },
            },
          },
        },
      },
    })

    if (!station) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 })
    }

    return NextResponse.json(station)
  } catch (error) {
    console.error("Error fetching station:", error)
    return NextResponse.json({ error: "Failed to fetch station" }, { status: 500 })
  }
}

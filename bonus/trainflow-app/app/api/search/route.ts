// /app/api/search/route.ts

import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { fromStationId, toStationId } = await request.json()

    console.log(toStationId);
    console.log(fromStationId);

    // Fetch station details
    const [fromStation, toStation] = await Promise.all([
      prisma.station.findUnique({ where: { id: fromStationId } }),
      prisma.station.findUnique({ where: { id: toStationId } }),
    ])

    if (!fromStation || !toStation) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 })
    }

    // Calculate predicted delay (mock algorithm)
    const baseDelay = (fromStation.averageDelay + toStation.averageDelay) / 2
    const randomFactor = Math.random() * 0.4 + 0.8 // 0.8 to 1.2
    const predictedDelay = Math.round(baseDelay * randomFactor)

    // Save search to database
    const search = await prisma.search.create({
      data: {
        userId: session.user.id,
        fromStationId,
        toStationId,
        predictedDelay,
      },
      include: {
        fromStation: true,
        toStation: true,
      },
    })

    // Update user stats
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        totalSearches: { increment: 1 },
        totalDelayMinutes: { increment: predictedDelay },
      },
    })

    return NextResponse.json({
      search,
      predictedDelay,
      fromStation,
      toStation,
    })
  } catch (error) {
    console.error("Error performing search:", error)
    return NextResponse.json({ error: "Failed to perform search" }, { status: 500 })
  }
}

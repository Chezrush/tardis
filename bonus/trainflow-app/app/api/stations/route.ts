import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    let stations
    if (query) {
      stations = await prisma.station.findMany({
        where: {
          OR: [{ name: { contains: query, mode: "insensitive" } }, { code: { contains: query, mode: "insensitive" } }],
        },
        take: 10,
      })
    } else {
      stations = await prisma.station.findMany({
        take: 20,
        orderBy: { name: "asc" },
      })
    }

    return NextResponse.json(stations)
  } catch (error) {
    console.error("Error fetching stations:", error)
    return NextResponse.json({ error: "Failed to fetch stations" }, { status: 500 })
  }
}

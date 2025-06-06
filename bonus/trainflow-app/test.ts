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

// /app/api/friends/request/route.ts - Envoyer une demande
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

// /app/api/friends/reject/route.ts - Refuser une demande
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


Je
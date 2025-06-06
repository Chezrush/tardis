import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const alice = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice',
      firstName: 'Alice',
      lastName: 'Dupont',
      emailVerified: true,
      totalSearches: 5,
      totalDelayMinutes: 32,
      twoFactorEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  })

  const bob = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      name: 'Bob',
      firstName: 'Bob',
      lastName: 'Martin',
      emailVerified: true,
      totalSearches: 12,
      totalDelayMinutes: 45,
    },
  })

  await prisma.friendship.create({
    data: {
      userId: alice.id,
      friendId: bob.id,
      status: 'accepted',
    },
  })

  const station1 = await prisma.station.create({
    data: {
      name: 'Gare du Nord',
      code: 'GDN',
      line: 'RER B',
      lineColor: '#0055A4',
    },
  })

  const station2 = await prisma.station.create({
    data: {
      name: 'Châtelet',
      code: 'CHL',
      line: 'RER A',
      lineColor: '#FF0000',
    },
  })

  const search = await prisma.search.create({
    data: {
      userId: alice.id,
      fromStationId: station1.id,
      toStationId: station2.id,
      predictedDelay: 5,
    },
  })

  await prisma.favorite.create({
    data: {
      userId: alice.id,
      searchId: search.id,
    },
  })

  await prisma.sharedSearch.create({
    data: {
      fromUserId: alice.id,
      toUserId: bob.id,
      searchId: search.id,
    },
  })

  const challenge = await prisma.challenge.create({
    data: {
      title: '10 recherches',
      description: 'Effectue 10 recherches pour débloquer un badge.',
      goal: 10,
      metric: 'searches',
    },
  })

  const reward = await prisma.reward.create({
    data: {
      title: 'Explorateur',
      description: 'Badge pour 10 recherches.',
      badgeImage: '/badges/explorer.png',
      challengeId: challenge.id,
    },
  })

  await prisma.userChallenge.create({
    data: {
      userId: alice.id,
      challengeId: challenge.id,
      progress: 5,
    },
  })

  const badge = await prisma.badge.create({
    data: {
      title: 'Super Voyageur',
      image: '/badges/super.png',
      description: 'A terminé tous les défis',
    },
  })

  await prisma.userBadge.create({
    data: {
      userId: alice.id,
      badgeId: badge.id,
    },
  })
}

main()
  .then(() => {
    console.log('Seeding done.')
  })
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

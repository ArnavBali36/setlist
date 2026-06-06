import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('seeding...');

  const user = await prisma.user.upsert({
    where: { username: 'arnav' },
    create: {
      username: 'arnav',
      displayName: 'Arnav',
      email: 'arnav@example.com',
    },
    update: {},
  });

  const radiohead = await prisma.artist.upsert({
    where: { slug: 'radiohead' },
    create: { slug: 'radiohead', name: 'Radiohead', genre: 'alternative', formedYear: 1985 },
    update: {},
  });
  const sigur = await prisma.artist.upsert({
    where: { slug: 'sigur-ros' },
    create: { slug: 'sigur-ros', name: 'Sigur Rós', genre: 'post-rock', formedYear: 1994 },
    update: {},
  });
  const fka = await prisma.artist.upsert({
    where: { slug: 'fka-twigs' },
    create: { slug: 'fka-twigs', name: 'FKA twigs', genre: 'art pop', formedYear: 2012 },
    update: {},
  });
  const phoebe = await prisma.artist.upsert({
    where: { slug: 'phoebe-bridgers' },
    create: { slug: 'phoebe-bridgers', name: 'Phoebe Bridgers', genre: 'indie folk', formedYear: 2014 },
    update: {},
  });
  const muna = await prisma.artist.upsert({
    where: { slug: 'muna' },
    create: { slug: 'muna', name: 'MUNA', genre: 'synth-pop', formedYear: 2013 },
    update: {},
  });

  const venues = await Promise.all([
    prisma.venue.upsert({
      where: { slug: 'msg' },
      create: { slug: 'msg', name: 'Madison Square Garden', city: 'New York', state: 'NY', country: 'USA', capacity: 20000 },
      update: {},
    }),
    prisma.venue.upsert({
      where: { slug: 'forum-la' },
      create: { slug: 'forum-la', name: 'The Forum', city: 'Inglewood', state: 'CA', country: 'USA', capacity: 17500 },
      update: {},
    }),
    prisma.venue.upsert({
      where: { slug: 'o2-london' },
      create: { slug: 'o2-london', name: 'The O2', city: 'London', country: 'UK', capacity: 20000 },
      update: {},
    }),
    prisma.venue.upsert({
      where: { slug: 'fillmore-sf' },
      create: { slug: 'fillmore-sf', name: 'The Fillmore', city: 'San Francisco', state: 'CA', country: 'USA', capacity: 1315 },
      update: {},
    }),
  ]);
  const [msg, forum, o2, fillmore] = venues;

  const radioheadTour = await prisma.tour.create({
    data: { artistId: radiohead.id, name: 'A Moon Shaped Pool Tour', year: 2026 },
  });
  const phoebeTour = await prisma.tour.create({
    data: { artistId: phoebe.id, name: 'Reunion Tour', year: 2026 },
  });
  const sigurTour = await prisma.tour.create({
    data: { artistId: sigur.id, name: 'Átta World Tour', year: 2025 },
  });

  const songsRH = await Promise.all(
    ['Daydreaming', 'Burn the Witch', 'Pyramid Song', 'Idioteque', 'No Surprises', 'Karma Police'].map((title) =>
      prisma.song.upsert({
        where: { artistId_title: { artistId: radiohead.id, title } },
        create: { artistId: radiohead.id, title },
        update: {},
      }),
    ),
  );

  const songsPB = await Promise.all(
    ['Motion Sickness', 'Kyoto', 'I Know the End', 'Funeral', 'Garden Song'].map((title) =>
      prisma.song.upsert({
        where: { artistId_title: { artistId: phoebe.id, title } },
        create: { artistId: phoebe.id, title },
        update: {},
      }),
    ),
  );

  const c1 = await prisma.concert.create({
    data: {
      tourId: radioheadTour.id,
      venueId: msg.id,
      date: new Date('2026-04-12'),
      openers: { create: [{ artistId: sigur.id, slot: 1 }] },
      setlist: {
        create: songsRH.map((s, i) => ({
          songId: s.id,
          position: i + 1,
          isEncore: i >= songsRH.length - 2,
        })),
      },
    },
  });

  const c2 = await prisma.concert.create({
    data: {
      tourId: phoebeTour.id,
      venueId: forum.id,
      date: new Date('2026-03-08'),
      openers: { create: [{ artistId: muna.id, slot: 1 }] },
      setlist: {
        create: songsPB.map((s, i) => ({
          songId: s.id,
          position: i + 1,
          isEncore: i === songsPB.length - 1,
        })),
      },
    },
  });

  const c3 = await prisma.concert.create({
    data: {
      tourId: sigurTour.id,
      venueId: o2.id,
      date: new Date('2025-11-22'),
    },
  });

  const c4 = await prisma.concert.create({
    data: {
      tourId: phoebeTour.id,
      venueId: fillmore.id,
      date: new Date('2026-05-30'),
      openers: { create: [{ artistId: fka.id, slot: 1 }, { artistId: muna.id, slot: 2 }] },
    },
  });

  await prisma.attendance.createMany({
    data: [
      { userId: user.id, concertId: c1.id, rating: 5, notes: 'A Moon Shaped Pool live was unreal.' },
      { userId: user.id, concertId: c2.id, rating: 5 },
      { userId: user.id, concertId: c3.id, rating: 4, notes: 'The room dissolved during Sæglópur.' },
      { userId: user.id, concertId: c4.id, rating: 5, notes: 'Phoebe + FKA twigs + MUNA — best of the year.' },
    ],
  });

  console.log('seeded:', { users: 1, artists: 5, venues: 4, concerts: 4 });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

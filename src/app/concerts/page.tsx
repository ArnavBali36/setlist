import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ConcertsPage() {
  const concerts = await db.concert.findMany({
    orderBy: { date: 'desc' },
    include: {
      tour: { include: { artist: true } },
      venue: true,
      openers: { include: { artist: true }, orderBy: { slot: 'asc' } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">All concerts</h1>
      <ul className="space-y-4">
        {concerts.map((c) => (
          <li key={c.id} className="rounded border border-neutral-200 p-4 dark:border-neutral-800">
            <div className="flex items-baseline justify-between">
              <div>
                <Link href={`/artists/${c.tour.artist.slug}`} className="text-lg font-medium hover:underline">
                  {c.tour.artist.name}
                </Link>
                <span className="ml-2 text-sm text-neutral-500">{c.tour.name}</span>
              </div>
              <span className="text-sm text-neutral-600 dark:text-neutral-400">{c.date.toISOString().slice(0, 10)}</span>
            </div>
            <div className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              <Link href={`/venues/${c.venue.slug}`} className="hover:underline">{c.venue.name}</Link>
              <span> · {c.venue.city}{c.venue.state ? `, ${c.venue.state}` : ''}, {c.venue.country}</span>
            </div>
            {c.openers.length > 0 && (
              <div className="mt-2 text-sm">
                <span className="text-neutral-500">openers: </span>
                {c.openers.map((o, i) => (
                  <span key={o.artistId}>
                    {i > 0 && ', '}
                    <Link href={`/artists/${o.artist.slug}`} className="hover:underline">{o.artist.name}</Link>
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

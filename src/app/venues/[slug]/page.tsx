import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function VenueDetail({ params }: { params: { slug: string } }) {
  const venue = await db.venue.findUnique({
    where: { slug: params.slug },
    include: {
      concerts: {
        include: { tour: { include: { artist: true } } },
        orderBy: { date: 'desc' },
      },
    },
  });
  if (!venue) notFound();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">{venue.name}</h1>
        <div className="text-neutral-500">{venue.city}{venue.state ? `, ${venue.state}` : ''}, {venue.country}{venue.capacity ? ` · cap ${venue.capacity.toLocaleString()}` : ''}</div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium">Concerts here</h2>
        <ul className="space-y-2">
          {venue.concerts.map((c) => (
            <li key={c.id} className="flex justify-between rounded border border-neutral-200 p-3 text-sm dark:border-neutral-800">
              <Link href={`/artists/${c.tour.artist.slug}`} className="font-medium hover:underline">{c.tour.artist.name}</Link>
              <div className="text-neutral-600 dark:text-neutral-400">{c.date.toISOString().slice(0, 10)}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

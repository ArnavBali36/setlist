import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ArtistDetail({ params }: { params: { slug: string } }) {
  const artist = await db.artist.findUnique({
    where: { slug: params.slug },
    include: {
      tours: {
        include: {
          concerts: { include: { venue: true }, orderBy: { date: 'desc' } },
        },
        orderBy: { year: 'desc' },
      },
    },
  });
  if (!artist) notFound();

  const totalShows = artist.tours.reduce((acc, t) => acc + t.concerts.length, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">{artist.name}</h1>
        {artist.genre && <div className="text-neutral-500">{artist.genre}{artist.formedYear ? ` · since ${artist.formedYear}` : ''}</div>}
        <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{totalShows} concert{totalShows === 1 ? '' : 's'} in setlist</div>
      </div>

      {artist.tours.map((tour) => (
        <section key={tour.id}>
          <h2 className="mb-2 text-lg font-medium">{tour.name} <span className="text-sm font-normal text-neutral-500">({tour.year})</span></h2>
          <ul className="space-y-2">
            {tour.concerts.map((c) => (
              <li key={c.id} className="flex justify-between rounded border border-neutral-200 p-3 text-sm dark:border-neutral-800">
                <div>
                  <Link href={`/venues/${c.venue.slug}`} className="hover:underline">{c.venue.name}</Link>
                  <span className="text-neutral-500"> · {c.venue.city}, {c.venue.country}</span>
                </div>
                <div className="text-neutral-600 dark:text-neutral-400">{c.date.toISOString().slice(0, 10)}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

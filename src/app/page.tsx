import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const recent = await db.concert.findMany({
    take: 5,
    orderBy: { date: 'desc' },
    include: {
      tour: { include: { artist: true } },
      venue: true,
      _count: { select: { attendees: true } },
    },
  });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight">Track every show.</h1>
        <p className="mt-3 max-w-xl text-neutral-600 dark:text-neutral-400">
          Setlist remembers who you saw, where, with which openers, and what they played — so
          your end-of-year wrap-up actually has the receipts.
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-medium">Recent concerts</h2>
        <ul className="space-y-3">
          {recent.map((c) => (
            <li key={c.id} className="flex items-baseline justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
              <div>
                <Link href={`/artists/${c.tour.artist.slug}`} className="font-medium hover:underline">
                  {c.tour.artist.name}
                </Link>
                <span className="ml-2 text-sm text-neutral-500">{c.tour.name}</span>
                <div className="text-sm text-neutral-600 dark:text-neutral-400">
                  <Link href={`/venues/${c.venue.slug}`} className="hover:underline">{c.venue.name}</Link>
                  <span> · {c.venue.city}{c.venue.state ? `, ${c.venue.state}` : ''}</span>
                </div>
              </div>
              <div className="text-right text-sm">
                <div>{c.date.toISOString().slice(0, 10)}</div>
                <div className="text-neutral-500">{c._count.attendees} attendee{c._count.attendees === 1 ? '' : 's'}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

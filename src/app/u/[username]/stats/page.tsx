import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { topArtistsForUser, showsByCityForUser, showsPerMonth, userTotals } from '@/lib/stats';

export const dynamic = 'force-dynamic';

export default async function StatsPage({ params }: { params: { username: string } }) {
  const user = await db.user.findUnique({ where: { username: params.username } });
  if (!user) notFound();

  const [totals, byArtist, byCity, byMonth] = await Promise.all([
    userTotals(params.username),
    topArtistsForUser(params.username, 10),
    showsByCityForUser(params.username),
    showsPerMonth(params.username),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold">@{user.username}&rsquo;s stats</h1>
        <p className="text-neutral-500">All aggregates computed with raw SQL on Postgres.</p>
      </header>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Shows" value={totals.total_shows} />
        <Stat label="Artists" value={totals.unique_artists} />
        <Stat label="Venues" value={totals.unique_venues} />
        <Stat label="Cities" value={totals.unique_cities} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-medium">Top artists</h2>
        {byArtist.length === 0 ? (
          <p className="text-neutral-500">no shows yet</p>
        ) : (
          <ol className="space-y-1">
            {byArtist.map((row) => (
              <li key={row.artist_id} className="flex justify-between border-b border-neutral-200 py-1 dark:border-neutral-800">
                <Link href={`/artists/${row.artist_slug}`} className="hover:underline">{row.artist_name}</Link>
                <span className="text-neutral-600 dark:text-neutral-400">{row.shows}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-medium">By city</h2>
        <ul className="space-y-1">
          {byCity.map((row) => (
            <li key={`${row.city}-${row.country}`} className="flex justify-between border-b border-neutral-200 py-1 dark:border-neutral-800">
              <span>{row.city}, {row.country}</span>
              <span className="text-neutral-600 dark:text-neutral-400">{row.shows}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-medium">By month</h2>
        <ul className="space-y-1">
          {byMonth.map((row) => (
            <li key={row.month} className="flex justify-between border-b border-neutral-200 py-1 dark:border-neutral-800">
              <span>{row.month}</span>
              <span className="text-neutral-600 dark:text-neutral-400">{row.shows}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="text-xs uppercase tracking-wide text-neutral-500">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

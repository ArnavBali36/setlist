import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function VenuesPage() {
  const venues = await db.venue.findMany({
    orderBy: [{ city: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { concerts: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Venues</h1>
      <ul className="space-y-2">
        {venues.map((v) => (
          <li key={v.id} className="flex justify-between rounded border border-neutral-200 p-3 dark:border-neutral-800">
            <div>
              <Link href={`/venues/${v.slug}`} className="font-medium hover:underline">{v.name}</Link>
              <div className="text-sm text-neutral-500">{v.city}{v.state ? `, ${v.state}` : ''}, {v.country}{v.capacity ? ` · cap ${v.capacity.toLocaleString()}` : ''}</div>
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">{v._count.concerts} concert{v._count.concerts === 1 ? '' : 's'}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

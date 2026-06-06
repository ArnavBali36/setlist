import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ArtistsPage() {
  const artists = await db.artist.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { tours: true, songs: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Artists</h1>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {artists.map((a) => (
          <li key={a.id} className="rounded border border-neutral-200 p-4 dark:border-neutral-800">
            <Link href={`/artists/${a.slug}`} className="text-lg font-medium hover:underline">{a.name}</Link>
            {a.genre && <div className="text-sm text-neutral-500">{a.genre}{a.formedYear ? ` · since ${a.formedYear}` : ''}</div>}
            <div className="mt-2 text-xs text-neutral-500">{a._count.tours} tour{a._count.tours === 1 ? '' : 's'} · {a._count.songs} song{a._count.songs === 1 ? '' : 's'}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

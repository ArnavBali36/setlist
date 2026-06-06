# Setlist

A concert tracker. Log the shows you go to, the openers, the setlist; see
real Postgres-backed stats on what your year actually looked like.

Built specifically as a relational-data project — the domain naturally has joins,
many-to-many, and aggregates that don't work well in document stores.

## Stack

- **Next.js 14** (App Router, server components)
- **Postgres** + **Prisma** (typed ORM, migrations)
- Hand-written SQL via `prisma.$queryRaw` for the aggregate pages
- **Tailwind CSS**
- **Zod** for API payload validation

## Schema

```
User ──┬──< Attendance >── Concert ──┬── Tour ──< Artist
       │                             │
       │                             └── Venue
       │
       └  (also writes to ConcertOpener, SetlistEntry below)

Artist ──< Tour ──< Concert
Artist ──< Song   ──< SetlistEntry >── Concert
Artist ──< ConcertOpener >── Concert
```

Why each relationship is the way it is:

| Relationship | Cardinality | Why |
|---|---|---|
| `Tour ← Concert` | 1:N | A concert belongs to one tour; a tour has many dates |
| `Venue ← Concert` | 1:N (RESTRICT) | Deleting a venue with shows on file would orphan history — block it |
| `Concert ↔ Artist` (openers) | M:N via `ConcertOpener` | A show can have multiple openers, an artist can open many shows; the slot column orders them |
| `Concert ↔ Song` (setlist) | M:N via `SetlistEntry` | A song can appear in many setlists; encore flag lives on the join |
| `User ↔ Concert` (attendance) | M:N via `Attendance` | Rating + notes belong on the join, not on User or Concert |

The compound primary keys (`@@id`) and composite unique constraints (`@@unique`)
are deliberately chosen to make duplicate rows representable only at the
schema-violation level — e.g. a setlist can't have two songs at the same
position in the same concert.

## Indexes

Designed around the actual queries the app runs:

- `Concert(date)` — ordering recent concerts on the home page
- `Concert(venueId, date)` — listing a venue's history chronologically
- `Tour(artistId, year)` — listing an artist's tours newest-first
- `Song(title)`, `Venue(name)`, `Artist(name)` — search-by-name (search UI is a TODO; indexes ready)
- `Attendance(userId, createdAt)` — user's recent activity

## The SQL that powers `/u/[username]/stats`

Four aggregate queries, all in [src/lib/stats.ts](src/lib/stats.ts), written as
parameterized `$queryRaw` because Prisma's groupBy doesn't compose well across
joins this deep:

- **Top artists** — `JOIN Attendance → Concert → Tour → Artist`, `GROUP BY artist`, `COUNT(*)`
- **By city** — `JOIN Attendance → Concert → Venue`, `GROUP BY city,country`
- **By month** — `TO_CHAR(date, 'YYYY-MM')` then group
- **Totals** — `COUNT(DISTINCT)` across artist/venue/city + `AVG(rating)`

## Run it locally

```bash
# 1. start a Postgres (any way — Docker is fine):
docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres --name setlist-pg postgres:16

# 2. point at it:
cp .env.example .env.local

# 3. install + push schema + seed:
npm install
npm run db:push
npm run db:seed

# 4. run:
npm run dev
# → http://localhost:3000
#   /              recent shows
#   /concerts      all shows
#   /artists       artists list
#   /artists/radiohead
#   /venues
#   /u/arnav/stats  ← the SQL aggregate page
```

## API

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/attendances` | `{ username, concertId, rating?, notes? }` | Idempotent upsert on `(userId, concertId)` |

## License

MIT

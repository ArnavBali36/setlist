import { db } from './db';

export interface ArtistCount {
  artist_id: string;
  artist_name: string;
  artist_slug: string;
  shows: number;
}

export interface VenueCityCount {
  city: string;
  country: string;
  shows: number;
}

export interface MonthlyCount {
  month: string;
  shows: number;
}

export async function topArtistsForUser(username: string, limit = 10): Promise<ArtistCount[]> {
  return db.$queryRaw<ArtistCount[]>`
    SELECT
      a.id              AS artist_id,
      a.name            AS artist_name,
      a.slug            AS artist_slug,
      COUNT(*)::int     AS shows
    FROM "Attendance" att
    JOIN "Concert"    c ON c.id        = att."concertId"
    JOIN "Tour"       t ON t.id        = c."tourId"
    JOIN "Artist"     a ON a.id        = t."artistId"
    JOIN "User"       u ON u.id        = att."userId"
    WHERE u.username = ${username}
    GROUP BY a.id, a.name, a.slug
    ORDER BY shows DESC, a.name ASC
    LIMIT ${limit};
  `;
}

export async function showsByCityForUser(username: string): Promise<VenueCityCount[]> {
  return db.$queryRaw<VenueCityCount[]>`
    SELECT
      v.city,
      v.country,
      COUNT(*)::int AS shows
    FROM "Attendance" att
    JOIN "Concert"    c ON c.id = att."concertId"
    JOIN "Venue"      v ON v.id = c."venueId"
    JOIN "User"       u ON u.id = att."userId"
    WHERE u.username = ${username}
    GROUP BY v.city, v.country
    ORDER BY shows DESC, v.city ASC;
  `;
}

export async function showsPerMonth(username: string): Promise<MonthlyCount[]> {
  return db.$queryRaw<MonthlyCount[]>`
    SELECT
      TO_CHAR(c.date, 'YYYY-MM') AS month,
      COUNT(*)::int              AS shows
    FROM "Attendance" att
    JOIN "Concert" c ON c.id = att."concertId"
    JOIN "User"    u ON u.id = att."userId"
    WHERE u.username = ${username}
    GROUP BY TO_CHAR(c.date, 'YYYY-MM')
    ORDER BY month DESC;
  `;
}

export async function userTotals(username: string) {
  const rows = await db.$queryRaw<Array<{
    total_shows: number;
    unique_artists: number;
    unique_venues: number;
    unique_cities: number;
    avg_rating: number | null;
  }>>`
    SELECT
      COUNT(*)::int                                   AS total_shows,
      COUNT(DISTINCT t."artistId")::int               AS unique_artists,
      COUNT(DISTINCT c."venueId")::int                AS unique_venues,
      COUNT(DISTINCT v.city || '|' || v.country)::int AS unique_cities,
      AVG(att.rating)::float                          AS avg_rating
    FROM "Attendance" att
    JOIN "Concert" c ON c.id = att."concertId"
    JOIN "Tour"    t ON t.id = c."tourId"
    JOIN "Venue"   v ON v.id = c."venueId"
    JOIN "User"    u ON u.id = att."userId"
    WHERE u.username = ${username};
  `;
  return rows[0] ?? { total_shows: 0, unique_artists: 0, unique_venues: 0, unique_cities: 0, avg_rating: null };
}

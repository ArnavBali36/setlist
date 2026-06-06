import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

const attendanceSchema = z.object({
  username: z.string().min(1),
  concertId: z.string().min(1),
  rating: z.number().int().min(1).max(5).optional(),
  notes: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON' }, { status: 400 });
  }

  const parsed = attendanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid payload', issues: parsed.error.flatten() }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { username: parsed.data.username } });
  if (!user) return NextResponse.json({ error: 'user not found' }, { status: 404 });

  const concert = await db.concert.findUnique({ where: { id: parsed.data.concertId } });
  if (!concert) return NextResponse.json({ error: 'concert not found' }, { status: 404 });

  const created = await db.attendance.upsert({
    where: { userId_concertId: { userId: user.id, concertId: concert.id } },
    create: {
      userId: user.id,
      concertId: concert.id,
      rating: parsed.data.rating,
      notes: parsed.data.notes,
    },
    update: {
      rating: parsed.data.rating,
      notes: parsed.data.notes,
    },
  });

  return NextResponse.json(created, { status: 201 });
}

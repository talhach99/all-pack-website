import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Pictures sent from the customer's phone for one studio session (newer than ?after=<id>). Kept for one day. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const s = q.get('s') || '', after = Number(q.get('after')) || 0;
  if (!/^[a-f0-9]{16}$/.test(s)) return Response.json({ items: [] });
  const db = await getDb();
  if (!db) return Response.json({ items: [] });
  const { results } = await db.prepare('SELECT id, url, name FROM studio_drops WHERE session = ? AND id > ? AND at > ? ORDER BY id LIMIT 20').bind(s, after, Date.now() - 86_400_000).all();
  return Response.json({ items: results }, { headers: { 'cache-control': 'no-store' } });
}

import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** A saved design (shared link, or a request's reference) so it can be opened in the studio again. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[a-f0-9]{12}$/.test(id)) return Response.json({ error: 'Not found' }, { status: 404 });
  const db = await getDb();
  const row = db && (await db.prepare('SELECT data FROM studio_designs WHERE id = ?').bind(id).first<{ data: string }>());
  if (!row) return Response.json({ error: 'Not found' }, { status: 404 });
  return new Response(row.data, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

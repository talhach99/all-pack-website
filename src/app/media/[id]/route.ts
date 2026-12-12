import { getDb } from '@/lib/db';
import { MEDIA_ID } from '@/lib/media';

export const dynamic = 'force-dynamic';

// Pictures uploaded in /admin live in D1. Every id is unique and never changes, so after the first visitor
// the response is kept in Cloudflare's edge cache and served without touching the Worker database again.
type EdgeCache = { match(r: Request): Promise<Response | undefined>; put(r: Request, res: Response): Promise<void> };
const edge = (): EdgeCache | null => (globalThis as unknown as { caches?: { default?: EdgeCache } }).caches?.default ?? null;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!MEDIA_ID.test(id)) return new Response('Not found', { status: 404 });
  const cache = edge();
  const key = new Request(new URL(`/media/${id}`, req.url).toString());
  try { const hit = cache && (await cache.match(key)); if (hit) return hit; } catch { /* cache unavailable: fall through */ }
  const db = await getDb();
  const row = db && (await db.prepare('SELECT mime, data FROM media WHERE id = ?').bind(id).first<{ mime: string; data: ArrayBuffer | number[] }>());
  if (!row) return new Response('Not found', { status: 404 });
  const body = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  const res = new Response(body, { headers: { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
  try { if (cache) await cache.put(key, res.clone()); } catch { /* ignore */ }
  return res;
}

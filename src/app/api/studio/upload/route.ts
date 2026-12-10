import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { MEDIA_MAX, MEDIA_TYPES, FONT_TYPES } from '@/lib/media';

export const dynamic = 'force-dynamic';

/**
 * Design Studio uploads from customers (artwork, phone photos and proof pictures).
 * Body is the raw image (resized in the browser); x-name = file name, x-session = phone hand-off code (optional).
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: 'Blocked' }, { status: 403 });
  const db = await getDb();
  if (!db) return Response.json({ error: 'Uploads are not available just now. Please send your file on WhatsApp.' }, { status: 503 });
  const mime = (req.headers.get('content-type') || '').split(';')[0].trim();
  const ext = MEDIA_TYPES[mime] ?? FONT_TYPES[mime];
  if (!ext) return Response.json({ error: 'Please use a PNG, JPG, SVG or WebP picture.' }, { status: 415 });
  const buf = new Uint8Array(await req.arrayBuffer());
  if (buf.byteLength === 0 || buf.byteLength > MEDIA_MAX) return Response.json({ error: 'This file is too large. Please try a smaller picture.' }, { status: 413 });
  const who = await hashIp(clientIp(req));
  if (!(await throttle('studio-upload', who, 80, 3600))) return Response.json({ error: 'Too many uploads in a short time. Please try again in a while.' }, { status: 429 });
  const id = `${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}.${ext}`;
  let name = 'artwork'; try { name = decodeURIComponent(req.headers.get('x-name') || 'artwork').slice(0, 120); } catch { /* keep default */ }
  const url = `/media/${id}`;
  const stmts = [db.prepare('INSERT INTO media (id, name, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, `Studio: ${name}`, mime, buf.byteLength, buf, Date.now())];
  const session = req.headers.get('x-session') || '';
  if (/^[a-f0-9]{16}$/.test(session) && MEDIA_TYPES[mime]) stmts.push(db.prepare('INSERT INTO studio_drops (session, url, name, at) VALUES (?, ?, ?, ?)').bind(session, url, name, Date.now()));
  await db.batch(stmts);
  return Response.json({ ok: true, url, name }, { headers: { 'cache-control': 'no-store' } });
}

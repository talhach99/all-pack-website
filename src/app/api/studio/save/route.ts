import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Saves a Design Studio design and returns its id, for "save and share a link" (/studio?d=<id>). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: 'Blocked' }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 400_000) return Response.json({ error: 'This design is too large to save.' }, { status: 413 });
  try { const j = JSON.parse(raw); if (!j || typeof j !== 'object' || !j.product || !j.design) throw new Error(); } catch { return Response.json({ error: 'Invalid design' }, { status: 400 }); }
  const db = await getDb();
  if (!db) return Response.json({ error: 'Saving is not available just now.' }, { status: 503 });
  const who = await hashIp(clientIp(req));
  if (!(await throttle('studio-save', who, 40, 3600))) return Response.json({ error: 'Too many saves. Please try again later.' }, { status: 429 });
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  await db.prepare('INSERT INTO studio_designs (id, created_at, data) VALUES (?, ?, ?)').bind(id, Date.now(), raw).run();
  return Response.json({ ok: true, id });
}

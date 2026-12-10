import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { MEDIA_ID } from '@/lib/media';

export const dynamic = 'force-dynamic';

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const media = (v: unknown) => (typeof v === 'string' && v.startsWith('/media/') && MEDIA_ID.test(v.slice(7)) ? v : '');

/** A finished Design Studio design: saved in full and added to the admin inbox as an enquiry. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: 'Blocked' }, { status: 403 });
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return Response.json({ error: 'Invalid request' }, { status: 400 }); }
  if (clip(b.website, 50) || Number(b.elapsed) < 4000) return Response.json({ ok: true });
  const name = clip(b.name, 120), email = clip(b.email, 200), whatsapp = clip(b.whatsapp, 40), company = clip(b.company, 160);
  const digits = whatsapp.replace(/\D/g, '');
  if (name.length < 2) return Response.json({ error: 'Please enter your name.', field: 'name' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ error: 'Please enter a valid email address.', field: 'email' }, { status: 400 });
  if (digits.length < 10 || digits.length > 15 || !/^[+\d\s()-]+$/.test(whatsapp)) return Response.json({ error: 'Please enter a valid WhatsApp number, for example 0321 1234567.', field: 'whatsapp' }, { status: 400 });
  const db = await getDb();
  if (!db) return Response.json({ error: 'We could not save your design just now. Please message us on WhatsApp instead.' }, { status: 503 });
  const who = await hashIp(clientIp(req));
  if (!(await throttle('enquiry', who, 5, 3600))) return Response.json({ error: 'You have sent several requests recently. Please try again later or message us on WhatsApp.' }, { status: 429 });

  const intent = ({ quote: 'Quote request', order: 'Ready to order', question: 'Question' } as Record<string, string>)[clip(b.intent, 20)] ?? 'Quote request';
  const proofs = (Array.isArray(b.proofs) ? b.proofs : []).slice(0, 12).map(p => ({ side: clip((p as Record<string, unknown>)?.side, 60), url: media((p as Record<string, unknown>)?.url) })).filter(p => p.url);
  const files = (Array.isArray(b.files) ? b.files : []).slice(0, 30).map(media).filter(Boolean);
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  const design = typeof b.design === 'object' && b.design ? JSON.stringify(b.design) : '{}';
  if (design.length > 400_000) return Response.json({ error: 'This design is too large to send. Please remove some items or message us on WhatsApp.' }, { status: 413 });
  const lines = [
    `DESIGN STUDIO · ${intent} · ref ${id}`,
    company && `Company: ${company}`,
    `Product: ${clip(b.product, 120)}`,
    `Size: ${clip(b.size, 120)}`,
    `Material: ${clip(b.material, 120)}`,
    `Printing: ${clip(b.method, 120)}`,
    `Quantity: ${clip(b.qty, 40) || 'not given'}`,
    Array.isArray(b.finishes) && b.finishes.length ? `Finishes: ${(b.finishes as unknown[]).map(x => ({ gold: 'gold foil', silver: 'silver foil', rosegold: 'rose gold foil', spotuv: 'spot UV', emboss: 'embossing' } as Record<string, string>)[String(x)] ?? '').filter(Boolean).join(', ')}` : '',
    b.designHelp ? 'Customer asked our designers to help with the design.' : '',
    clip(b.notes, 3000) && `\nNotes:\n${clip(b.notes, 3000)}`,
    proofs.length ? `\nDesign (one picture per side):\n${proofs.map(p => `${p.side}: ${p.url}`).join('\n')}` : '',
    files.length ? `\nCustomer's original files:\n${files.join('\n')}` : '',
  ].filter(Boolean).join('\n');
  await db.batch([
    db.prepare('INSERT INTO studio_designs (id, created_at, data) VALUES (?, ?, ?)').bind(id, Date.now(), design),
    db.prepare('INSERT INTO enquiries (created_at, name, email, whatsapp, message, source, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(Date.now(), name, email, whatsapp, lines, 'studio', who),
  ]);
  return Response.json({ ok: true, ref: id });
}

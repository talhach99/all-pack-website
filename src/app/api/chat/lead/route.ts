import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { utcDay } from '@/lib/chatbot';

export const dynamic = 'force-dynamic';

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Quote request from inside the chat: saved as an inquiry (source "chatbot") with the conversation attached. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: 'Blocked' }, { status: 403 });
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return Response.json({ error: 'Invalid request' }, { status: 400 }); }
  if (clip(b.website, 50)) return Response.json({ ok: true });
  const session = clip(b.session, 40).replace(/[^a-z0-9-]/gi, '');
  const name = clip(b.name, 120), contact = clip(b.contact, 200), note = clip(b.note, 1500);
  if (name.length < 2) return Response.json({ error: 'Please enter your name.', field: 'name' }, { status: 400 });
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
  const digits = contact.replace(/\D/g, '');
  const isPhone = !isEmail && /^[+\d\s()-]+$/.test(contact) && digits.length >= 10 && digits.length <= 15;
  if (!isEmail && !isPhone) return Response.json({ error: 'Please enter an email address or a WhatsApp number.', field: 'contact' }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: 'We could not save your details just now. Please message us on WhatsApp.' }, { status: 503 });
  const who = await hashIp(clientIp(req));
  if (!(await throttle('chat-lead', who, 4, 3600))) return Response.json({ error: 'You have already sent your details. Our team will be in touch soon.' }, { status: 429 });

  let transcript = '';
  if (session) {
    const { results } = await db.prepare('SELECT role, text FROM chat_messages WHERE session = ? ORDER BY id DESC LIMIT 24').bind(session).all<{ role: string; text: string }>();
    transcript = results.reverse().map(m => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`).join('\n');
  }
  const message = [
    'Quote request from the website chat assistant.',
    note && `Customer note: ${note}`,
    transcript && `\nConversation:\n${transcript.slice(-3500)}`,
  ].filter(Boolean).join('\n');

  await db.prepare('INSERT INTO enquiries (created_at, name, email, whatsapp, message, source, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(Date.now(), name, isEmail ? contact : '', isPhone ? contact : '', message, 'chatbot', who).run();
  if (session) await db.prepare('INSERT INTO chat_messages (session, role, text, at, page, ip_hash) VALUES (?, ?, ?, ?, ?, ?)').bind(session, 'lead', `${name} · ${contact}${note ? ` · ${note}` : ''}`, Date.now(), '', who).run();
  await db.prepare('INSERT INTO chat_usage (day, leads) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET leads = leads + 1').bind(utcDay()).run().catch(() => null);
  return Response.json({ ok: true });
}

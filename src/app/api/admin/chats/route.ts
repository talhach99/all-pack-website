import { guard } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { DAILY_NEURON_LIMIT } from '@/lib/chatbot';

export const dynamic = 'force-dynamic';
const noStore = { 'cache-control': 'no-store' };

/** Chatbot conversations and daily usage for the admin. ?session=<id> returns one full conversation. */
export async function GET(req: Request) {
  const denied = await guard(req); if (denied) return denied;
  const db = await getDb();
  if (!db) return Response.json({ dbConnected: false, sessions: [], usage: [] }, { headers: noStore });
  const session = new URL(req.url).searchParams.get('session');
  if (session) {
    const { results } = await db.prepare('SELECT role, text, at, page FROM chat_messages WHERE session = ? ORDER BY id').bind(session).all();
    return Response.json({ messages: results }, { headers: noStore });
  }
  const { results: sessions } = await db.prepare(`
    SELECT session, MIN(at) AS started, MAX(at) AS last, SUM(role = 'user') AS questions, MAX(role = 'lead') AS lead,
      (SELECT text FROM chat_messages m2 WHERE m2.session = m.session AND m2.role = 'user' ORDER BY id LIMIT 1) AS first,
      (SELECT page FROM chat_messages m3 WHERE m3.session = m.session ORDER BY id LIMIT 1) AS page
    FROM chat_messages m GROUP BY session ORDER BY last DESC LIMIT 200`).all();
  const { results: usage } = await db.prepare('SELECT day, neurons, messages, leads FROM chat_usage ORDER BY day DESC LIMIT 14').all();
  return Response.json({ dbConnected: true, sessions, usage, limit: DAILY_NEURON_LIMIT }, { headers: noStore });
}

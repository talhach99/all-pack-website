import { getCloudflareContext } from '@opennextjs/cloudflare';
import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getSite } from '@/lib/site';
import { DAILY_NEURON_LIMIT, MODELS, NEURONS_PER_ANSWER_GUESS, extractText, getIndex, neuronsFor, parseReply, retrieve, roughTokens, systemPrompt, utcDay, wantsPerson, wantsQuote, type Action } from '@/lib/chatbot';

export const dynamic = 'force-dynamic';

type Msg = { role: 'user' | 'assistant'; content: string };
type AiResult = { usage?: { prompt_tokens?: number; completion_tokens?: number; input_tokens?: number; output_tokens?: number } } & Record<string, unknown>;
type Ai = { run(model: string, input: Record<string, unknown>): Promise<AiResult> };

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } });

/** Models that just failed are skipped for an hour (per worker instance), so visitors don't wait on a broken one. */
const down = new Map<string, number>();
const withTimeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`timed out after ${ms} ms`)), ms))]);

function getAi(): Ai | null {
  try { return ((getCloudflareContext().env as unknown as { AI?: Ai }).AI) ?? null; } catch { return null; }
}

/** Polite reply used when the AI is off for the day (free allowance protected), unavailable, or over the visitor limit. */
function fallback(text: string, extra: Action[] = []) {
  return json({ reply: text, actions: [{ type: 'quote' }, { type: 'whatsapp' }, ...extra], suggestions: [], offline: true });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: 'Blocked' }, 403);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const session = clip(b.session, 40).replace(/[^a-z0-9-]/gi, '');
  const page = clip(b.page, 120);
  const history: Msg[] = (Array.isArray(b.messages) ? b.messages : [])
    .filter((m): m is Msg => !!m && typeof m === 'object' && ((m as Msg).role === 'user' || (m as Msg).role === 'assistant') && typeof (m as Msg).content === 'string')
    .slice(-7).map(m => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 700 : 700) }));
  const last = history[history.length - 1];
  if (!session || !last || last.role !== 'user' || last.content.trim().length < 1) return json({ error: 'Please type a question.' }, 400);

  const site = await getSite();
  const busyText = site.copy['chat.busy'];
  const db = await getDb();
  const who = await hashIp(clientIp(req));
  const day = utcDay();

  // Per-visitor limits keep one person (or a bot) from using up the free daily allowance.
  if (!(await throttle('chat', who, 25, 3600)) || !(await throttle('chat-day', who, 70, 86400))) {
    return fallback('You have sent a lot of messages in a short time. To keep helping you, please leave your details below or message our team on WhatsApp.');
  }

  const log = async (role: string, text: string) => {
    if (!db) return;
    try { await db.prepare('INSERT INTO chat_messages (session, role, text, at, page, ip_hash) VALUES (?, ?, ?, ?, ?, ?)').bind(session, role, text.slice(0, 4000), Date.now(), page, who).run(); } catch { /* logging is best-effort */ }
  };
  await log('user', last.content);

  // Daily budget guard: never go past the free allowance.
  let used = 0;
  if (db) {
    try { used = (await db.prepare('SELECT neurons FROM chat_usage WHERE day = ?').bind(day).first<{ neurons: number }>())?.neurons ?? 0; } catch { used = 0; }
  }
  const ai = getAi();
  if (!ai || used + NEURONS_PER_ANSWER_GUESS > DAILY_NEURON_LIMIT) {
    await log('assistant', busyText);
    return fallback(busyText);
  }

  // Retrieval: the question plus the previous question, so follow-ups ("what about kraft?") keep their topic.
  const prevUser = [...history].reverse().filter(m => m.role === 'user').slice(1, 2).map(m => m.content).join(' ');
  const index = getIndex(site);
  const found = retrieve(index, `${last.content} ${last.content} ${prevUser}`);
  const system = systemPrompt(site, found, page);
  const messages = [{ role: 'system', content: system }, ...history];

  let raw = '', spent = 0;
  for (const model of MODELS) {
    if ((down.get(model.id) ?? 0) > Date.now()) continue;
    try {
      const r = await withTimeout(ai.run(model.id, { messages, max_tokens: 450, temperature: 0.3 }), 20000);
      const text = extractText(r);
      const inTok = r.usage?.prompt_tokens ?? r.usage?.input_tokens ?? roughTokens(messages.map(m => m.content).join('\n'));
      const outTok = r.usage?.completion_tokens ?? r.usage?.output_tokens ?? roughTokens(text);
      spent += neuronsFor(model, inTok, outTok);
      if (parseReply(text, new Set()).text.length > 0) { raw = text; break; }
      console.error('chat model empty', model.id, JSON.stringify(r).slice(0, 600));
      down.set(model.id, Date.now() + 3600_000);
    } catch (e) {
      console.error('chat model failed', model.id, (e as Error).message);
      down.set(model.id, Date.now() + 3600_000);
    }
  }

  if (db) {
    try { await db.prepare('INSERT INTO chat_usage (day, neurons, messages) VALUES (?, ?, 1) ON CONFLICT(day) DO UPDATE SET neurons = neurons + ?, messages = messages + 1').bind(day, spent, spent).run(); } catch { /* ignore */ }
    if (Math.random() < 0.02) { try { await db.prepare('DELETE FROM chat_messages WHERE at < ?').bind(Date.now() - 120 * 86400_000).run(); } catch { /* ignore */ } }
  }

  const allowed = new Set(index.chunks.map(c => c.url).filter(Boolean));
  const parsed = parseReply(raw, allowed);
  if (!parsed.text) {
    const sorry = 'Sorry, I could not answer that just now. Our team can help you directly: leave your details below or message us on WhatsApp.';
    await log('assistant', sorry);
    return fallback(sorry);
  }
  // Safety nets in case the model forgot an obvious button.
  if (wantsQuote(last.content) && !parsed.actions.some(a => a.type === 'quote')) parsed.actions.unshift({ type: 'quote' });
  if (wantsPerson(last.content) && !parsed.actions.some(a => a.type === 'whatsapp')) parsed.actions.push({ type: 'whatsapp' });

  await log('assistant', parsed.text);
  return json({ reply: parsed.text, actions: parsed.actions.slice(0, 4), suggestions: parsed.suggestions });
}

import { getCloudflareContext } from '@opennextjs/cloudflare';
import { sameOrigin, clientIp, hashIp } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getSite } from '@/lib/site';
import { DAILY_NEURON_LIMIT, MODELS, NEURONS_PER_ANSWER_GUESS, buildInstant, contentKey, extractText, fillSuggestions, getIndex, neuronsFor, parseReply, retrieve, roughTokens, systemPrompt, utcDay, wantsPerson, wantsQuote, type Action, type Model } from '@/lib/chatbot';
import { matchInstant, normQ, smallTalk } from '@/lib/chat-instant';

export const dynamic = 'force-dynamic';

type Msg = { role: 'user' | 'assistant'; content: string };
type Usage = { prompt_tokens?: number; completion_tokens?: number; input_tokens?: number; output_tokens?: number };
type Ai = { run(model: string, input: Record<string, unknown>): Promise<unknown> };

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } });

/** Models that just failed are skipped for an hour (per worker instance), so visitors don't wait on a broken one. */
const down = new Map<string, number>();
const withTimeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`timed out after ${ms} ms`)), ms))]);

function getAi(): Ai | null {
  try { return ((getCloudflareContext().env as unknown as { AI?: Ai }).AI) ?? null; } catch { return null; }
}
function waitUntil(p: Promise<unknown>) { try { getCloudflareContext().ctx.waitUntil(p); } catch { void p; } }

/** Polite reply used when the AI is off for the day (free allowance protected), unavailable, or over the visitor limit. */
function fallback(text: string, extra: Action[] = []) {
  return json({ reply: text, actions: [{ type: 'quote' }, { type: 'email' }, ...extra], suggestions: [], offline: true });
}

/** Reads a Workers AI streamed reply (server-sent events) and calls onText for each piece of text. */
async function readStream(body: ReadableStream<Uint8Array>, onText: (t: string) => void, firstTokenMs: number): Promise<{ text: string; usage?: Usage }> {
  const reader = body.getReader(); const dec = new TextDecoder();
  let buf = '', text = '', usage: Usage | undefined, gotFirst = false;
  const started = Date.now();
  for (;;) {
    const left = gotFirst ? 25000 : Math.max(1000, firstTokenMs - (Date.now() - started));
    const { value, done } = await withTimeout(reader.read(), left);
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return { text, usage };
      try {
        const p = JSON.parse(data) as { response?: string; choices?: { delta?: { content?: string } }[]; usage?: Usage };
        const piece = typeof p.response === 'string' ? p.response : (p.choices?.[0]?.delta?.content ?? '');
        if (p.usage) usage = p.usage;
        if (piece) { text += piece; gotFirst = true; onText(piece); }
      } catch { /* partial line */ }
    }
  }
  return { text, usage };
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: 'Blocked' }, 403);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const session = clip(b.session, 40).replace(/[^a-z0-9-]/gi, '');
  const page = clip(b.page, 120);
  const history: Msg[] = (Array.isArray(b.messages) ? b.messages : [])
    .filter((m): m is Msg => !!m && typeof m === 'object' && ((m as Msg).role === 'user' || (m as Msg).role === 'assistant') && typeof (m as Msg).content === 'string')
    .slice(-7).map(m => ({ role: m.role, content: m.content.slice(0, 700) }));
  const last = history[history.length - 1];
  if (!session || !last || last.role !== 'user' || last.content.trim().length < 1) return json({ error: 'Please type a question.' }, 400);

  const site = await getSite();
  const db = await getDb();
  const who = await hashIp(clientIp(req));
  const day = utcDay();
  const log = (role: string, text: string) => db ? db.prepare('INSERT INTO chat_messages (session, role, text, at, page, ip_hash) VALUES (?, ?, ?, ?, ?, ?)').bind(session, role, text.slice(0, 4000), Date.now(), page, who).run().catch(() => null) : Promise.resolve(null);
  const count = (neurons: number) => db ? db.prepare('INSERT INTO chat_usage (day, neurons, messages) VALUES (?, ?, 1) ON CONFLICT(day) DO UPDATE SET neurons = neurons + ?, messages = messages + 1').bind(day, neurons, neurons).run().catch(() => null) : Promise.resolve(null);

  // 1. Instant answers (greetings, FAQs, owner Q&As): no AI, no allowance used. The browser normally answers these itself.
  const instant = buildInstant(site);
  const st = smallTalk(last.content);
  const hit = st ? null : matchInstant(instant, last.content);
  if (st || hit) {
    const reply = st ? st.a : hit!.a;
    waitUntil(Promise.all([log('user', last.content), log('assistant', reply), count(0)]));
    return json({ reply, actions: st ? [] : hit!.actions, suggestions: st ? instant.slice(4, 7).map(i => i.q) : hit!.suggestions, instant: true });
  }

  // One round of database reads, all at once: visitor limits, answer cache and today's AI usage.
  const firstTurn = history.filter(m => m.role === 'user').length === 1;
  const cacheKey = firstTurn ? `${contentKey(site)}|${normQ(last.content)}` : '';
  const now = Date.now();
  const [limits, cacheRow, usageRow] = db ? await Promise.all([
    db.prepare("SELECT SUM(at > ?) AS hour, COUNT(*) AS day FROM attempts WHERE kind = 'chat' AND who = ? AND at > ?").bind(now - 3600_000, who, now - 86400_000).first<{ hour: number | null; day: number }>().catch(() => null),
    cacheKey ? db.prepare('SELECT value, at FROM chat_cache WHERE key = ?').bind(cacheKey).first<{ value: string; at: number }>().catch(() => null) : Promise.resolve(null),
    db.prepare('SELECT neurons FROM chat_usage WHERE day = ?').bind(day).first<{ neurons: number }>().catch(() => null),
  ]) : [null, null, null];

  // Per-visitor limits keep one person (or a bot) from using up the free daily allowance.
  if ((limits?.hour ?? 0) >= 25 || (limits?.day ?? 0) >= 70) {
    return fallback('You have sent a lot of messages in a short time. To keep helping you, please leave your details below or email our team.');
  }
  if (db) waitUntil(db.prepare("INSERT INTO attempts (kind, who, at) VALUES ('chat', ?, ?)").bind(who, now).run().catch(() => null));

  // 2. Same first question asked before (and site unchanged): answer from the cache, instantly and free.
  if (cacheRow && now - cacheRow.at < 7 * 86400_000) {
    const v = JSON.parse(cacheRow.value) as { reply: string; actions: Action[]; suggestions: string[] };
    waitUntil(Promise.all([log('user', last.content), log('assistant', v.reply), count(0)]));
    return json({ ...v, actions: v.actions.filter(a => ['quote', 'studio', 'email', 'page'].includes(a.type)), cached: true });
  }

  // 3. AI answer, streamed so the first words appear in about a second.
  const used = usageRow?.neurons ?? 0;
  const ai = getAi();
  if (!ai || used + NEURONS_PER_ANSWER_GUESS > DAILY_NEURON_LIMIT) {
    waitUntil(Promise.all([log('user', last.content), log('assistant', site.copy['chat.busy'])]));
    return fallback(site.copy['chat.busy']);
  }

  // Retrieval: the question plus the previous question, so follow-ups ("what about kraft?") keep their topic.
  const prevUser = [...history].reverse().filter(m => m.role === 'user').slice(1, 2).map(m => m.content).join(' ');
  const index = getIndex(site);
  const found = retrieve(index, `${last.content} ${last.content} ${prevUser}`);
  const messages = [{ role: 'system', content: systemPrompt(site, found, page) }, ...history];
  const allowed = new Set(index.chunks.map(c => c.url).filter(Boolean));
  const asked = history.filter(m => m.role === 'user').map(m => m.content);

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const send = (o: unknown) => ctrl.enqueue(enc.encode(`${JSON.stringify(o)}\n`));
      let raw = '', spent = 0, model: Model | null = null;
      for (const m of MODELS) {
        if ((down.get(m.id) ?? 0) > Date.now()) continue;
        try {
          const res = await withTimeout(ai.run(m.id, { messages, max_tokens: 450, temperature: 0.3, stream: true }), 9000);
          let r: { text: string; usage?: Usage };
          if (res instanceof ReadableStream) r = await readStream(res as ReadableStream<Uint8Array>, t => send({ t: 'd', v: t }), 9000);
          else { const text = extractText(res); r = { text, usage: (res as { usage?: Usage }).usage }; if (text) send({ t: 'd', v: text }); }
          const inTok = r.usage?.prompt_tokens ?? r.usage?.input_tokens ?? roughTokens(messages.map(x => x.content).join('\n'));
          const outTok = r.usage?.completion_tokens ?? r.usage?.output_tokens ?? roughTokens(r.text);
          spent += neuronsFor(m, inTok, outTok);
          if (r.text.trim()) { raw = r.text; model = m; break; }
          down.set(m.id, Date.now() + 3600_000);
        } catch (e) {
          console.error('chat model failed', m.id, (e as Error).message);
          if (raw) break; // some text was already shown: finish with it
          down.set(m.id, Date.now() + 3600_000);
          send({ t: 'reset' });
        }
      }
      const parsed = parseReply(raw, allowed);
      let reply = parsed.text, actions = parsed.actions;
      if (!reply) { reply = 'Sorry, I could not answer that just now. Our team can help you directly: leave your details below or email us.'; actions = [{ type: 'quote' }, { type: 'email' }]; }
      if (wantsQuote(last.content) && !actions.some(a => a.type === 'quote')) actions.unshift({ type: 'quote' });
      // The model sometimes forgets the buttons: offer a quote plus the page the answer came from.
      if (parsed.text && !actions.length) {
        actions.push({ type: 'quote' });
        const top = found.find(c => /^(cat|ind):/.test(c.id) || c.id === 'finishes' || c.id === 'materials');
        if (top) actions.push({ type: 'page', href: top.url, label: top.title.replace(/ packaging$/, '').slice(0, 28) });
      }
      if (wantsPerson(last.content) && !actions.some(a => a.type === 'email')) actions.push({ type: 'email' });
      const suggestions = fillSuggestions(parsed.suggestions, found, instant, asked);
      const final = { reply, actions: actions.slice(0, 4), suggestions };
      send({ t: 'done', ...final });
      ctrl.close();
      const jobs: Promise<unknown>[] = [log('user', last.content), log('assistant', reply), count(spent)];
      if (cacheKey && db && model && parsed.text) jobs.push(db.prepare('INSERT INTO chat_cache (key, value, at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, at = excluded.at').bind(cacheKey, JSON.stringify(final), Date.now()).run().catch(() => null));
      if (db && Math.random() < 0.02) jobs.push(db.prepare('DELETE FROM chat_messages WHERE at < ?').bind(Date.now() - 120 * 86400_000).run().catch(() => null), db.prepare('DELETE FROM chat_cache WHERE at < ?').bind(Date.now() - 7 * 86400_000).run().catch(() => null));
      waitUntil(Promise.all(jobs));
    },
  });
  return new Response(stream, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
}

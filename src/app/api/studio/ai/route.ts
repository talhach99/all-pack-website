import { getCloudflareContext } from '@opennextjs/cloudflare';
import { sameOrigin, clientIp, hashIp, throttle } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { DAILY_NEURON_LIMIT, MODELS, extractText, neuronsFor, roughTokens, utcDay } from '@/lib/chatbot';

export const dynamic = 'force-dynamic';

/**
 * Design Studio AI box: the customer types a change in plain words ("make the logo gold foil and add our website on the
 * front") and gets back a short list of edits that the studio applies (one undo step). Never creates a design unless asked.
 * Model: Claude Haiku 5.5 when ANTHROPIC_API_KEY is set (owner pick, Dec 2026), otherwise the free Workers AI model,
 * which shares the chatbot's daily free allowance.
 */
type Ai = { run(model: string, input: Record<string, unknown>): Promise<unknown> };
type Env = { AI?: Ai; ANTHROPIC_API_KEY?: string };
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } });
const env = (): Env => { try { return getCloudflareContext().env as unknown as Env; } catch { return {}; } };
const HAIKU = 'claude-haiku-5-5';

const SYSTEM = `You edit packaging and print designs in the ALL PACK design studio. The customer writes what they want; you answer ONLY with JSON:
{"reply": "<one short friendly sentence saying what you changed, US English>", "ops": [ ... ]}
Positions and sizes are fractions of the side: x and y from 0 (left/top) to 1 (right/bottom), "w" = width as a fraction of the side width.
Allowed ops (use the exact item ids given; "side" defaults to the side the customer is on):
{"op":"add_text","side":"Front","text":"www.brand.com","x":0.5,"y":0.85,"size_pt":14,"color":"#0B0D12","font":"Montserrat","bold":true}
{"op":"update","id":"<id>","set":{"text":"…","color":"#hex","font":"…","size_pt":24,"x":0.5,"y":0.3,"w":0.5,"rot":0,"opacity":1,"finish":"gold|silver|rosegold|spotuv|emboss|none","bold":true}}
{"op":"delete","id":"<id>"}
{"op":"align","id":"<id>","how":"left|hcenter|right|top|vcenter|bottom"}
{"op":"background","side":"Front","color":"#hex or none (none = plain material)"}
{"op":"copy_to_sides","id":"<id>"}
{"op":"brand","name":"…","tagline":"…","website":"…","phone":"…","email":"…","c1":"#hex","c2":"#hex"}
{"op":"template","name":"<one of the template names>"}  (ONLY when the customer asks for a starter, ready-made or new design)
Rules: change only what was asked; keep text on the side (x, y between 0.08 and 0.92); prefer the customer's brand colours; fonts must come from the font list; never invent prices, phone numbers, addresses or claims; if the request is unclear or impossible, return "ops": [] and ask one short question in "reply"; if they ask about prices or ordering, say our team sends a free quote when they press Request a quote.`;

const FINISHES = new Set(['gold', 'silver', 'rosegold', 'spotuv', 'emboss', 'none']);
const ALIGN = new Set(['left', 'hcenter', 'right', 'top', 'vcenter', 'bottom']);
const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : undefined);
const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined);
const hex = (v: unknown) => (typeof v === 'string' && (/^#[0-9a-f]{6}$/i.test(v) || v === 'none') ? v : undefined);
const clean = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** Keeps only well-formed edits with safe values; the browser checks ids and sides again. */
function sanitize(raw: unknown): Record<string, unknown>[] {
  if (!Array.isArray(raw)) return [];
  const out: Record<string, unknown>[] = [];
  for (const o of raw.slice(0, 20)) {
    if (!o || typeof o !== 'object') continue;
    const r = o as Record<string, unknown>, op = r.op;
    if (op === 'add_text') { const text = str(r.text, 300); if (text) out.push(clean({ op, side: str(r.side, 60), text, x: num(r.x, 0, 1), y: num(r.y, 0, 1), size_pt: num(r.size_pt, 4, 400), color: hex(r.color), font: str(r.font, 60), bold: typeof r.bold === 'boolean' ? r.bold : undefined })); }
    else if (op === 'update' && typeof r.id === 'string' && r.set && typeof r.set === 'object') {
      const s = r.set as Record<string, unknown>;
      out.push({ op, id: r.id.slice(0, 20), set: clean({ text: str(s.text, 300), color: hex(s.color), font: str(s.font, 60), size_pt: num(s.size_pt, 4, 400), x: num(s.x, 0, 1), y: num(s.y, 0, 1), w: num(s.w, 0.02, 1.2), rot: num(s.rot, -360, 360), opacity: num(s.opacity, 0.05, 1), finish: typeof s.finish === 'string' && FINISHES.has(s.finish) ? s.finish : undefined, bold: typeof s.bold === 'boolean' ? s.bold : undefined }) });
    }
    else if (op === 'delete' && typeof r.id === 'string') out.push({ op, id: r.id.slice(0, 20) });
    else if (op === 'align' && typeof r.id === 'string' && typeof r.how === 'string' && ALIGN.has(r.how)) out.push({ op, id: r.id.slice(0, 20), how: r.how });
    else if (op === 'background' && hex(r.color)) out.push(clean({ op, side: str(r.side, 60), color: hex(r.color) }));
    else if (op === 'copy_to_sides' && typeof r.id === 'string') out.push({ op, id: r.id.slice(0, 20) });
    else if (op === 'brand') out.push(clean({ op, name: str(r.name, 60), tagline: str(r.tagline, 90), website: str(r.website, 80), phone: str(r.phone, 40), email: str(r.email, 80), c1: hex(r.c1), c2: hex(r.c2) }));
    else if (op === 'template') { const name = str(r.name, 80); if (name) out.push({ op, name }); }
  }
  return out;
}

function parse(text: string): { reply: string; ops: Record<string, unknown>[] } | null {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const j = JSON.parse(text.slice(a, b + 1)) as { reply?: unknown; ops?: unknown };
    return { reply: typeof j.reply === 'string' ? j.reply.slice(0, 400) : 'Done.', ops: sanitize(j.ops) };
  } catch { return null; }
}

async function askHaiku(key: string, user: string): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: HAIKU, max_tokens: 1200, system: SYSTEM, messages: [{ role: 'user', content: user }] }),
  });
  if (!r.ok) throw new Error(`Haiku ${r.status}`);
  const j = await r.json() as { content?: { type: string; text?: string }[] };
  return (j.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('');
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: 'Blocked' }, 403);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  const message = str(b.message, 600)?.trim();
  if (!message) return json({ error: 'Please type what you would like to change.' }, 400);
  const who = await hashIp(clientIp(req));
  if (!(await throttle('studio-ai', who, 40, 3600))) return json({ error: 'You have made a lot of changes in a short time. Please try again in a little while, or ask our designers.' }, 429);

  // The design is sent as a compact summary, so the prompt stays small.
  const ctx = JSON.stringify({ product: b.product, current_side: b.side, sides: b.sides, brand: b.brand, fonts: b.fonts, templates: b.templates }).slice(0, 9000);
  const user = `Design right now:\n${ctx}\n\nCustomer: ${message}`;
  const e = env();
  let text = '', engine = '', why = e.AI ? '' : 'no AI binding';
  try {
    if (e.ANTHROPIC_API_KEY) { text = await askHaiku(e.ANTHROPIC_API_KEY, user); engine = 'haiku'; }
  } catch { text = ''; }
  if (!text && e.AI) {
    const db = await getDb(), day = utcDay();
    const used = db ? ((await db.prepare('SELECT neurons FROM chat_usage WHERE day = ?').bind(day).first<{ neurons: number }>().catch(() => null))?.neurons ?? 0) : 0;
    if (used > DAILY_NEURON_LIMIT - 150) return json({ error: 'The design assistant is resting for today. Please try again tomorrow, or ask our designers.' }, 503);
    for (const m of MODELS) {
      try {
        const r = await e.AI.run(m.id, { messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }], max_tokens: 900, temperature: 0.2 });
        // When the model writes JSON, Workers AI may hand it back already parsed.
        const o = r as { response?: unknown } | null, resp = o?.response;
        text = resp && typeof resp === 'object' && ('ops' in resp || 'reply' in resp) ? JSON.stringify(resp) : extractText(r);
        const n = neuronsFor(m, roughTokens(SYSTEM + user), roughTokens(text));
        if (db) await db.prepare('INSERT INTO chat_usage (day, neurons, messages) VALUES (?, ?, 1) ON CONFLICT(day) DO UPDATE SET neurons = neurons + ?, messages = messages + 1').bind(day, n, n).run().catch(() => null);
        if (text) { engine = 'workers-ai'; break; }
        why = `${m.id}: empty reply ${JSON.stringify(r).slice(0, 200)}`;
      } catch (err) { why = `${m.id}: ${(err as Error).message}`; text = ''; }
    }
    if (!text) console.error('studio-ai failed', why);
  }
  if (!text) return json({ error: 'The design assistant is not available just now. Please make the change with the tools, or ask our designers.', detail: why.slice(0, 300) }, 503);
  const out = parse(text);
  if (!out) return json({ reply: 'Sorry, I could not work that out. Could you say it another way?', ops: [], engine });
  return json({ ...out, engine });
}

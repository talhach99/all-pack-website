/**
 * Instant answers for the chat assistant: pre-written replies the browser shows in ~0 ms with no AI call
 * (and no use of the free AI allowance). Used for the start tiles, suggestion chips and any typed question
 * that matches a FAQ or an owner Q&A closely. Safe to import in the browser (no server code).
 */
export type ChatAction = { type: 'quote' | 'studio' | 'whatsapp' | 'page'; href?: string; label?: string };
export type Instant = { q: string; a: string; actions: ChatAction[]; suggestions: string[]; alt?: string[] };

const STOP = new Set('a an the and or of to in on for with is are do does can i you we your my me it this that what how which please there any'.split(' '));
export const normQ = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const toks = (s: string) => new Set(normQ(s).split(' ').filter(w => w.length > 1 && !STOP.has(w)).map(w => w.replace(/(ies|es|s)$/, '')));

/** Exact or near-exact match (same key words) against the instant list; anything looser goes to the AI. */
export function matchInstant(list: Instant[], text: string): Instant | null {
  const n = normQ(text);
  if (!n) return null;
  for (const it of list) if (normQ(it.q) === n || it.alt?.some(a => normQ(a) === n)) return it;
  const t = toks(text);
  if (t.size < 2) return null;
  let best: Instant | null = null, bestScore = 0;
  for (const it of list) {
    for (const cand of [it.q, ...(it.alt ?? [])]) {
      const c = toks(cand);
      let inter = 0; for (const w of t) if (c.has(w)) inter++;
      const score = inter / (t.size + c.size - inter);
      if (score > bestScore) { bestScore = score; best = it; }
    }
  }
  return bestScore >= 0.75 ? best : null;
}

/** Greetings and small talk, answered instantly in the browser. */
const GREET = /^(hi+|hey+|hello+|helo|hiya|yo|salam|salaam|assalam(u|o)? ?alaikum|aoa|asalam o alaikum|good (morning|afternoon|evening)|hola|sup)[\s!.?,]*$/i;
const THANKS = /^(thanks?|thank you|thx|ty|shukriya|jazakallah|great|ok(ay)?|cool|perfect|nice|got it)[\s!.?,]*( so much| a lot)?[\s!.?,]*$/i;
const BYE = /^(bye|goodbye|see you|allah hafiz|khuda hafiz)[\s!.?,]*$/i;
export function smallTalk(text: string): { a: string; kind: 'greet' | 'thanks' | 'bye' } | null {
  const t = text.trim();
  if (GREET.test(t)) return { kind: 'greet', a: /salam|salaam|assalam|aoa|alaikum/i.test(t) ? 'Wa alaikum assalam! How can I help with your packaging today? Tell me what you are packaging, or pick a question below.' : 'Hello! How can I help with your packaging today? Tell me what you are packaging, or pick a question below.' };
  if (THANKS.test(t)) return { kind: 'thanks', a: 'You are welcome. Is there anything else I can help with? When you are ready, I can send your requirements to our team for a free quote.' };
  if (BYE.test(t)) return { kind: 'bye', a: 'Thank you for visiting ALL PACK. If you need anything later, I am right here, or you can reach our team on WhatsApp.' };
  return null;
}

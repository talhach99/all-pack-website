import { getCloudflareContext } from '@opennextjs/cloudflare';
import { guard } from '@/lib/auth';
import { MODELS, extractText } from '@/lib/chatbot';

export const dynamic = 'force-dynamic';
type Ai = { run(model: string, input: Record<string, unknown>): Promise<unknown> };

/** Admin-only health check: asks each chat model one short question and shows the raw reply shape and speed. */
export async function GET(req: Request) {
  const denied = await guard(req); if (denied) return denied;
  let ai: Ai | undefined;
  try { ai = (getCloudflareContext().env as unknown as { AI?: Ai }).AI; } catch { ai = undefined; }
  if (!ai) return Response.json({ error: 'AI binding missing' }, { status: 503 });
  const q = new URL(req.url).searchParams;
  const extra = q.get('model');
  let params: Record<string, unknown> = {};
  try { params = JSON.parse(q.get('params') || '{}'); } catch { params = {}; }
  const ids = extra ? [extra] : MODELS.map(m => m.id);
  const out = await Promise.all(ids.map(async id => {
    const t = Date.now();
    try {
      const r = await ai!.run(id, { messages: [{ role: 'system', content: 'You are a packaging assistant. Answer in one short sentence.' }, { role: 'user', content: 'Which box is best for shipping skincare bottles?' }], max_tokens: 200, temperature: 0.3, ...params });
      return { id, ms: Date.now() - t, text: extractText(r), raw: JSON.stringify(r).slice(0, 700) };
    } catch (e) { return { id, ms: Date.now() - t, error: (e as Error).message }; }
  }));
  return Response.json(out, { headers: { 'cache-control': 'no-store' } });
}

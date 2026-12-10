/* Background removal, done on the customer's own device (no uploads to an AI service, no per-image cost).
   1) Logos on a plain background: the background color is removed from the edges inwards (crisp result).
   2) Photos: the U²-Netp model (Apache-2.0) finds the main subject; files are served from /studio-ai/. */
import { canvasBlob } from './engine';

const MAX_SIDE = 2000;

async function toCanvas(src: string): Promise<HTMLCanvasElement> {
  const img = new Image(); img.crossOrigin = 'anonymous';
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('Could not open the picture.')); img.src = src; });
  const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
  cv.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, cv.width, cv.height);
  return cv;
}

const dist = (d: Uint8ClampedArray, i: number, c: number[]) => Math.sqrt((d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2);

/** Looks at the picture's border: returns the background color when the border is (almost) one plain color. */
export function plainBorder(cv: HTMLCanvasElement): number[] | null {
  const { width: w, height: h } = cv, d = cv.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const pts: number[] = [];
  const step = Math.max(1, Math.floor((w + h) / 400));
  for (let x = 0; x < w; x += step) { pts.push((x) * 4, ((h - 1) * w + x) * 4); }
  for (let y = 0; y < h; y += step) { pts.push((y * w) * 4, (y * w + w - 1) * 4); }
  const opaque = pts.filter(i => d[i + 3] > 200);
  if (opaque.length < pts.length * 0.6) return null; // already transparent around the edges
  const avg = [0, 1, 2].map(k => opaque.reduce((a, i) => a + d[i + k], 0) / opaque.length);
  const close = opaque.filter(i => dist(d, i, avg) < 38).length;
  return close / opaque.length > 0.82 ? avg : null;
}

/** Removes `color` (within `tol`) — connected to the edges only, or everywhere. Soft 1-pixel edge. */
export function removeColor(cv: HTMLCanvasElement, color: number[], tol: number, everywhere: boolean, seed?: number): HTMLCanvasElement {
  const { width: w, height: h } = cv, ctx = cv.getContext('2d', { willReadFrequently: true })!;
  const im = ctx.getImageData(0, 0, w, h), d = im.data, n = w * h;
  const hit = new Uint8Array(n); // 1 = background
  if (everywhere) { for (let p = 0; p < n; p++) if (dist(d, p * 4, color) <= tol) hit[p] = 1; }
  else {
    const stack: number[] = [];
    const push = (p: number) => { if (!hit[p] && dist(d, p * 4, color) <= tol) { hit[p] = 1; stack.push(p); } };
    if (seed !== undefined) { hit[seed] = 1; stack.push(seed); }
    else {
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    }
    while (stack.length) {
      const p = stack.pop()!, x = p % w, y = (p / w) | 0;
      if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w);
    }
  }
  for (let p = 0; p < n; p++) {
    if (hit[p]) { d[p * 4 + 3] = 0; continue; }
    const x = p % w, y = (p / w) | 0;
    const edge = (x > 0 && hit[p - 1]) || (x < w - 1 && hit[p + 1]) || (y > 0 && hit[p - w]) || (y < h - 1 && hit[p + w]);
    if (edge) { const k = Math.min(1, Math.max(0, (dist(d, p * 4, color) - tol) / (tol * 0.9 + 1))); d[p * 4 + 3] = Math.round(d[p * 4 + 3] * (0.35 + 0.65 * k)); }
  }
  ctx.putImageData(im, 0, 0);
  return cv;
}

/* ---------- AI model ---------- */
type Ort = { env: { wasm: { wasmPaths: string; numThreads: number } }; InferenceSession: { create: (u: string, o?: object) => Promise<Session> }; Tensor: new (t: string, d: Float32Array, dims: number[]) => unknown };
type Session = { inputNames: string[]; outputNames: string[]; run: (f: Record<string, unknown>) => Promise<Record<string, { data: Float32Array }>> };
let session: Promise<{ ort: Ort; s: Session }> | null = null;
function loadModel() {
  session ??= (async () => {
    const src = new URL('/studio-ai/ort.wasm.min.mjs', location.href).href; // a run-time URL so bundlers leave it alone
    const ort = (await import(/* webpackIgnore: true */ src)) as Ort;
    ort.env.wasm.wasmPaths = '/studio-ai/';
    ort.env.wasm.numThreads = 1;
    const s = await ort.InferenceSession.create('/studio-ai/u2netp-v1.onnx', { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return { ort, s };
  })().catch(e => { session = null; throw e; });
  return session;
}

const SZ = 320;
async function aiMask(cv: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const { ort, s } = await loadModel();
  const small = document.createElement('canvas'); small.width = SZ; small.height = SZ;
  const sc = small.getContext('2d', { willReadFrequently: true })!;
  sc.drawImage(cv, 0, 0, SZ, SZ);
  const px = sc.getImageData(0, 0, SZ, SZ).data, input = new Float32Array(3 * SZ * SZ);
  let mx = 0; for (let i = 0; i < SZ * SZ; i++) mx = Math.max(mx, px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let i = 0; i < SZ * SZ; i++) for (let c = 0; c < 3; c++) input[c * SZ * SZ + i] = (px[i * 4 + c] / (mx || 255) - mean[c]) / std[c];
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SZ, SZ]) });
  const m = out[s.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (const v of m) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const mk = sc.createImageData(SZ, SZ);
  for (let i = 0; i < SZ * SZ; i++) { const v = (m[i] - lo) / (hi - lo || 1); mk.data[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (v - 0.12) / 0.7))); }
  sc.clearRect(0, 0, SZ, SZ); sc.putImageData(mk, 0, 0);
  return small;
}

export type BgResult = { blob: Blob; method: 'color' | 'ai' };

/** Removes the background automatically: plain backgrounds by color, everything else with the AI model. */
export async function removeBackground(src: string, opts: { everywhere?: boolean; tol?: number; forceAi?: boolean; onStage?: (s: string) => void } = {}): Promise<BgResult> {
  const cv = await toCanvas(src);
  const bg = opts.forceAi ? null : plainBorder(cv);
  if (bg) {
    removeColor(cv, bg, opts.tol ?? 42, !!opts.everywhere);
    return { blob: await canvasBlob(cv, 'image/png'), method: 'color' };
  }
  opts.onStage?.('Loading the AI (first time only)…');
  const mask = await aiMask(cv);
  opts.onStage?.('Removing the background…');
  const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
  const oc = out.getContext('2d')!;
  oc.imageSmoothingQuality = 'high';
  oc.filter = 'blur(0.6px)';
  oc.drawImage(mask, 0, 0, cv.width, cv.height);
  oc.filter = 'none';
  oc.globalCompositeOperation = 'source-in';
  oc.drawImage(cv, 0, 0);
  return { blob: await canvasBlob(out, 'image/png'), method: 'ai' };
}

/** Removes one picked color (customer clicked on it). */
export async function removePickedColor(src: string, fx: number, fy: number, tol: number, everywhere: boolean): Promise<Blob> {
  const cv = await toCanvas(src);
  const x = Math.min(cv.width - 1, Math.max(0, Math.round(fx * cv.width))), y = Math.min(cv.height - 1, Math.max(0, Math.round(fy * cv.height)));
  const d = cv.getContext('2d', { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
  removeColor(cv, [d[0], d[1], d[2]], tol, everywhere, y * cv.width + x);
  return canvasBlob(cv, 'image/png');
}

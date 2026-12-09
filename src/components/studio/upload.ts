/* Prepares a customer's file for upload (SVG → PNG, large photos reduced to fit 1.5 MB) and sends it. */
import { canvasBlob } from './engine';

const MAX = 1_450_000;
export type Uploaded = { url: string; name: string; origW: number; origH: number };

async function decode(file: File): Promise<{ src: CanvasImageSource; w: number; h: number; done: () => void }> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = 'async';
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('This file could not be opened. Please use PNG, JPG, SVG or WebP.')); img.src = url; });
  let w = img.naturalWidth, h = img.naturalHeight;
  if (file.type === 'image/svg+xml' || !w) { const k = 2400 / Math.max(w || 1, h || 1); w = Math.round((w || 2400) * k); h = Math.round((h || 2400) * k); }
  return { src: img, w, h, done: () => URL.revokeObjectURL(url) };
}

/** Returns an upload-ready picture plus the original pixel size (used for the print-quality check). */
export async function prepare(file: File): Promise<{ blob: Blob; origW: number; origH: number }> {
  const okType = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type);
  const { src, w, h, done } = await decode(file);
  try {
    if (okType && file.size <= MAX && Math.max(w, h) <= 5000) return { blob: file, origW: w, origH: h };
    const keepAlpha = file.type !== 'image/jpeg';
    let scale = Math.min(1, 4000 / Math.max(w, h));
    for (let i = 0; i < 8; i++) {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * scale)); cv.height = Math.max(1, Math.round(h * scale));
      cv.getContext('2d')!.drawImage(src, 0, 0, cv.width, cv.height);
      let blob = await canvasBlob(cv, 'image/webp', 0.9);
      if (blob.type !== 'image/webp') blob = await canvasBlob(cv, keepAlpha ? 'image/png' : 'image/jpeg', 0.9);
      if (blob.size <= MAX) return { blob, origW: w, origH: h };
      scale *= 0.75;
    }
    throw new Error('This file is too large. Please try a smaller picture.');
  } finally { done(); }
}

export async function sendBlob(blob: Blob, name: string, session?: string): Promise<string> {
  const headers: Record<string, string> = { 'content-type': blob.type || 'image/png', 'x-name': encodeURIComponent(name.slice(0, 100)) };
  if (session) headers['x-session'] = session;
  const r = await fetch('/api/studio/upload', { method: 'POST', headers, body: blob });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.url) throw new Error(j.error || 'Upload failed. Please try again.');
  return j.url as string;
}

export async function uploadFile(file: File, session?: string): Promise<Uploaded> {
  const { blob, origW, origH } = await prepare(file);
  const url = await sendBlob(blob, file.name, session);
  return { url, name: file.name, origW, origH };
}

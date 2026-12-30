import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { Flat } from '@/lib/pack';

/** Saves the flat drawing at actual size (1:1) with the specification underneath. Built in the browser; nothing is uploaded. */
export async function downloadSpec(flat: Flat, rows: string[][], name: string, note: string) {
  // Text grows with the sheet, so it stays readable when a large drawing is printed on one page.
  const mm = 72 / 25.4, z = Math.min(2.6, Math.max(1, flat.w / 330)), u = mm * z, M = 15 * mm, cols = 4, cell = 46 * u, foot = (Math.ceil(rows.length / cols) * 15 + 26) * u;
  const W = Math.max(flat.w * mm, cols * cell) + 2 * M, H = flat.h * mm + 2 * M + foot;
  const doc = await PDFDocument.create(), page = doc.addPage([W, H]);
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(.04, .08, .2), blue = rgb(.17, .26, .94), grey = rgb(.4, .42, .47), ox = (W - flat.w * mm) / 2;
  const at = (x: number, y: number) => ({ x: ox + x * mm, y: H - M - y * mm });
  for (const p of flat.cuts) for (let i = 1; i < p.length; i++) page.drawLine({ start: at(...p[i - 1]), end: at(...p[i]), thickness: .8, color: ink });
  for (const [a, b, c, d] of flat.folds) page.drawLine({ start: at(a, b), end: at(c, d), thickness: .8, color: blue, dashArray: [6, 4] });
  for (const t of flat.labels) { const q = at(t.x, t.y), w = font.widthOfTextAtSize(t.t, 10 * z); page.drawText(t.t, { x: q.x - w / 2, y: q.y - 3, size: 10 * z, font, color: grey }); }
  // Standard PDF fonts only know Latin characters; anything else would stop the file from saving.
  const safe = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '');
  let y = foot - 4 * u;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: .8, color: ink });
  page.drawText('ALL PACK', { x: M, y: y - 7 * u, size: 13 * z, font: bold, color: ink });
  page.drawText('Actual size. Solid line: cut. Dashed line: fold.', { x: M + 72 * z, y: y - 7 * u, size: 9 * z, font, color: grey });
  y -= 15 * u;
  rows.forEach(([a, b], i) => { const x = M + (i % cols) * cell, q = y - Math.floor(i / cols) * 15 * u; page.drawText(safe(a), { x, y: q, size: 8 * z, font, color: grey });
    let s = 10 * z; const v = safe(b); while (s > 6 * z && bold.widthOfTextAtSize(v, s) > cell - 8 * z) s -= .5; page.drawText(v, { x, y: q - 13 * z, size: s, font: bold, color: ink }); });
  page.drawText(safe(note), { x: M, y: 8 * u, size: 8 * z, font, color: grey });
  doc.setTitle(name.replace(/\.pdf$/, '')); doc.setAuthor('ALL PACK');
  const url = URL.createObjectURL(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

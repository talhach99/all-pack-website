/* Print-ready PDF for the production team: artwork placed on the real dieline with bleed, cut and fold lines,
   a title block, the inside print and one plate per finish (foil, spot UV, emboss). Built in the browser. */
import { PDFDocument, StandardFonts, rgb, degrees, pushGraphicsState, popGraphicsState, rectangle, clip, endPath, type PDFPage, type PDFFont } from 'pdf-lib';
import type { StudioProduct, StudioSide } from '@/data/studio';
import { renderSide, renderFinishMask, ensureFonts, sideDims, canvasBlob, type Design, type Options, type Finish } from './engine';
import { dielineFor, type Panel, type Dieline } from './dielines';

export type DesignPayload = { product: StudioProduct; opts: Options; sides: StudioSide[]; design: Design; fonts?: { name: string; url: string }[] };

const PT = 72, BLEED = 0.125, MARGIN = 0.75, TITLE = 1.35;
const CUT = rgb(0.9, 0.1, 0.45), FOLD = rgb(0.1, 0.55, 0.3), INK = rgb(0.15, 0.17, 0.2), SOFT = rgb(0.45, 0.48, 0.53);

async function img(doc: PDFDocument, cv: HTMLCanvasElement, png: boolean) {
  const b = await canvasBlob(cv, png ? 'image/png' : 'image/jpeg', 0.93);
  const bytes = new Uint8Array(await b.arrayBuffer());
  return png ? doc.embedPng(bytes) : doc.embedJpg(bytes);
}

/** True when another panel touches this edge (then no bleed on that edge). */
function shared(p: Panel, all: Panel[], edge: 'l' | 'r' | 't' | 'b') {
  const e = 1e-3;
  return all.some(q => q !== p && (
    edge === 'l' ? Math.abs(q.x + q.w - p.x) < e && q.y < p.y + p.h - e && q.y + q.h > p.y + e :
    edge === 'r' ? Math.abs(q.x - (p.x + p.w)) < e && q.y < p.y + p.h - e && q.y + q.h > p.y + e :
    edge === 't' ? Math.abs(q.y + q.h - p.y) < e && q.x < p.x + p.w - e && q.x + q.w > p.x + e :
    Math.abs(q.y - (p.y + p.h)) < e && q.x < p.x + p.w - e && q.x + q.w > p.x + e));
}

/** Draws each panel's artwork (rotated, halved, clipped to the panel plus bleed on outer edges). */
async function placeArt(doc: PDFDocument, page: PDFPage, dl: Dieline, sides: StudioSide[], design: Design, ox: number, oy: number, pageH: number, art: (s: StudioSide) => Promise<HTMLCanvasElement | null>, png: boolean) {
  const cache = new Map<string, Awaited<ReturnType<typeof img>> | null>();
  for (const p of dl.panels) {
    if (!p.side) continue;
    const side = sides.find(s => s.name === p.side); if (!side || !design[side.name]) continue;
    if (!cache.has(side.name)) { const cv = await art(side); cache.set(side.name, cv ? await img(doc, cv, png) : null); }
    const im = cache.get(side.name); if (!im) continue;
    const { w: sw, h: sh } = sideDims(side);
    const rot = p.rot ?? 0, sideways = rot === 90 || rot === 270;
    // Area the full side (with bleed) covers, in sheet inches.
    let aw = (sideways ? sh : sw) + 2 * BLEED, ah = (sideways ? sw : sh) + 2 * BLEED, ax = p.x - BLEED, ay = p.y - BLEED;
    if (p.half) { ah = p.h * 2 + 2 * BLEED; ay = p.y - p.h - BLEED; aw = p.w + 2 * BLEED; }
    else { ax = p.x + p.w / 2 - aw / 2; ay = p.y + p.h / 2 - ah / 2; }
    const clipL = p.x - (shared(p, dl.panels, 'l') ? 0 : BLEED), clipR = p.x + p.w + (shared(p, dl.panels, 'r') ? 0 : BLEED);
    const clipT = p.y - (shared(p, dl.panels, 't') ? 0 : BLEED), clipB = p.y + p.h + (shared(p, dl.panels, 'b') ? 0 : BLEED);
    const X = (v: number) => (ox + v) * PT, Y = (v: number) => pageH - (oy + v) * PT; // sheet inches → PDF points (y up)
    page.pushOperators(pushGraphicsState(), rectangle(X(clipL), Y(clipB), (clipR - clipL) * PT, (clipB - clipT) * PT), clip(), endPath());
    const px = X(ax), py = Y(ay + ah), pw = aw * PT, ph = ah * PT;
    const theta = rot === 90 ? 270 : rot === 270 ? 90 : rot; // page rotation is clockwise; PDF rotation is anticlockwise
    if (theta === 0) page.drawImage(im, { x: px, y: py, width: pw, height: ph });
    else if (theta === 180) page.drawImage(im, { x: px + pw, y: py + ph, width: pw, height: ph, rotate: degrees(180) });
    else if (theta === 90) page.drawImage(im, { x: px + pw, y: py, width: ph, height: pw, rotate: degrees(90) });
    else page.drawImage(im, { x: px, y: py + ph, width: ph, height: pw, rotate: degrees(270) });
    page.pushOperators(popGraphicsState());
  }
}

function drawLines(page: PDFPage, dl: Dieline, ox: number, oy: number, pageH: number, font: PDFFont, labels: boolean, all = false) {
  const X = (v: number) => (ox + v) * PT, Y = (v: number) => pageH - (oy + v) * PT;
  for (const s of dl.cuts) page.drawLine({ start: { x: X(s.x1), y: Y(s.y1) }, end: { x: X(s.x2), y: Y(s.y2) }, thickness: 0.75, color: CUT });
  for (const s of dl.folds) page.drawLine({ start: { x: X(s.x1), y: Y(s.y1) }, end: { x: X(s.x2), y: Y(s.y2) }, thickness: 0.75, color: FOLD, dashArray: [5, 3] });
  if (labels) for (const p of dl.panels) { const label = p.side && all ? p.side : !p.side ? p.label : ''; if (!label) continue;
    const size = Math.min(all && p.side ? 14 : 8, p.h * PT * 0.3, (p.w * PT) / (label.length * 0.6)); if (size < 4) continue;
    const tw = font.widthOfTextAtSize(label, size);
    page.drawText(label, { x: X(p.x + p.w / 2) - tw / 2, y: Y(p.y + p.h / 2) - size / 3, size, font, color: SOFT });
  }
}

function titleBlock(page: PDFPage, font: PDFFont, bold: PDFFont, pageW: number, lines: string[], heading: string) {
  const y0 = TITLE * PT - 22;
  page.drawLine({ start: { x: MARGIN * PT, y: TITLE * PT }, end: { x: pageW - MARGIN * PT, y: TITLE * PT }, thickness: 0.5, color: SOFT });
  page.drawText(heading, { x: MARGIN * PT, y: y0, size: 11, font: bold, color: INK });
  lines.forEach((t, i) => page.drawText(t, { x: MARGIN * PT, y: y0 - 14 - i * 11, size: 8, font, color: INK }));
  const lx = pageW - MARGIN * PT - 150;
  page.drawLine({ start: { x: lx, y: y0 + 3 }, end: { x: lx + 22, y: y0 + 3 }, thickness: 1, color: CUT }); page.drawText('Cut', { x: lx + 28, y: y0, size: 8, font, color: INK });
  page.drawLine({ start: { x: lx + 60, y: y0 + 3 }, end: { x: lx + 82, y: y0 + 3 }, thickness: 1, color: FOLD, dashArray: [5, 3] }); page.drawText('Fold', { x: lx + 88, y: y0, size: 8, font, color: INK });
  page.drawText(`Bleed ${BLEED} in on outer edges`, { x: lx, y: y0 - 14, size: 7.5, font, color: SOFT });
}

/** Builds the production PDF and returns its bytes. */
export async function buildPrintPdf(p: DesignPayload, ref = ''): Promise<Uint8Array> {
  for (const f of p.fonts ?? []) { try { const ff = new FontFace(f.name, `url(${f.url})`); await ff.load(); document.fonts.add(ff); } catch { /* skip */ } }
  await ensureFonts(p.design);
  const doc = await PDFDocument.create();
  doc.setTitle(`${p.product.name} print file${ref ? ` ${ref.toUpperCase()}` : ''}`); doc.setProducer('ALL PACK Design Studio'); doc.setCreator('allpackpk.com/studio');
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const dl = dielineFor(p.product, p.opts.size, p.opts.custom, p.sides);
  const pageW = (dl.width + 2 * MARGIN) * PT, pageH = (dl.height + 2 * MARGIN + TITLE) * PT;
  const ppi = (s: StudioSide) => { const d = sideDims(s); return Math.min(300, 3600 / (Math.max(d.w, d.h) + 2 * BLEED)); };
  const size = /custom/i.test(p.opts.size) && p.opts.custom ? `Custom ${[p.opts.custom.l, p.opts.custom.w, p.opts.custom.h].filter(Boolean).join(' × ')} in` : p.opts.size;
  const info = [`${p.product.name} · ${size} · ${p.opts.material} · ${p.opts.method}${p.opts.qty ? ` · Qty ${p.opts.qty}` : ''}`, dl.note, `Artwork embedded at up to 300 ppi. Sheet ${dl.width.toFixed(2)} × ${dl.height.toFixed(2)} in. Check sizes, overprint and colours before plating.`];

  // 1. Outside print on the dieline.
  const page = doc.addPage([pageW, pageH]);
  await placeArt(doc, page, dl, p.sides, p.design, MARGIN, MARGIN, pageH, s => renderSide(s, p.design[s.name], ppi(s), { bleed: BLEED }), false);
  const tpl = ref === 'template';
  drawLines(page, dl, MARGIN, MARGIN, pageH, font, true, tpl);
  titleBlock(page, font, bold, pageW, tpl ? [info[0].replace(/ · Digital.*$| · Offset.*$| · Flexo.*$/, ''), dl.note, 'Template: design inside the cut lines (pink), let colours run 0.125 in past them, keep text 0.125 in inside. Fold lines are green dashed.'] : info, tpl ? 'ALL PACK · Artwork template' : `ALL PACK · Print-ready file${ref ? ` · Ref ${ref.toUpperCase()}` : ''}`);

  // 2. Sides that are not on the outside dieline (inside lid, sleeves…), each at trim size with bleed.
  const placed = new Set(dl.panels.map(q => q.side).filter(Boolean));
  const extra = p.sides.filter(s => !placed.has(s.name) && p.design[s.name]?.layers.some(l => !l.hidden));
  if (extra.length) {
    let x = 0; const gap = 1, panels = extra.map(s => { const d = sideDims(s), q: Panel = { x, y: 0, w: d.w, h: d.h, side: s.name, label: s.name }; x += d.w + gap; return q; });
    const sub: Dieline = { panels, cuts: panels.flatMap(q => [{ x1: q.x, y1: q.y, x2: q.x + q.w, y2: q.y }, { x1: q.x + q.w, y1: q.y, x2: q.x + q.w, y2: q.y + q.h }, { x1: q.x, y1: q.y + q.h, x2: q.x + q.w, y2: q.y + q.h }, { x1: q.x, y1: q.y, x2: q.x, y2: q.y + q.h }]), folds: [], width: x - gap, height: Math.max(...panels.map(q => q.h)), note: '' };
    const w2 = (sub.width + 2 * MARGIN) * PT, h2 = (sub.height + 2 * MARGIN + TITLE) * PT, pg = doc.addPage([Math.max(w2, 8.5 * PT), h2]);
    await placeArt(doc, pg, sub, p.sides, p.design, MARGIN, MARGIN, h2, s => renderSide(s, p.design[s.name], ppi(s), { bleed: BLEED }), false);
    drawLines(pg, sub, MARGIN, MARGIN, h2, font, false);
    titleBlock(pg, font, bold, Math.max(w2, 8.5 * PT), [`Prints on: ${extra.map(s => s.name).join(', ')} (inside or separate print).`, info[0]], 'Inside and extra print');
  }

  // 3. One plate per finish: black where the finish goes.
  const finishes: [Finish[], string][] = [[['gold'], 'Gold foil plate'], [['silver'], 'Silver foil plate'], [['rosegold'], 'Rose gold foil plate'], [['spotuv'], 'Spot UV plate'], [['emboss'], 'Emboss plate']];
  for (const [f, title] of finishes) {
    const used = p.sides.some(s => p.design[s.name]?.layers.some(l => !l.hidden && l.finish && f.includes(l.finish)));
    if (!used) continue;
    const pg = doc.addPage([pageW, pageH]);
    await placeArt(doc, pg, dl, p.sides, p.design, MARGIN, MARGIN, pageH, async s => {
      const m = await renderFinishMask(s, p.design[s.name], ppi(s), f); if (!m) return null;
      // Invert: plate is black where the finish goes, white elsewhere, with bleed padding.
      const d = sideDims(s), k = ppi(s), cv = document.createElement('canvas'); cv.width = Math.round((d.w + 2 * BLEED) * k); cv.height = Math.round((d.h + 2 * BLEED) * k);
      const c = cv.getContext('2d')!; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(m, BLEED * k, BLEED * k);
      c.globalCompositeOperation = 'difference'; c.fillRect(BLEED * k, BLEED * k, m.width, m.height); return cv;
    }, true);
    drawLines(pg, dl, MARGIN, MARGIN, pageH, font, false);
    titleBlock(pg, font, bold, pageW, [`${title}: solid black marks where the finish is applied.`, info[0]], title);
  }
  return doc.save();
}

export async function downloadPrintPdf(p: DesignPayload, ref = '') {
  const bytes = await buildPrintPdf(p, ref);
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
  const a = document.createElement('a'); a.href = url; a.download = `ALL PACK ${p.product.name} ${ref.toUpperCase() || 'print file'}.pdf`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

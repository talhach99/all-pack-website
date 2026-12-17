/* Filled graphics (badges, seals, frames, ribbons, dividers) drawn in a 100 × 100 box, plus QR codes. */
import QRCode from 'qrcode';
import { uid, type Layer, type PathProps } from './engine';

const f = (v: number) => +v.toFixed(2);
const star = (pts: number, ro: number, ri: number, cx = 50, cy = 50) => {
  const o: string[] = [];
  for (let i = 0; i < pts * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / pts, r = i % 2 ? ri : ro; o.push(`${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`); }
  return `M${o.join(' L')} Z`;
};
const circle = (r: number, cx = 50, cy = 50) => `M${f(cx - r)} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const scallop = (n: number, r: number, bump: number) => {
  let d = '';
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = 50 + Math.cos(a) * r, y = 50 + Math.sin(a) * r; d += i ? ` A${bump} ${bump} 0 0 1 ${f(x)} ${f(y)}` : `M${f(x)} ${f(y)}`; }
  return d + ' Z';
};
const rect = (x: number, y: number, w: number, h: number, r = 0) => r ? `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z` : `M${x} ${y} H${x + w} V${y + h} H${x} Z`;


/* Premium collection shapes (Dec 2026): arches, moon, lattice borders, botanical sprig. */
const archPath = (cx: number, r: number, t: number, top: number, base: number, closed = false) => closed
  ? `M${f(cx - r)} ${base} V${top + r} A${r} ${r} 0 0 1 ${f(cx + r)} ${top + r} V${base} Z M${f(cx - r + t)} ${f(base - t)} V${top + r} A${f(r - t)} ${f(r - t)} 0 0 1 ${f(cx + r - t)} ${top + r} V${f(base - t)} Z`
  : `M${f(cx - r)} ${base} V${top + r} A${r} ${r} 0 0 1 ${f(cx + r)} ${top + r} V${base} H${f(cx + r - t)} V${top + r} A${f(r - t)} ${f(r - t)} 0 0 0 ${f(cx - r + t)} ${top + r} V${base} Z`;
const diamond = (cx: number, cy: number, s: number) => `M${f(cx - s)} ${f(cy)} L${f(cx)} ${f(cy - s)} L${f(cx + s)} ${f(cy)} L${f(cx)} ${f(cy + s)} Z`;
const lattice = (n: number, vertical = false) => {
  const d: string[] = [];
  for (let i = 0; i < n; i++) { const c = 10 + 20 * i; d.push(vertical ? `${diamond(20, c, 9)} ${diamond(20, c, 7.6)} ${diamond(20, c, 2)}` : `${diamond(c, 20, 9)} ${diamond(c, 20, 7.6)} ${diamond(c, 20, 2)}`); }
  const L = 20 * n;
  return [d.join(' '), vertical ? `M0 0 H1.2 V${L} H0 Z M38.8 0 H40 V${L} H38.8 Z` : `M0 0 H${L} V1.2 H0 Z M0 38.8 H${L} V40 H0 Z`];
};
const leaf = (bx: number, by: number, len: number, wid: number, deg: number) => {
  const a = (deg * Math.PI) / 180, tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len, mx = (bx + tx) / 2, my = (by + ty) / 2, px = -Math.sin(a) * wid, py = Math.cos(a) * wid;
  return `M${f(bx)} ${f(by)} Q${f(mx + px)} ${f(my + py)} ${f(tx)} ${f(ty)} Q${f(mx - px)} ${f(my - py)} ${f(bx)} ${f(by)} Z`;
};
const sprig = () => {
  const d = ['M29.4 99 Q23 52 29.4 6 H30.6 Q24.2 52 30.6 99 Z'];
  for (let i = 0; i < 7; i++) { const t = 0.18 + i * 0.11, y = 99 - 93 * t, x = 30 - 6.4 * 4 * t * (1 - t) * 0.9, left = i % 2 === 0; d.push(leaf(x, y, 17 - i * 1.4, 4.2 - i * 0.25, left ? -150 + i * 6 : -30 - i * 6)); }
  d.push(leaf(29.6, 8, 10, 3, -95));
  return d;
};

export type Graphic = { name: string; paths: string[]; vbW?: number; vbH?: number };
export const GRAPHICS: Graphic[] = [
  { name: 'Round badge', paths: [circle(48) + ' ' + circle(42), circle(38)] },
  { name: 'Seal', paths: [star(24, 49, 43) + ' ' + circle(36)] },
  { name: 'Starburst', paths: [star(16, 49, 38)] },
  { name: 'Scalloped badge', paths: [scallop(18, 44, 6) + ' ' + circle(36)] },
  { name: 'Ring', paths: [circle(48) + ' ' + circle(44)] },
  { name: 'Dashed ring', paths: Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2, b = a + Math.PI / 48; return `M${f(50 + Math.cos(a) * 48)} ${f(50 + Math.sin(a) * 48)} A48 48 0 0 1 ${f(50 + Math.cos(b) * 48)} ${f(50 + Math.sin(b) * 48)} L${f(50 + Math.cos(b) * 45)} ${f(50 + Math.sin(b) * 45)} A45 45 0 0 0 ${f(50 + Math.cos(a) * 45)} ${f(50 + Math.sin(a) * 45)} Z`; }) },
  { name: 'Ribbon banner', paths: ['M14 34 H86 V62 H14 Z', 'M14 40 H2 L9 51 L2 62 H14 Z', 'M86 40 H98 L91 51 L98 62 H86 Z'], vbH: 100 },
  { name: 'Shield', paths: ['M50 3 L92 17 V46 C92 72 74 88 50 97 C26 88 8 72 8 46 V17 Z'] },
  { name: 'Tag', paths: ['M24 6 H94 V94 H24 L4 50 Z M22 44 a6 6 0 1 0 0.01 0 Z'] },
  { name: 'Frame', paths: [rect(2, 2, 96, 96) + ' ' + rect(7, 7, 86, 86)] },
  { name: 'Rounded frame', paths: [rect(2, 2, 96, 96, 14) + ' ' + rect(7, 7, 86, 86, 10)] },
  { name: 'Double frame', paths: [rect(2, 2, 96, 96) + ' ' + rect(5, 5, 90, 90), rect(9, 9, 82, 82) + ' ' + rect(10.5, 10.5, 79, 79)] },
  { name: 'Label shape', paths: ['M20 10 H80 Q80 22 92 22 V78 Q80 78 80 90 H20 Q20 78 8 78 V22 Q20 22 20 10 Z'] },
  { name: 'Speech bubble', paths: ['M12 8 H88 Q96 8 96 16 V64 Q96 72 88 72 H40 L22 92 L26 72 H12 Q4 72 4 64 V16 Q4 8 12 8 Z'] },
  { name: 'Divider', paths: ['M2 49 H40 V51 H2 Z M60 49 H98 V51 H60 Z M50 42 L58 50 L50 58 L42 50 Z'], vbH: 100 },
  { name: 'Wave', paths: ['M0 50 Q12.5 38 25 50 T50 50 T75 50 T100 50 V56 Q87.5 44 75 56 T50 56 T25 56 T0 56 Z'] },
  { name: 'Leaf', paths: ['M50 96 C48 70 20 64 12 36 C6 16 20 4 50 4 C80 4 94 16 88 36 C80 64 52 70 50 96 Z M49 90 V20 H51 V90 Z'] },
  { name: 'Wheat', paths: ['M49 96 V30 H51 V96 Z', ...[0, 1, 2, 3, 4].flatMap(i => [`M50 ${78 - i * 12} C38 ${74 - i * 12} 34 ${64 - i * 12} 36 ${58 - i * 12} C44 ${60 - i * 12} 50 ${68 - i * 12} 50 ${78 - i * 12} Z`, `M50 ${78 - i * 12} C62 ${74 - i * 12} 66 ${64 - i * 12} 64 ${58 - i * 12} C56 ${60 - i * 12} 50 ${68 - i * 12} 50 ${78 - i * 12} Z`]), 'M50 26 C44 20 46 10 50 4 C54 10 56 20 50 26 Z'] },
  { name: 'Crown', paths: ['M8 78 L4 26 L30 48 L50 14 L70 48 L96 26 L92 78 Z M8 84 H92 V94 H8 Z'] },
  { name: 'Heart', paths: ['M50 90 C14 64 4 44 10 26 C16 8 40 6 50 24 C60 6 84 8 90 26 C96 44 86 64 50 90 Z'] },
  { name: 'Drop', paths: ['M50 4 C66 30 82 48 82 64 A32 32 0 0 1 18 64 C18 48 34 30 50 4 Z'] },
  { name: 'Check badge', paths: [star(12, 48, 42) + ' M30 50 L44 64 L72 36 L66 30 L44 52 L36 44 Z'] },
  { name: 'Corner ornament', paths: ['M4 4 H60 V9 H9 V60 H4 Z M18 18 H44 V22 H22 V44 H18 Z'] },
  { name: 'Arrow', paths: ['M4 42 H66 V24 L96 50 L66 76 V58 H4 Z'] },
  { name: 'Arch', paths: [archPath(30, 29.5, 1, 0.5, 100)], vbW: 60 },
  { name: 'Arch frame', paths: [archPath(30, 29.5, 1, 0.5, 99.5, true)], vbW: 60 },
  { name: 'Arch solid', paths: ['M0 100 V30 A30 30 0 0 1 60 30 V100 Z'], vbW: 60 },
  { name: 'Tall arch solid', paths: ['M0 160 V30 A30 30 0 0 1 60 30 V160 Z'], vbW: 60, vbH: 160 },
  { name: 'Dome', paths: ['M0 80 V50 A50 50 0 0 1 100 50 V80 Z'], vbH: 80 },
  { name: 'Triple arches', paths: [archPath(40, 39.5, 0.9, 0.5, 160), archPath(40, 31.5, 0.9, 8.5, 160), archPath(40, 23.5, 0.9, 16.5, 160)], vbW: 80, vbH: 160 },
  { name: 'Pointed arch', paths: ['M1 120 V50 Q1 22 40 1 Q79 22 79 50 V120 H78 V50 Q78 23 40 2.4 Q2 23 2 50 V120 Z'], vbW: 80, vbH: 120 },
  { name: 'Crescent moon', paths: ['M50 10 A40 40 0 0 0 50 90 A28 40 0 0 1 50 10 Z'] },
  { name: 'Sparkle', paths: ['M50 0 Q54 46 100 50 Q54 54 50 100 Q46 54 0 50 Q46 46 50 0 Z'] },
  { name: 'Lattice band', paths: lattice(20), vbW: 400, vbH: 40 },
  { name: 'Lattice strip', paths: lattice(40), vbW: 800, vbH: 40 },
  { name: 'Lattice column', paths: lattice(20, true), vbW: 40, vbH: 400 },
  { name: 'Botanical sprig', paths: sprig(), vbW: 60 },
  { name: 'Fine ring', paths: [circle(48) + ' ' + circle(47)] },
  { name: 'Fine frame', paths: [rect(1, 1, 98, 98) + ' ' + rect(1.7, 1.7, 96.6, 96.6)] },
  { name: 'Fine divider', paths: ['M0 5.6 H88 V6.4 H0 Z M112 5.6 H200 V6.4 H112 Z M100 1.5 L104.5 6 L100 10.5 L95.5 6 Z'], vbW: 200, vbH: 12 },
  { name: 'Slash lines', paths: [0, 1, 2].map(i => `M${i * 8} ${44 + i * 3} L${100 - i * 10} ${6 + i * 9} L${100 - i * 10} ${9 + i * 9} L${i * 8} ${47 + i * 3} Z`), vbH: 56 },
];

export const graphicLayer = (g: Graphic, x: number, y: number, size: number, color: string): Layer => {
  const vbW = g.vbW ?? 100, vbH = g.vbH ?? 100;
  return { id: uid(), kind: 'path', x, y, w: size, h: size * (vbH / vbW), rot: 0, opacity: 1, path: { name: g.name, paths: g.paths, vbW, vbH, mode: 'fill', color, sw: 0 } };
};

export type IconData = { n: string; t: string; p: string[] };
let icons: Promise<IconData[]> | null = null;
export const loadIcons = () => (icons ??= fetch('/studio-assets/icons-v1.json').then(r => r.json()).catch(() => { icons = null; return []; }));
export const iconLayer = (ic: IconData, x: number, y: number, size: number, color: string): Layer =>
  ({ id: uid(), kind: 'path', x, y, w: size, h: size, rot: 0, opacity: 1, path: { name: ic.n.replace(/-/g, ' '), paths: ic.p, vbW: 24, vbH: 24, mode: 'stroke', color, sw: 2 } });

/* ---------- QR codes ---------- */
export type QrKind = 'url' | 'whatsapp' | 'phone' | 'email' | 'vcard' | 'text';
export type QrFields = { kind: QrKind; url?: string; phone?: string; email?: string; name?: string; company?: string; text?: string };
export function qrPayload(q: QrFields): string {
  const digits = (q.phone ?? '').replace(/[^\d+]/g, '');
  if (q.kind === 'url') return /^https?:\/\//i.test(q.url ?? '') ? q.url! : `https://${q.url ?? ''}`;
  if (q.kind === 'whatsapp') return `https://wa.me/${digits.replace(/\D/g, '')}`;
  if (q.kind === 'phone') return `tel:${digits}`;
  if (q.kind === 'email') return `mailto:${q.email ?? ''}`;
  if (q.kind === 'vcard') return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${q.name ?? ''}`, q.company ? `ORG:${q.company}` : '', digits ? `TEL:${digits}` : '', q.email ? `EMAIL:${q.email}` : '', q.url ? `URL:${q.url}` : '', 'END:VCARD'].filter(Boolean).join('\n');
  return q.text ?? '';
}
/** Builds the QR code as one filled path (rows of dark modules merged), with a 2-module quiet zone. */
export function qrPath(data: string): Pick<PathProps, 'paths' | 'vbW' | 'vbH'> {
  const qr = QRCode.create(data || ' ', { errorCorrectionLevel: 'M' });
  const n = qr.modules.size, q = 2, d: string[] = [];
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (qr.modules.get(y, x)) { const s = x; while (x < n && qr.modules.get(y, x)) x++; d.push(`M${s + q} ${y + q}h${x - s}v1h${s - x}z`); }
      else x++;
    }
  }
  return { paths: [d.join('')], vbW: n + 2 * q, vbH: n + 2 * q };
}
export const qrLayer = (fields: QrFields, x: number, y: number, size: number, color = '#0B0D12'): Layer => {
  const data = qrPayload(fields);
  return { id: uid(), kind: 'path', x, y, w: size, h: size, rot: 0, opacity: 1, path: { name: 'QR code', ...qrPath(data), mode: 'fill', color, sw: 0, qr: JSON.stringify(fields), bg: '#FFFFFF' } };
};

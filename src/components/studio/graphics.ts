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

/* Ready-made designs. Each template fills every side of the chosen product from the customer's brand kit
   (name, tagline, contacts, colours, logo), so a customer only has to check and adjust. */
import type { StudioProduct, StudioSide } from '@/data/studio';
import { isBoxStyle } from '@/data/studio';
import { uid, fitText, sideDims, safeInset, type Design, type Layer, type TextProps, type SideDesign, type Finish, type Pattern } from './engine';
import { GRAPHICS, graphicLayer, qrLayer } from './graphics';

export type Brand = { name: string; tagline: string; phone: string; email: string; website: string; address: string; c1: string; c2: string; logo?: { url: string; name: string; origW: number; origH: number } };
export const DEFAULT_BRAND: Brand = { name: 'Your Brand', tagline: 'Your tagline here', phone: 'Your phone number', email: 'hello@yourbrand.com', website: 'yourbrand.com', address: 'Your address', c1: '#0A208C', c2: '#22C3EE' };
/** Repairs saved brand details (an old or broken draft could hold a list or missing fields): always a full Brand. */
export function fixBrand(b: unknown): Brand {
  const o = b && typeof b === 'object' && !Array.isArray(b) ? b as Record<string, unknown> : {};
  const str = (k: keyof Brand) => (typeof o[k] === 'string' ? (o[k] as string).slice(0, 200) : DEFAULT_BRAND[k] as string);
  const col = (k: 'c1' | 'c2') => (typeof o[k] === 'string' && /^#[0-9a-f]{6}$/i.test(o[k] as string) ? (o[k] as string) : DEFAULT_BRAND[k]);
  const logo = o.logo && typeof o.logo === 'object' && typeof (o.logo as { url?: unknown }).url === 'string' ? o.logo as Brand['logo'] : undefined;
  return { name: str('name'), tagline: str('tagline'), phone: str('phone'), email: str('email'), website: str('website'), address: str('address'), c1: col('c1'), c2: col('c2'), ...(logo ? { logo } : {}) };
}

type Role = 'main' | 'back' | 'side' | 'inside';
const roleOf = (s: StudioSide, i: number): Role => {
  if (/inside/i.test(s.name)) return 'inside';
  if (i === 0) return 'main';
  if (s.face === 'left' || s.face === 'right' || /gusset|sleeve|side/i.test(s.name)) return 'side';
  if (s.face === 'back' || /back/i.test(s.name)) return 'back';
  return i === 0 ? 'main' : 'back';
};

/* ---------- little builders ---------- */
type Ctx = { w: number; h: number; m: number; b: Brand };
const T = (c: Ctx, text: string, x: number, y: number, size: number, o: Partial<TextProps> & { finish?: Finish; maxW?: number } = {}): Layer => {
  const { finish, maxW, ...t } = o;
  let l = fitText({ id: uid(), kind: 'text', x, y, w: 1, h: 1, rot: 0, opacity: 1, finish, text: { text, font: 'Plus Jakarta Sans Variable', size, color: '#0B0D12', bold: false, italic: false, align: 'center', spacing: 0, curve: 0, ...t } } as Layer);
  const room = maxW ?? (c.w - 2 * c.m) * 0.94;
  if (l.w > room && l.kind === 'text') l = fitText({ ...l, text: { ...l.text, size: l.text.size * room / l.w } });
  if (l.kind === 'text' && t.align === 'left') l = { ...l, x: x + l.w / 2 };
  if (l.kind === 'text' && t.align === 'right') l = { ...l, x: x - l.w / 2 };
  return l;
};
const R = (x: number, y: number, w: number, h: number, fill: string, o: { round?: boolean; finish?: Finish } = {}): Layer => ({ id: uid(), kind: 'shape', x, y, w, h, rot: 0, opacity: 1, finish: o.finish, shape: { shape: o.round ? 'rounded' : 'rect', fill, stroke: fill, strokeW: 0 } });
const G = (name: string, x: number, y: number, size: number, color: string, finish?: Finish): Layer => ({ ...graphicLayer(GRAPHICS.find(g => g.name === name)!, x, y, size, color), finish });
/** A frame stretched to the panel (inset from the edges). */
const FRAME = (c: Ctx, name: string, color: string, finish?: Finish, k = 0.9): Layer => ({ ...G(name, c.w / 2, c.h / 2, 1, color, finish), w: c.w * k - c.m, h: c.h * k - c.m });
/** The customer's logo, or a neat monogram until they upload one. */
const LOGO = (c: Ctx, x: number, y: number, maxW: number, maxH: number, color = c.b.c1, finish?: Finish): Layer[] => {
  const lg = c.b.logo;
  if (lg) { const r = lg.origW / lg.origH || 1, w = Math.min(maxW, maxH * r); return [{ id: uid(), kind: 'image', x, y, w, h: w / r, rot: 0, opacity: 1, finish, image: { src: lg.url, name: lg.name, origW: lg.origW, origH: lg.origH } }]; }
  const s = Math.min(maxW, maxH);
  return [{ ...G('Ring', x, y, s, color, finish) }, T(c, (c.b.name.trim()[0] || 'B').toUpperCase(), x, y, s * 0.5, { bold: true, color, finish, font: 'Playfair Display' })];
};
const sd = (bg: string, layers: Layer[], pattern?: Pattern): SideDesign => ({ bg, layers, pattern });

export type Template = { id: string; name: string; group: string; fits: (p: StudioProduct) => boolean; side: (role: Role, c: Ctx) => SideDesign };

const box = (p: StudioProduct) => isBoxStyle(p.style || 'flat');
const area = (p: StudioProduct) => Math.max(...p.sides.map(s => sideDims(s).w * sideDims(s).h));
const card = (p: StudioProduct) => p.style === 'flat' && p.sides.length >= 2 && area(p) <= 16;
const label = (p: StudioProduct) => p.style === 'flat' && p.sides.length === 1;
const wear = (p: StudioProduct) => p.style === 'apparel' || /tote|shirt|hoodie/i.test(p.name);
const poster = (p: StudioProduct) => p.style === 'flat' && area(p) > 30 && !wear(p);

export const TEMPLATES: Template[] = [
  /* ---------- boxes and bags ---------- */
  { id: 'bakery', name: 'Bakery', group: 'Food and bakery', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), brown = '#6B3F1D';
    if (r === 'main') return sd('#F7EFE3', [G('Wheat', w / 2, h * 0.3, k * 0.28, b.c1 === DEFAULT_BRAND.c1 ? '#B7791F' : b.c1), T(c, b.name, w / 2, h * 0.6, k * 0.16, { font: 'Dancing Script', bold: true, color: brown }), T(c, b.tagline.toUpperCase(), w / 2, h * 0.76, k * 0.045, { spacing: 30, color: '#8A6A4F' })]);
    if (r === 'inside') return sd('#F7EFE3', [T(c, 'Freshly baked for you', w / 2, h * 0.45, k * 0.1, { font: 'Dancing Script', bold: true, color: brown }), T(c, b.website, w / 2, h * 0.62, k * 0.045, { color: '#8A6A4F' })]);
    return sd('#F7EFE3', [T(c, b.name, w / 2, h * 0.42, Math.min(h * 0.22, k * 0.25), { font: 'Dancing Script', bold: true, color: brown }), T(c, `${b.phone}  ·  ${b.website}`, w / 2, h * 0.7, Math.min(h * 0.09, k * 0.07), { color: '#8A6A4F' })]);
  } },
  { id: 'pharma', name: 'Pharmaceutical', group: 'Health', fits: box, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#FFFFFF', [R(w / 2, h * 0.1, w, h * 0.2, b.c1), T(c, b.name.toUpperCase(), w / 2, h * 0.1, k * 0.07, { bold: true, color: '#FFFFFF', spacing: 10 }), T(c, 'Product Name', w / 2, h * 0.42, k * 0.12, { bold: true, color: b.c1 }), T(c, '500 mg Tablets', w / 2, h * 0.56, k * 0.065, { color: '#374151' }), R(w / 2, h * 0.9, w, h * 0.04, b.c2), T(c, '30 tablets', w - m - k * 0.02, h * 0.78, k * 0.05, { align: 'right', bold: true, color: '#374151' })]);
    if (r === 'back') return sd('#FFFFFF', [T(c, 'Composition\nEach tablet contains…\n\nDirections\nAs directed by the physician.\n\nStorage\nStore below 30°C, away from light.\nKeep out of reach of children.', m + k * 0.02, h / 2, k * 0.05, { align: 'left', color: '#374151', lineH: 1.35, maxW: w - 2 * m })]);
    return sd('#FFFFFF', [T(c, b.name, w / 2, h * 0.35, Math.min(h * 0.12, k * 0.2), { bold: true, color: b.c1 }), T(c, 'Manufactured by ' + b.name, w / 2, h * 0.62, Math.min(h * 0.06, k * 0.08), { color: '#6B7280' })]);
  } },
  { id: 'cosmetics', name: 'Beauty and cosmetics', group: 'Beauty', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), ink = '#5B3A3A';
    if (r === 'main') return sd('#F6EDE8', [FRAME(c, 'Frame', '#C8A96A', 'gold'), T(c, b.name, w / 2, h * 0.46, k * 0.15, { font: 'Cormorant Garamond', bold: true, color: ink, finish: 'gold', maxW: Math.min(w, h * 1.6) * 0.6 }), T(c, b.tagline.toUpperCase(), w / 2, h * 0.62, k * 0.04, { spacing: 40, color: ink })]);
    if (r === 'inside') return sd('#F6EDE8', [T(c, 'Made with care', w / 2, h / 2, k * 0.1, { font: 'Cormorant Garamond', italic: true, color: ink })]);
    return sd('#F6EDE8', [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.1), { font: 'Cormorant Garamond', color: ink, spacing: 10 })]);
  } },
  { id: 'ecommerce', name: 'E-commerce brand', group: 'Retail', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd(b.c1, [...LOGO(c, w / 2, h * 0.38, w * 0.4, h * 0.3, '#FFFFFF'), T(c, b.name, w / 2, h * 0.66, k * 0.11, { bold: true, color: '#FFFFFF' }), T(c, b.website, w / 2, h * 0.8, k * 0.045, { color: '#FFFFFF', spacing: 10 })]);
    if (r === 'inside') return sd('#FFFFFF', [T(c, 'Thank you for your order!', w / 2, h * 0.42, k * 0.09, { bold: true, color: b.c1 }), T(c, `Share your unboxing and tag us · ${b.website}`, w / 2, h * 0.58, k * 0.045, { color: '#4B5563' })]);
    return sd(b.c1, [T(c, b.website, w / 2, h / 2, Math.min(h * 0.16, k * 0.12), { bold: true, color: '#FFFFFF', spacing: 10 })]);
  } },
  { id: 'fastfood', name: 'Burgers and fast food', group: 'Food and bakery', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), dots: Pattern = { kind: 'dots', color: '#FFFFFF', scale: 25, opacity: 0.12 };
    if (r === 'main' || r === 'back') return sd('#C62828', [T(c, b.name.toUpperCase(), w / 2, h * 0.44, k * 0.2, { font: 'Anton', color: '#FFC107', spacing: 4 }), T(c, 'FRESH  ·  HOT  ·  TASTY', w / 2, h * 0.66, k * 0.055, { bold: true, color: '#FFFFFF', spacing: 20 })], dots);
    return sd('#C62828', [T(c, b.phone, w / 2, h / 2, Math.min(h * 0.18, k * 0.12), { font: 'Anton', color: '#FFC107', spacing: 4 })], dots);
  } },
  { id: 'eco', name: 'Eco kraft', group: 'Retail', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), kraft: Pattern = { kind: 'kraft', color: '#5A3B1A', scale: 60, opacity: 0.5 }, ink = '#3E2A14';
    if (r === 'main') return sd('#C9A574', [G('Leaf', w / 2, h * 0.3, k * 0.22, '#2F5D2B'), T(c, b.name.toUpperCase(), w / 2, h * 0.58, k * 0.11, { font: 'Josefin Sans', bold: true, color: ink, spacing: 15 }), T(c, '100% recyclable packaging', w / 2, h * 0.73, k * 0.045, { color: ink })], kraft);
    return sd('#C9A574', [T(c, b.website, w / 2, h / 2, Math.min(h * 0.14, k * 0.1), { font: 'Josefin Sans', color: ink, spacing: 10 })], kraft);
  } },
  { id: 'luxury', name: 'Luxury black and gold', group: 'Premium', fits: p => box(p) || card(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#111111', [FRAME(c, 'Double frame', '#C8A96A', 'gold'), T(c, b.name.toUpperCase(), w / 2, h * 0.48, k * 0.12, { font: 'Cinzel', bold: true, color: '#D4B26A', spacing: 12, finish: 'gold', maxW: Math.min(w, h * 1.6) * 0.6 }), T(c, b.tagline, w / 2, h * 0.62, k * 0.045, { font: 'Cormorant Garamond', italic: true, color: '#D4B26A' })]);
    if (r === 'back' && w * h <= 16) return sd('#111111', [T(c, `${b.phone}\n${b.email}\n${b.website}`, w / 2, h / 2, k * 0.085, { color: '#D4B26A', lineH: 1.5, finish: 'gold' })]);
    return sd('#111111', [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.1), { font: 'Cinzel', color: '#D4B26A', spacing: 10, finish: 'gold' })]);
  } },
  { id: 'corporate', name: 'Corporate minimal', group: 'Business', fits: p => box(p) || poster(p), side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#FFFFFF', [...LOGO(c, m + k * 0.12, m + k * 0.1, k * 0.24, k * 0.16), T(c, b.name, m + k * 0.02, h * 0.62, k * 0.11, { bold: true, align: 'left', color: '#0B0D12' }), T(c, b.tagline, m + k * 0.02, h * 0.74, k * 0.05, { align: 'left', color: '#4B5563' }), R(w / 2, h - m - k * 0.01, w - 2 * m, k * 0.015, b.c1)]);
    return sd('#FFFFFF', [T(c, `${b.website}  ·  ${b.phone}`, w / 2, h / 2, Math.min(h * 0.1, k * 0.07), { color: '#374151' })]);
  } },

  /* ---------- business cards ---------- */
  { id: 'card-classic', name: 'Classic card', group: 'Business cards', fits: card, side: (r, c) => {
    const { w, h, b, m } = c;
    if (r === 'main') return sd('#FFFFFF', [...LOGO(c, w / 2, h * 0.4, w * 0.4, h * 0.36), T(c, b.name, w / 2, h * 0.76, h * 0.1, { bold: true })]);
    return sd('#FFFFFF', [T(c, b.name, m + 0.05, h * 0.24, h * 0.1, { bold: true, align: 'left', color: b.c1 }), T(c, b.tagline, m + 0.05, h * 0.36, h * 0.055, { align: 'left', color: '#6B7280' }), T(c, `${b.phone}\n${b.email}\n${b.website}`, m + 0.05, h * 0.68, h * 0.06, { align: 'left', color: '#374151', lineH: 1.5, maxW: w * 0.58 }), qrLayer({ kind: 'url', url: b.website }, w - m - h * 0.22, h * 0.62, h * 0.42)]);
  } },
  { id: 'card-band', name: 'Modern colour', group: 'Business cards', fits: card, side: (r, c) => {
    const { w, h, b, m } = c;
    if (r === 'main') return sd(b.c1, [T(c, b.name, w / 2, h * 0.46, h * 0.14, { bold: true, color: '#FFFFFF' }), T(c, b.tagline.toUpperCase(), w / 2, h * 0.62, h * 0.05, { color: '#FFFFFF', spacing: 25 })]);
    return sd('#FFFFFF', [R(0.06, h / 2, 0.12, h, b.c1), T(c, b.name, m + 0.2, h * 0.28, h * 0.1, { bold: true, align: 'left' }), T(c, `${b.phone}\n${b.email}\n${b.website}\n${b.address}`, m + 0.2, h * 0.66, h * 0.058, { align: 'left', color: '#374151', lineH: 1.45 })]);
  } },
  { id: 'card-minimal', name: 'Minimal', group: 'Business cards', fits: card, side: (r, c) => {
    const { w, h, b } = c;
    if (r === 'main') return sd('#F5F0E6', [T(c, b.name.toUpperCase(), w / 2, h / 2, h * 0.09, { spacing: 40, color: '#0B0D12' })]);
    return sd('#F5F0E6', [T(c, `${b.phone}   ·   ${b.email}`, w / 2, h * 0.46, h * 0.055, { color: '#374151' }), T(c, b.website, w / 2, h * 0.58, h * 0.055, { color: '#374151', spacing: 10 })]);
  } },

  /* ---------- labels ---------- */
  { id: 'label-badge', name: 'Round badge', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    return sd('#FFFFFF', [G('Round badge', w / 2, h / 2, k * 0.92, b.c1), T(c, b.name.toUpperCase(), w / 2, h * 0.36, k * 0.1, { bold: true, color: '#FFFFFF', curve: 45, spacing: 10, maxW: k * 0.7 }), T(c, b.tagline, w / 2, h * 0.56, k * 0.06, { color: '#FFFFFF', maxW: k * 0.6 }), G('Starburst', w / 2, h * 0.7, k * 0.08, b.c2)]);
  } },
  { id: 'label-jar', name: 'Jar label', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    return sd('#FFFDF7', [R(w / 2, h * 0.45, w, h * 0.3, b.c1), T(c, b.name, w / 2, h * 0.45, k * 0.13, { font: 'Playfair Display', bold: true, color: '#FFFFFF' }), T(c, b.tagline, w / 2, h * 0.72, k * 0.06, { color: '#374151' }), T(c, 'Net wt. 250 g', w / 2, h * 0.84, k * 0.05, { color: '#6B7280' })]);
  } },
  { id: 'label-seal', name: 'Vintage seal', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    return sd('#F5F0E6', [G('Seal', w / 2, h / 2, k * 0.92, b.c1), G('Ring', w / 2, h / 2, k * 0.62, '#F5F0E6'), T(c, b.name.toUpperCase(), w / 2, h * 0.48, k * 0.09, { font: 'Cinzel', bold: true, color: '#F5F0E6', maxW: k * 0.52 }), T(c, 'EST. 2026', w / 2, h * 0.6, k * 0.045, { color: '#F5F0E6', spacing: 30 })]);
  } },

  /* ---------- apparel ---------- */
  { id: 'wear-chest', name: 'Chest logo', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'side') return sd('#FFFFFF', [T(c, b.name.toUpperCase(), w / 2, h / 2, k * 0.18, { bold: true, color: b.c1, maxW: w * 0.9 })]);
    if (r === 'main') return sd('#FFFFFF', [...LOGO(c, w / 2, h * 0.22, w * 0.3, h * 0.16), T(c, b.name.toUpperCase(), w / 2, h * 0.36, k * 0.05, { bold: true, spacing: 20, color: '#0B0D12' })]);
    return sd('#FFFFFF', [T(c, b.name.toUpperCase(), w / 2, h * 0.3, k * 0.13, { font: 'Bebas Neue', color: '#0B0D12', spacing: 5 }), T(c, b.website, w / 2, h * 0.42, k * 0.04, { color: '#4B5563', spacing: 10 })]);
  } },

  /* ---------- posters and flyers ---------- */
  { id: 'poster-event', name: 'Event or sale', group: 'Posters', fits: poster, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#FFFFFF', [R(w / 2, h * 0.32, w, h * 0.64, b.c1), T(c, 'GRAND\nOPENING', w / 2, h * 0.28, k * 0.18, { font: 'Anton', color: '#FFFFFF', lineH: 1.05 }), T(c, b.tagline, w / 2, h * 0.54, k * 0.045, { color: '#FFFFFF' }), T(c, b.name, w / 2, h * 0.74, k * 0.08, { bold: true, color: b.c1 }), T(c, `${b.address}  ·  ${b.phone}`, w / 2, h * 0.84, k * 0.035, { color: '#374151' }), qrLayer({ kind: 'url', url: b.website }, w - m - k * 0.09, h - m - k * 0.09, k * 0.16)]);
    return sd('#FFFFFF', [T(c, b.name, w / 2, h / 2, k * 0.08, { bold: true, color: b.c1 })]);
  } },
];

export const templatesFor = (p: StudioProduct) => TEMPLATES.filter(t => t.fits(p));

/** Builds a full design for every side of the product from a template and the brand kit. */
export function applyTemplate(t: Template, sides: StudioSide[], brand: Brand): Design {
  return Object.fromEntries(sides.map((s, i) => {
    const { w, h } = sideDims(s);
    return [s.name, t.side(roleOf(s, i), { w, h, m: safeInset(w, h), b: brand })];
  }));
}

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
const pouchP = (p: StudioProduct) => /pouch/i.test(p.id + ' ' + p.name);
const poster = (p: StudioProduct) => p.style === 'flat' && area(p) > 30 && !wear(p) && !pouchP(p);
const boxOrPouch = (p: StudioProduct) => box(p) || pouchP(p);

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

  /* ---------- more boxes (Dec 2026 library) ---------- */
  { id: 'coffee', name: 'Coffee roastery', group: 'Food and bakery', fits: boxOrPouch, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), bg = '#2B1D14', ink = '#EBDCC6';
    if (r === 'main') return sd(bg, [G('Ring', w / 2, h * 0.32, k * 0.3, ink), T(c, b.name.trim()[0]?.toUpperCase() || 'C', w / 2, h * 0.32, k * 0.13, { font: 'Playfair Display', bold: true, color: ink }), T(c, b.name.toUpperCase(), w / 2, h * 0.6, k * 0.09, { font: 'Josefin Sans', bold: true, color: ink, spacing: 20 }), T(c, 'SMALL BATCH  ·  FRESHLY ROASTED', w / 2, h * 0.72, k * 0.038, { color: '#C7A77D', spacing: 25 })]);
    if (r === 'back') return sd(bg, [T(c, 'Origin  ·  Roast  ·  Notes\nSingle origin, medium roast.\nChocolate, caramel, citrus.', w / 2, h * 0.45, k * 0.05, { color: ink, lineH: 1.5 }), T(c, b.website, w / 2, h * 0.8, k * 0.04, { color: '#C7A77D', spacing: 10 })]);
    return sd(bg, [T(c, b.name.toUpperCase(), w / 2, h / 2, Math.min(h * 0.16, k * 0.12), { font: 'Josefin Sans', bold: true, color: ink, spacing: 15 })]);
  } },
  { id: 'skincare', name: 'Clean skincare', group: 'Beauty', fits: boxOrPouch, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h), ink = '#2E3A36';
    if (r === 'main') return sd('#FFFFFF', [R(w / 2, h - m - k * 0.08, w, k * 0.16, '#E7EFEA'), T(c, b.name.toLowerCase(), w / 2, h * 0.36, k * 0.13, { font: 'DM Sans', color: ink, spacing: -2 }), T(c, 'Hydrating face serum', w / 2, h * 0.5, k * 0.055, { color: '#5F6F69' }), T(c, '30 ml  ·  1 fl oz', w / 2, h - m - k * 0.08, k * 0.04, { color: ink, spacing: 10 })]);
    if (r === 'back') return sd('#FFFFFF', [T(c, 'How to use\nApply two drops to clean skin, morning and night.\n\nIngredients\nAqua, glycerin, niacinamide…', m + k * 0.03, h / 2, k * 0.045, { align: 'left', color: '#4B5563', lineH: 1.4, maxW: w - 2 * m })]);
    return sd('#FFFFFF', [T(c, b.name.toLowerCase(), w / 2, h / 2, Math.min(h * 0.14, k * 0.12), { font: 'DM Sans', color: ink })]);
  } },
  { id: 'kids', name: 'Kids and toys', group: 'Retail', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), dots: Pattern = { kind: 'dots', color: '#FFFFFF', scale: 30, opacity: 0.35 };
    if (r === 'main') return sd('#FFB703', [G('Starburst', w * 0.2, h * 0.24, k * 0.16, '#FB5607'), G('Heart', w * 0.82, h * 0.78, k * 0.14, '#3A86FF'), T(c, b.name, w / 2, h * 0.48, k * 0.16, { font: 'Fredoka', bold: true, color: '#1D3557' }), T(c, 'Ages 3+  ·  Play and learn', w / 2, h * 0.66, k * 0.05, { font: 'Fredoka', color: '#1D3557' })], dots);
    return sd('#3A86FF', [T(c, b.name, w / 2, h / 2, Math.min(h * 0.2, k * 0.14), { font: 'Fredoka', bold: true, color: '#FFFFFF' })], dots);
  } },
  { id: 'jewellery', name: 'Jewellery', group: 'Premium', fits: p => box(p) || card(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), navy = '#14213D';
    if (r === 'main') return sd(navy, [G('Crown', w / 2, h * 0.3, k * 0.16, '#D9DDE3', 'silver'), T(c, b.name, w / 2, h * 0.52, k * 0.13, { font: 'Cormorant Garamond', bold: true, color: '#E5E7EB', finish: 'silver' }), T(c, 'FINE JEWELLERY', w / 2, h * 0.66, k * 0.04, { color: '#C3C8D0', spacing: 45 })]);
    if (r === 'back' && w * h <= 16) return sd(navy, [T(c, `${b.phone}\n${b.email}\n${b.website}`, w / 2, h / 2, k * 0.085, { color: '#E5E7EB', lineH: 1.5, finish: 'silver' })]);
    return sd(navy, [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.09), { font: 'Cormorant Garamond', color: '#E5E7EB', spacing: 10, finish: 'silver' })]);
  } },
  { id: 'organic', name: 'Organic and farm', group: 'Food and bakery', fits: boxOrPouch, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), sage = '#DDE5D3', ink = '#2F4A2A';
    if (r === 'main') return sd(sage, [G('Leaf', w * 0.5, h * 0.26, k * 0.18, '#4F7942'), T(c, b.name, w / 2, h * 0.48, k * 0.14, { font: 'Lora', bold: true, color: ink }), G('Divider', w / 2, h * 0.6, k * 0.4, '#4F7942'), T(c, 'Organic  ·  Farm fresh  ·  No additives', w / 2, h * 0.7, k * 0.045, { color: ink })]);
    return sd(sage, [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.09), { font: 'Lora', color: ink })]);
  } },
  { id: 'tech', name: 'Tech and gadgets', group: 'Retail', fits: box, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h), grid: Pattern = { kind: 'grid', color: '#FFFFFF', scale: 30, opacity: 0.06 };
    if (r === 'main') return sd('#0B0D12', [T(c, b.name.toUpperCase(), m + k * 0.04, h * 0.3, k * 0.1, { font: 'Space Mono', bold: true, color: '#FFFFFF', align: 'left' }), T(c, 'Model X1  ·  Wireless', m + k * 0.04, h * 0.42, k * 0.045, { font: 'Space Mono', color: '#22C3EE', align: 'left' }), R(w / 2, h - m - k * 0.04, w - 2 * m, k * 0.012, '#22C3EE')], grid);
    if (r === 'back') return sd('#0B0D12', [T(c, 'In the box\n· Device\n· USB-C cable\n· Quick start guide', m + k * 0.04, h / 2, k * 0.05, { font: 'Space Mono', align: 'left', color: '#D1D5DB', lineH: 1.5 })], grid);
    return sd('#0B0D12', [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.08), { font: 'Space Mono', color: '#FFFFFF' })], grid);
  } },
  { id: 'fashion', name: 'Fashion boutique', group: 'Retail', fits: p => box(p) || card(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#FFFFFF', [T(c, b.name.toUpperCase(), w / 2, h * 0.46, k * 0.2, { font: 'Bebas Neue', color: '#0B0D12', spacing: 8 }), T(c, 'NEW COLLECTION', w / 2, h * 0.64, k * 0.04, { color: '#0B0D12', spacing: 60 })]);
    if (r === 'inside') return sd('#0B0D12', [T(c, 'Wear it well.', w / 2, h / 2, k * 0.12, { font: 'Playfair Display', italic: true, color: '#FFFFFF' })]);
    return sd('#0B0D12', [T(c, b.name.toUpperCase(), w / 2, h / 2, Math.min(h * 0.2, k * 0.14), { font: 'Bebas Neue', color: '#FFFFFF', spacing: 8 })]);
  } },
  { id: 'sweets', name: 'Sweets and mithai', group: 'Food and bakery', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), pink = '#F9D9E0', ink = '#7A1F3D', chev: Pattern = { kind: 'chevron', color: '#7A1F3D', scale: 40, opacity: 0.06 };
    if (r === 'main') return sd(pink, [FRAME(c, 'Rounded frame', '#C8A96A', 'gold'), G('Corner ornament', w * 0.5, h * 0.24, k * 0.16, '#C8A96A', 'gold'), T(c, b.name, w / 2, h * 0.5, k * 0.15, { font: 'Great Vibes', color: ink, maxW: w * 0.7 }), T(c, 'Traditional sweets, made fresh', w / 2, h * 0.66, k * 0.045, { color: ink })], chev);
    return sd(pink, [T(c, b.name, w / 2, h / 2, Math.min(h * 0.2, k * 0.14), { font: 'Great Vibes', color: ink })], chev);
  } },
  { id: 'festive', name: 'Eid and festive gift', group: 'Gifts and events', fits: p => box(p) || card(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), green = '#0F3B2E', gold = '#D4B26A';
    if (r === 'main') return sd(green, [FRAME(c, 'Double frame', gold, 'gold'), G('Starburst', w / 2, h * 0.28, k * 0.12, gold, 'gold'), T(c, 'Eid Mubarak', w / 2, h * 0.5, k * 0.15, { font: 'Great Vibes', color: gold, finish: 'gold', maxW: w * 0.7 }), T(c, `With love from ${b.name}`, w / 2, h * 0.66, k * 0.045, { color: '#F3EBD6' })]);
    if (r === 'inside' || (r === 'back' && w * h <= 16)) return sd('#F7F2E6', [T(c, 'Wishing you and your family\njoy, peace and blessings.', w / 2, h / 2, k * 0.07, { font: 'Lora', italic: true, color: green, lineH: 1.5 })]);
    return sd(green, [T(c, b.name, w / 2, h / 2, Math.min(h * 0.16, k * 0.12), { font: 'Cinzel', color: gold, spacing: 10, finish: 'gold' })]);
  } },
  { id: 'wedding', name: 'Wedding favours', group: 'Gifts and events', fits: p => box(p) || card(p), side: (r, c) => {
    const { w, h } = c, k = Math.min(w, h), ivory = '#FBF7F0', ink = '#6B5B4B';
    if (r === 'main') return sd(ivory, [FRAME(c, 'Frame', '#C8A96A', 'gold', 0.86), T(c, 'Ayesha & Ali', w / 2, h * 0.44, k * 0.14, { font: 'Great Vibes', color: ink, maxW: w * 0.72 }), T(c, 'THANK YOU FOR CELEBRATING WITH US', w / 2, h * 0.6, k * 0.035, { color: ink, spacing: 25, maxW: w * 0.7 }), T(c, '14 · 02 · 2027', w / 2, h * 0.7, k * 0.04, { font: 'Cormorant Garamond', color: ink, spacing: 15 })]);
    return sd(ivory, [T(c, 'With love', w / 2, h / 2, Math.min(h * 0.2, k * 0.12), { font: 'Great Vibes', color: ink })]);
  } },
  { id: 'pizza', name: 'Pizza and takeaway', group: 'Food and bakery', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), checks: Pattern = { kind: 'checks', color: '#C62828', scale: 60, opacity: 0.9 };
    if (r === 'main') return sd('#FFFFFF', [R(w / 2, h / 2, w * 0.7, h * 0.46, '#FFFFFF', { round: true }), T(c, b.name.toUpperCase(), w / 2, h * 0.46, k * 0.13, { font: 'Anton', color: '#C62828', maxW: w * 0.62 }), T(c, `Order again: ${b.phone}`, w / 2, h * 0.6, k * 0.045, { bold: true, color: '#1B5E20', maxW: w * 0.62 })], checks);
    return sd('#FFFFFF', [T(c, 'HOT & FRESH', w / 2, h / 2, Math.min(h * 0.2, k * 0.12), { font: 'Anton', color: '#C62828', spacing: 6 })], checks);
  } },
  { id: 'clinical', name: 'Clinical blue', group: 'Health', fits: boxOrPouch, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h), blue = '#0B5394';
    if (r === 'main') return sd('#FFFFFF', [R(w * 0.06, h / 2, w * 0.12, h, blue), R(w * 0.14, h / 2, w * 0.02, h, '#5DADE2'), T(c, 'Product Name', w * 0.56, h * 0.38, k * 0.11, { bold: true, color: blue, maxW: w * 0.7 }), T(c, 'Syrup  ·  120 ml', w * 0.56, h * 0.52, k * 0.055, { color: '#374151', maxW: w * 0.7 }), T(c, b.name, w * 0.56, h * 0.84, k * 0.05, { bold: true, color: blue, maxW: w * 0.7 }), T(c, 'Rx only', w - m - k * 0.06, m + k * 0.06, k * 0.04, { bold: true, color: '#B91C1C' })]);
    if (r === 'back') return sd('#FFFFFF', [T(c, 'Each 5 ml contains:\n…\n\nDosage: as directed by the physician.\nStore below 25°C. Protect from light.\nBatch No. ____   Mfg. ____   Exp. ____', m + k * 0.03, h / 2, k * 0.045, { align: 'left', color: '#374151', lineH: 1.4, maxW: w - 2 * m })]);
    return sd('#FFFFFF', [R(w / 2, h * 0.08, w, h * 0.16, blue), T(c, b.name, w / 2, h * 0.55, Math.min(h * 0.12, k * 0.1), { bold: true, color: blue })]);
  } },
  { id: 'candle', name: 'Candles and home', group: 'Beauty', fits: p => box(p) || label(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), ink = '#3F3A2E';
    if (r === 'main') return sd('#EFEAE0', [G('Drop', w / 2, h * 0.28, k * 0.14, '#8A7A5A'), T(c, b.name.toUpperCase(), w / 2, h * 0.5, k * 0.08, { font: 'Cormorant Garamond', bold: true, color: ink, spacing: 25 }), T(c, 'Sandalwood & Amber', w / 2, h * 0.62, k * 0.06, { font: 'Cormorant Garamond', italic: true, color: ink }), T(c, 'Hand poured  ·  40 hour burn', w / 2, h * 0.74, k * 0.035, { color: '#6B6352', spacing: 10 })]);
    return sd('#EFEAE0', [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.08), { font: 'Cormorant Garamond', color: ink, spacing: 10 })]);
  } },
  { id: 'pet', name: 'Pet supplies', group: 'Retail', fits: boxOrPouch, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), teal = '#0F766E';
    if (r === 'main') return sd('#FDF6E3', [G('Heart', w / 2, h * 0.28, k * 0.16, '#F97316'), T(c, b.name, w / 2, h * 0.5, k * 0.15, { font: 'Fredoka', bold: true, color: teal }), T(c, 'Happy pets, healthy treats', w / 2, h * 0.66, k * 0.05, { font: 'Fredoka', color: '#374151' })]);
    return sd(teal, [T(c, b.name, w / 2, h / 2, Math.min(h * 0.2, k * 0.14), { font: 'Fredoka', bold: true, color: '#FFFFFF' })]);
  } },
  { id: 'stripes', name: 'Bold stripes', group: 'Retail', fits: box, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), st: Pattern = { kind: 'diagonal', color: b.c2, scale: 50, opacity: 0.9 };
    if (r === 'main') return sd(b.c1, [R(w / 2, h / 2, w * 0.66, h * 0.42, '#FFFFFF', { round: true }), T(c, b.name, w / 2, h * 0.46, k * 0.12, { bold: true, color: b.c1, maxW: w * 0.58 }), T(c, b.website, w / 2, h * 0.58, k * 0.045, { color: '#374151', maxW: w * 0.58 })], st);
    return sd(b.c1, [], st);
  } },
  { id: 'monogram', name: 'Monogram', group: 'Premium', fits: p => box(p) || card(p) || label(p), side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), bg = '#F5F0E6';
    if (r === 'main') return sd(bg, [G('Dashed ring', w / 2, h * 0.42, k * 0.42, b.c1), T(c, (b.name.trim()[0] || 'B').toUpperCase(), w / 2, h * 0.42, k * 0.24, { font: 'Playfair Display', bold: true, color: b.c1 }), T(c, b.name.toUpperCase(), w / 2, h * 0.74, k * 0.05, { color: b.c1, spacing: 40 })]);
    return sd(bg, [T(c, b.website, w / 2, h / 2, Math.min(h * 0.12, k * 0.08), { color: b.c1, spacing: 15 })]);
  } },

  /* ---------- stand-up pouches ---------- */
  { id: 'pouch-snack', name: 'Snacks', group: 'Pouches', fits: pouchP, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), orange = '#F77F00';
    if (r === 'main') return sd(orange, [G('Starburst', w * 0.78, h * 0.18, k * 0.26, '#FCBF49'), T(c, 'NEW', w * 0.78, h * 0.18, k * 0.07, { font: 'Anton', color: '#D62828' }), T(c, b.name.toUpperCase(), w / 2, h * 0.42, k * 0.18, { font: 'Anton', color: '#FFFFFF', maxW: w * 0.85 }), T(c, 'Crunchy  ·  Spicy masala', w / 2, h * 0.56, k * 0.06, { bold: true, color: '#003049' }), R(w / 2, h * 0.86, w, h * 0.12, '#003049'), T(c, 'Net wt. 150 g', w / 2, h * 0.86, k * 0.05, { bold: true, color: '#FFFFFF' })]);
    return sd('#FFFFFF', [T(c, 'Nutrition facts\nServing size 30 g\nEnergy 150 kcal\n\nIngredients\nPotatoes, vegetable oil, spices, salt.', w * 0.1, h * 0.45, k * 0.05, { align: 'left', color: '#111827', lineH: 1.4, maxW: w * 0.8 }), T(c, b.website, w / 2, h * 0.86, k * 0.045, { color: orange })]);
  } },
  { id: 'pouch-tea', name: 'Tea', group: 'Pouches', fits: pouchP, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), green = '#1F3D2B', cream = '#F3EBD6';
    if (r === 'main') return sd(green, [G('Leaf', w / 2, h * 0.28, k * 0.2, '#A3B18A'), T(c, b.name, w / 2, h * 0.48, k * 0.16, { font: 'Playfair Display', bold: true, color: cream }), T(c, 'PREMIUM GREEN TEA', w / 2, h * 0.6, k * 0.045, { color: '#A3B18A', spacing: 35 }), T(c, '100 g  ·  Loose leaf', w / 2, h * 0.86, k * 0.045, { color: cream })]);
    return sd(cream, [T(c, 'Brewing guide\n1 tsp per cup  ·  80°C  ·  3 minutes', w / 2, h * 0.45, k * 0.055, { color: green, lineH: 1.5 }), T(c, b.website, w / 2, h * 0.85, k * 0.045, { color: green })]);
  } },
  { id: 'pouch-protein', name: 'Supplements', group: 'Pouches', fits: pouchP, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#111111', [T(c, b.name.toUpperCase(), m + k * 0.04, h * 0.2, k * 0.08, { font: 'Oswald', bold: true, color: '#FFFFFF', align: 'left', spacing: 6 }), T(c, 'WHEY\nPROTEIN', m + k * 0.04, h * 0.45, k * 0.2, { font: 'Anton', color: '#E63946', align: 'left', lineH: 1 }), T(c, '24 g protein per serving  ·  Chocolate', m + k * 0.04, h * 0.66, k * 0.045, { color: '#D1D5DB', align: 'left' }), T(c, '1 kg', w - m - k * 0.08, h * 0.88, k * 0.07, { font: 'Oswald', bold: true, color: '#FFFFFF' })]);
    return sd('#111111', [T(c, 'Supplement facts\nServing size 1 scoop (30 g)\nProtein 24 g\n\nDirections\nMix one scoop with 250 ml water or milk.', w * 0.1, h * 0.45, k * 0.05, { align: 'left', color: '#E5E7EB', lineH: 1.4, maxW: w * 0.8 })]);
  } },

  /* ---------- cards, tags and thank-you notes ---------- */
  { id: 'card-split', name: 'Two-tone', group: 'Business cards', fits: card, side: (r, c) => {
    const { w, h, b, m } = c;
    if (r === 'main') return sd('#FFFFFF', [R(w * 0.3, h / 2, w * 0.6, h, b.c1), ...LOGO(c, w * 0.3, h / 2, w * 0.4, h * 0.5, '#FFFFFF'), T(c, b.name, w * 0.8, h / 2, h * 0.08, { bold: true, color: b.c1, maxW: w * 0.34 })]);
    return sd(b.c1, [T(c, b.name, m + 0.05, h * 0.26, h * 0.1, { bold: true, align: 'left', color: '#FFFFFF' }), T(c, `${b.phone}\n${b.email}\n${b.website}`, m + 0.05, h * 0.64, h * 0.06, { align: 'left', color: '#FFFFFF', lineH: 1.5 })]);
  } },
  { id: 'card-qr', name: 'Scan to connect', group: 'Business cards', fits: card, side: (r, c) => {
    const { w, h, b, m } = c;
    if (r === 'main') return sd('#0B0D12', [T(c, b.name, w / 2, h * 0.44, h * 0.13, { bold: true, color: '#FFFFFF' }), T(c, b.tagline, w / 2, h * 0.6, h * 0.055, { color: '#9CA3AF' })]);
    return sd('#FFFFFF', [qrLayer({ kind: 'url', url: b.website }, w * 0.27, h / 2, h * 0.62), T(c, 'Scan to visit', w * 0.66, h * 0.32, h * 0.06, { color: '#6B7280', maxW: w * 0.4 }), T(c, b.website, w * 0.66, h * 0.46, h * 0.075, { bold: true, color: '#0B0D12', maxW: w * 0.42 }), T(c, `${b.phone}\n${b.email}`, w * 0.66, h * 0.68, h * 0.055, { color: '#374151', lineH: 1.4, maxW: w * 0.42 }), R(w / 2, h - m * 0.6, w, h * 0.03, b.c1)]);
  } },
  { id: 'thanks-script', name: 'Thank you (script)', group: 'Thank-you cards and tags', fits: card, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#FBF7F0', [T(c, 'Thank you', w / 2, h * 0.44, k * 0.28, { font: 'Great Vibes', color: b.c1, maxW: w * 0.8 }), T(c, `FOR SHOPPING WITH ${b.name.toUpperCase()}`, w / 2, h * 0.68, k * 0.06, { color: '#6B5B4B', spacing: 20, maxW: w * 0.8 })]);
    return sd('#FBF7F0', [T(c, 'We hope you love your order.\nTag us so we can see it!', w / 2, h * 0.44, k * 0.075, { font: 'Lora', italic: true, color: '#374151', lineH: 1.5 }), T(c, `@${b.name.toLowerCase().replace(/\s+/g, '')}`, w / 2, h * 0.72, k * 0.07, { bold: true, color: b.c1 })]);
  } },
  { id: 'thanks-discount', name: 'Thank you + discount', group: 'Thank-you cards and tags', fits: card, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd(b.c1, [T(c, 'THANK YOU!', w / 2, h * 0.42, k * 0.2, { font: 'Anton', color: '#FFFFFF', spacing: 4 }), T(c, b.name, w / 2, h * 0.64, k * 0.07, { color: '#FFFFFF' })]);
    return sd('#FFFFFF', [T(c, 'Enjoy 10% off your next order', w * 0.38, h * 0.3, k * 0.07, { bold: true, color: '#0B0D12', maxW: w * 0.6 }), R(w * 0.38, h * 0.52, w * 0.5, h * 0.18, '#F3F4F6', { round: true }), T(c, 'CODE: THANKYOU10', w * 0.38, h * 0.52, k * 0.065, { font: 'Space Mono', bold: true, color: b.c1, maxW: w * 0.46 }), qrLayer({ kind: 'url', url: b.website }, w * 0.82, h / 2, k * 0.42)]);
  } },
  { id: 'tag-price', name: 'Clothing tag', group: 'Thank-you cards and tags', fits: card, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#0B0D12', [G('Ring', w / 2, h * 0.12, k * 0.12, '#FFFFFF'), T(c, b.name.toUpperCase(), w / 2, h * 0.46, k * 0.16, { font: 'Bebas Neue', color: '#FFFFFF', spacing: 6, maxW: w * 0.86 }), T(c, b.tagline, w / 2, h * 0.6, k * 0.06, { color: '#9CA3AF', maxW: w * 0.86 })]);
    return sd('#FFFFFF', [T(c, 'Size  ______\nColour  ______\nPrice  ______', w / 2, h * 0.45, k * 0.085, { color: '#0B0D12', lineH: 1.7 }), T(c, b.website, w / 2, h * 0.84, k * 0.055, { color: '#6B7280' })]);
  } },
  { id: 'care-note', name: 'Care instructions', group: 'Thank-you cards and tags', fits: card, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#EEF2F0', [G('Leaf', w / 2, h * 0.3, k * 0.18, '#4F7942'), T(c, b.name, w / 2, h * 0.56, k * 0.12, { font: 'Lora', bold: true, color: '#2F4A2A' }), T(c, 'Care guide inside', w / 2, h * 0.7, k * 0.055, { color: '#4B5563' })]);
    return sd('#FFFFFF', [T(c, 'Caring for your product\n· Wash cold, inside out\n· Do not bleach\n· Dry flat in the shade\n· Iron on low heat', w / 2, h / 2, k * 0.065, { color: '#374151', lineH: 1.5 })]);
  } },

  /* ---------- more labels and stickers ---------- */
  { id: 'label-pill', name: 'Minimal pill', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    return sd('#FFFFFF', [R(w / 2, h / 2, w * 0.84, h * 0.4, b.c1, { round: true }), T(c, b.name, w / 2, h * 0.47, k * 0.12, { bold: true, color: '#FFFFFF', maxW: w * 0.74 }), T(c, b.website, w / 2, h * 0.6, k * 0.045, { color: '#FFFFFF', maxW: w * 0.74 })]);
  } },
  { id: 'label-honey', name: 'Honey and preserves', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    return sd('#FFF4D6', [G('Scalloped badge', w / 2, h / 2, k * 0.9, '#E0A100'), G('Ring', w / 2, h / 2, k * 0.66, '#FFF4D6'), T(c, b.name, w / 2, h * 0.46, k * 0.12, { font: 'Playfair Display', bold: true, color: '#7A4B00', maxW: k * 0.56 }), T(c, 'PURE HONEY', w / 2, h * 0.6, k * 0.05, { color: '#7A4B00', spacing: 30 })]);
  } },
  { id: 'label-stamp', name: 'Kraft stamp', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), kraft: Pattern = { kind: 'kraft', color: '#5A3B1A', scale: 60, opacity: 0.5 };
    return sd('#C9A574', [G('Dashed ring', w / 2, h / 2, k * 0.86, '#3E2A14'), T(c, 'HANDMADE', w / 2, h * 0.34, k * 0.07, { bold: true, color: '#3E2A14', spacing: 25 }), T(c, b.name, w / 2, h * 0.5, k * 0.12, { font: 'Dancing Script', bold: true, color: '#3E2A14', maxW: k * 0.66 }), T(c, 'WITH LOVE', w / 2, h * 0.66, k * 0.05, { color: '#3E2A14', spacing: 25 })], kraft);
  } },
  { id: 'label-shipping', name: 'Fragile / handle with care', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h } = c, k = Math.min(w, h);
    return sd('#FFFFFF', [R(w / 2, h / 2, w * 0.92, h * 0.92, '#D62828'), R(w / 2, h / 2, w * 0.84, h * 0.84, '#FFFFFF'), T(c, 'FRAGILE', w / 2, h * 0.44, k * 0.2, { font: 'Anton', color: '#D62828' }), T(c, 'HANDLE WITH CARE', w / 2, h * 0.62, k * 0.065, { bold: true, color: '#0B0D12', spacing: 15 })]);
  } },
  { id: 'label-ingredients', name: 'Ingredients panel', group: 'Labels', fits: label, side: (_r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    return sd('#FFFFFF', [T(c, b.name, m + k * 0.02, h * 0.16, k * 0.09, { bold: true, align: 'left', color: b.c1 }), T(c, 'Ingredients: water, sugar, natural flavours.\nNet wt. 250 g  ·  Best before: ____\nBatch No. ____', m + k * 0.02, h * 0.5, k * 0.045, { align: 'left', color: '#374151', lineH: 1.45, maxW: w - 2 * m }), R(w / 2, h - m - k * 0.03, w - 2 * m, k * 0.012, b.c1)]);
  } },

  /* ---------- more apparel ---------- */
  { id: 'wear-back', name: 'Big back print', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('', [T(c, b.name.toUpperCase(), w * 0.72, h * 0.18, k * 0.05, { bold: true, color: '#0B0D12', spacing: 10 })]);
    if (r === 'back') return sd('', [T(c, b.name.toUpperCase(), w / 2, h * 0.3, k * 0.2, { font: 'Anton', color: '#0B0D12', spacing: 2, maxW: w * 0.92 }), T(c, b.tagline.toUpperCase(), w / 2, h * 0.46, k * 0.05, { bold: true, color: '#0B0D12', spacing: 25, maxW: w * 0.9 })]);
    return sd('', []);
  } },
  { id: 'wear-varsity', name: 'Varsity', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h), red = '#B91C1C';
    if (r === 'main') return sd('', [T(c, b.name.toUpperCase(), w / 2, h * 0.24, k * 0.13, { font: 'Roboto Slab', bold: true, color: red, curve: 30, spacing: 4, maxW: w * 0.9 }), T(c, '26', w / 2, h * 0.44, k * 0.28, { font: 'Roboto Slab', bold: true, color: red, stroke: { color: '#0B0D12', w: k * 0.006 } })]);
    if (r === 'back') return sd('', [T(c, 'PLAYER', w / 2, h * 0.18, k * 0.08, { font: 'Roboto Slab', bold: true, color: red, spacing: 10 }), T(c, '26', w / 2, h * 0.4, k * 0.4, { font: 'Roboto Slab', bold: true, color: red })]);
    return sd('', [T(c, '26', w / 2, h / 2, k * 0.5, { font: 'Roboto Slab', bold: true, color: red })]);
  } },
  { id: 'wear-staff', name: 'Staff uniform', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('', [...LOGO(c, w * 0.72, h * 0.2, w * 0.22, h * 0.14), T(c, b.name, w * 0.72, h * 0.32, k * 0.04, { bold: true, color: b.c1, maxW: w * 0.4 })]);
    if (r === 'back') return sd('', [T(c, 'STAFF', w / 2, h * 0.22, k * 0.16, { font: 'Oswald', bold: true, color: b.c1, spacing: 20 }), T(c, b.website, w / 2, h * 0.34, k * 0.045, { color: '#374151' })]);
    return sd('', [T(c, b.name.toUpperCase(), w / 2, h / 2, k * 0.16, { bold: true, color: b.c1, maxW: w * 0.9 })]);
  } },
  { id: 'wear-event', name: 'Event tee', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('', [G('Starburst', w / 2, h * 0.26, k * 0.34, b.c2), T(c, 'RUN 2027', w / 2, h * 0.26, k * 0.1, { font: 'Anton', color: '#0B0D12' }), T(c, 'CITY MARATHON', w / 2, h * 0.46, k * 0.08, { font: 'Oswald', bold: true, color: b.c1, spacing: 10, maxW: w * 0.9 }), T(c, `Presented by ${b.name}`, w / 2, h * 0.54, k * 0.04, { color: '#374151', maxW: w * 0.9 })]);
    if (r === 'back') return sd('', [T(c, 'FINISHER', w / 2, h * 0.24, k * 0.14, { font: 'Anton', color: b.c1, spacing: 6 })]);
    return sd('', []);
  } },
  { id: 'wear-script', name: 'Script logo', group: 'Apparel', fits: wear, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('', [T(c, b.name, w / 2, h * 0.24, k * 0.16, { font: 'Pacifico', color: b.c1, maxW: w * 0.86 }), T(c, 'EST. 2026', w / 2, h * 0.36, k * 0.04, { bold: true, color: '#0B0D12', spacing: 40 })]);
    if (r === 'side') return sd('', [T(c, b.name, w / 2, h / 2, k * 0.2, { font: 'Pacifico', color: b.c1, maxW: w * 0.9 })]);
    return sd('', []);
  } },

  /* ---------- more posters and flyers ---------- */
  { id: 'poster-menu', name: 'Menu', group: 'Posters', fits: poster, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h), ink = '#2B1D14';
    if (r === 'main') return sd('#FBF7F0', [T(c, b.name, w / 2, h * 0.1, k * 0.1, { font: 'Playfair Display', bold: true, color: ink }), T(c, 'MENU', w / 2, h * 0.18, k * 0.04, { color: '#8A6A4F', spacing: 60 }), T(c, 'Starters\nSoup of the day ......................... 450\nGarden salad ................................ 550\n\nMains\nGrilled chicken ........................... 1,250\nBeef burger .................................. 1,100\nPasta alfredo ............................... 1,050\n\nDesserts\nChocolate cake ............................... 600', w / 2, h * 0.56, k * 0.04, { font: 'Lora', color: ink, lineH: 1.6, maxW: w - 2 * m }), T(c, `${b.phone}  ·  ${b.website}`, w / 2, h - m - k * 0.03, k * 0.03, { color: '#8A6A4F' })]);
    return sd('#FBF7F0', [T(c, b.name, w / 2, h / 2, k * 0.1, { font: 'Playfair Display', bold: true, color: ink })]);
  } },
  { id: 'poster-hiring', name: 'We are hiring', group: 'Posters', fits: poster, side: (r, c) => {
    const { w, h, b, m } = c, k = Math.min(w, h);
    if (r === 'main') return sd(b.c1, [T(c, 'WE ARE\nHIRING', m + k * 0.04, h * 0.26, k * 0.2, { font: 'Anton', color: '#FFFFFF', align: 'left', lineH: 1 }), T(c, 'Sales executive\nGraphic designer\nWarehouse assistant', m + k * 0.04, h * 0.55, k * 0.05, { bold: true, color: '#FFFFFF', align: 'left', lineH: 1.5 }), T(c, `Apply: ${b.email}`, m + k * 0.04, h * 0.76, k * 0.04, { color: '#FFFFFF', align: 'left' }), qrLayer({ kind: 'url', url: b.website }, w - m - k * 0.1, h - m - k * 0.1, k * 0.18)]);
    return sd('#FFFFFF', [T(c, b.name, w / 2, h / 2, k * 0.08, { bold: true, color: b.c1 })]);
  } },
  { id: 'poster-launch', name: 'Product launch', group: 'Posters', fits: poster, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#0B0D12', [T(c, 'INTRODUCING', w / 2, h * 0.2, k * 0.045, { color: '#9CA3AF', spacing: 60 }), T(c, 'Something\nnew.', w / 2, h * 0.38, k * 0.16, { font: 'Playfair Display', bold: true, color: '#FFFFFF', lineH: 1.05 }), T(c, b.tagline, w / 2, h * 0.6, k * 0.045, { color: '#D1D5DB' }), T(c, `${b.name}  ·  ${b.website}`, w / 2, h * 0.86, k * 0.035, { color: b.c2, spacing: 10 })]);
    return sd('#0B0D12', [T(c, b.name, w / 2, h / 2, k * 0.08, { bold: true, color: '#FFFFFF' })]);
  } },
  { id: 'poster-quote', name: 'Minimal quote', group: 'Posters', fits: poster, side: (r, c) => {
    const { w, h, b } = c, k = Math.min(w, h);
    if (r === 'main') return sd('#F5F0E6', [T(c, '“Good design is\nas little design\nas possible.”', w / 2, h * 0.44, k * 0.09, { font: 'Cormorant Garamond', italic: true, color: '#1F2937', lineH: 1.3 }), G('Divider', w / 2, h * 0.66, k * 0.3, '#9A8C7A'), T(c, b.name.toUpperCase(), w / 2, h * 0.74, k * 0.035, { color: '#6B6352', spacing: 40 })]);
    return sd('#F5F0E6', []);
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

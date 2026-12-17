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
const card = (p: StudioProduct) => p.style === 'flat' && p.sides.length >= 2 && area(p) <= 30;
const label = (p: StudioProduct) => p.style === 'flat' && p.sides.length === 1;
const wear = (p: StudioProduct) => p.style === 'apparel' || /tote|shirt|hoodie/i.test(p.name);
const pouchP = (p: StudioProduct) => /pouch/i.test(p.id + ' ' + p.name);
const poster = (p: StudioProduct) => p.style === 'flat' && area(p) > 30 && !wear(p) && !pouchP(p);
const boxOrPouch = (p: StudioProduct) => box(p) || pouchP(p);

/* ---------- Premium collection (owner's round 2 designs, Dec 2026): 9 products × 6 styles ---------- */
const SERIF = 'Cormorant Garamond', SANS = 'Montserrat', HEAVY = 'Archivo Black', COND = 'Anton';
const IV = '#F6F0E4', FO = '#1E3A2A', BR = '#B8955A', CH = '#252527', CR = '#EFE6D6', SA = '#E8D2B6', BU = '#5A1220', CL = '#B8744F', TE = '#0D4B5C',
  GA = '#F8F5EE', IN = '#2A2522', GR = '#6B635C', TC = '#AE512E', MI = '#0C1A3A', SI = '#C5CBD6', EM = '#1F4D36', PL = '#4A1530', WI = '#5A1420', CR2 = '#F1E4D0',
  NV = '#0B1F45', CO = '#0A3AA8', OR = '#FF4A12', RD = '#D62828', AM = '#A65F0C';
const two = (s: string) => { const w = s.trim().toUpperCase().split(/\s+/).filter(Boolean); if (w.length < 2) return w.join('') || 'BRAND'; const h = Math.ceil(w.length / 2); return w.slice(0, h).join(' ') + '\n' + w.slice(h).join(' '); };
const up = (s: string) => s.trim().toUpperCase() || 'BRAND';
type TO = Parameters<typeof T>[5];
const BIG = (c: Ctx, x: number, y: number, size: number, color: string, o: TO = {}) => T(c, two(c.b.name), x, y, size, { font: SERIF, color, lineH: 0.9, ...o });
const LINE = (c: Ctx, x: number, y: number, size: number, color: string, o: TO = {}) => T(c, up(c.b.name), x, y, size, { font: SERIF, color, spacing: 4, ...o });
const CAPS = (c: Ctx, text: string, x: number, y: number, size: number, color: string, o: TO = {}) => T(c, text, x, y, size, { font: SANS, color, spacing: 25, ...o });
const SER = (c: Ctx, text: string, x: number, y: number, size: number, color: string, o: TO = {}) => T(c, text, x, y, size, { font: SERIF, color, ...o });
const HR = (x: number, y: number, w: number, t: number, color: string) => R(x, y, w, t, color);
const CIRC = (x: number, y: number, d: number, fill: string): Layer => ({ id: uid(), kind: 'shape', x, y, w: d, h: d, rot: 0, opacity: 1, shape: { shape: 'circle', fill, stroke: fill, strokeW: 0 } });
const ROT = (l: Layer, rot: number): Layer => ({ ...l, rot });
const pick = (c: Ctx) => ({ ...c, k: Math.min(c.w, c.h) });

/** Plain brand band for box side panels, and a calm inside lid. */
const BAND = (c: Ctx, bg: string, ink: string) => sd(bg, [LINE(c, c.w / 2, c.h / 2, Math.min(c.h * 0.22, c.w * 0.07), ink)]);
const INSIDE = (c: Ctx, bg = IV, ink = IN) => sd(bg, [SER(c, 'Thank you', c.w / 2, c.h * 0.45, Math.min(c.h * 0.12, c.w * 0.1), ink, { italic: true }), CAPS(c, up(c.b.name), c.w / 2, c.h * 0.6, Math.min(c.h * 0.03, c.w * 0.025), GR)]);
/** Back of a pouch or poster: brand, product, a short text block and the website. */
const PBACK = (bg: string, ink: string, acc: string) => (c0: Ctx) => {
  const c = pick(c0), { w, h, k } = c;
  return sd(bg, [LINE(c, w / 2, h * 0.12, h * 0.045, ink), HR(w / 2, h * 0.18, w * 0.2, k * 0.005, acc), SER(c, 'Product Name', w / 2, h * 0.24, h * 0.03, ink, { italic: true }),
    T(c, 'About this product\nA short description of the product,\nits origin and what makes it special.\n\nIngredients: …\nNet wt. ____   ·   Best before: ____', w / 2, h * 0.5, h * 0.021, { font: SANS, color: ink, lineH: 1.6 }),
    CAPS(c, c.b.website, w / 2, h * 0.88, h * 0.018, acc, { spacing: 15 })]);
};
/** Back of a business card: brand, website and contacts. */
const CBACK = (bg: string, ink: string, acc: string, font = SERIF) => (c0: Ctx) => {
  const c = pick(c0), { w, h, k } = c;
  return sd(bg, [T(c, up(c.b.name), w / 2, h * 0.4, h * 0.14, { font, color: ink, spacing: font === SERIF ? 4 : 0 }), HR(w / 2, h * 0.53, w * 0.12, k * 0.006, acc),
    T(c, c.b.website, w / 2, h * 0.62, h * 0.05, { font: SANS, color: acc }), T(c, `${c.b.phone}   ·   ${c.b.email}`, w / 2, h * 0.75, h * 0.042, { font: SANS, color: ink, maxW: w * 0.84 })]);
};
/** Back of a thank-you card or hang tag: brand and one line. */
const SBACK = (bg: string, ink: string, sub: 'website' | 'tagline', subInk = ink, font = SERIF) => (c0: Ctx) => {
  const c = pick(c0), { w, h } = c, portrait = h > w;
  return sd(bg, [portrait ? T(c, two(c.b.name), w / 2, h * 0.46, h * 0.09, { font, color: ink, lineH: 0.92 }) : T(c, up(c.b.name), w / 2, h * 0.44, h * 0.09, { font, color: ink, spacing: font === SERIF ? 4 : 0 }),
    T(c, c.b[sub], w / 2, portrait ? h * 0.6 : h * 0.58, portrait ? h * 0.032 : h * 0.045, { font: sub === 'website' && font !== SERIF ? SANS : SERIF, color: subInk })]);
};
const HOLE = (c: Ctx, ring = '#C9C9C9'): Layer[] => { const k = Math.min(c.w, c.h); return [CIRC(c.w / 2, c.h * 0.085, k * 0.13, '#FFFFFF'), G('Fine ring', c.w / 2, c.h * 0.085, k * 0.13, ring)]; };
/** Square label in a portrait/landscape design that needs a wide shape: falls back to a centred stack. */
const STACK = (c0: Ctx, bg: string, ink: string, acc: string, extra: Layer[]) => {
  const c = pick(c0), { w, h, k } = c;
  return sd(bg, [...extra, BIG(c, w / 2, h * 0.44, k * 0.15, ink, { maxW: w * 0.7 }), HR(w / 2, h * 0.64, w * 0.2, k * 0.004, acc), SER(c, 'Product Name', w / 2, h * 0.72, k * 0.05, ink)]);
};

type Main = (c: Ctx & { k: number }) => SideDesign;
const mk = (id: string, name: string, fits: (p: StudioProduct) => boolean, main: Main, back?: (c: Ctx) => SideDesign, band?: [string, string], inside?: [string, string]): Template => ({
  id: 'p-' + id, name, group: 'Premium collection', fits,
  side: (r, c) => r === 'main' ? main(pick(c)) : r === 'inside' ? INSIDE(c, ...(inside ?? [])) : band ? BAND(c, ...band) : back ? back(c) : main(pick(c)),
});
const isPouch = pouchP, isMailer = box, isLabel = label, isWear = wear, isPoster = poster;
const isBiz = (p: StudioProduct) => /business/i.test(p.id), isThanks = (p: StudioProduct) => /thank/i.test(p.id), isTag = (p: StudioProduct) => /hang|swing/i.test(p.id);

/* Portrait editorial styles shared by pouches and posters. */
const pForest: Main = c => { const { w, h, k, b } = c; return sd(IV, [R(w / 2, h * 0.86, w, h * 0.28, FO), BIG(c, w * 0.09, h * 0.37, h * 0.115, FO, { align: 'left', maxW: w * 0.62 }), HR(w * 0.31, h * 0.53, w * 0.44, k * 0.005, BR), G('Arch', w * 0.8, h * 0.24, w * 0.24, BR), SER(c, 'Product Name', w * 0.09, h * 0.82, h * 0.045, '#E9DDC3', { align: 'left' }), CAPS(c, b.website, w * 0.09, h * 0.885, h * 0.017, '#C9BFA8', { align: 'left', spacing: 15 })]); };
const pSpine: Main = c => { const { w, h, k, b } = c; return sd(CH, [HR(w * 0.3, h * 0.5, k * 0.005, h * 0.74, BR), BIG(c, w * 0.38, h * 0.3, h * 0.085, CR, { align: 'left', maxW: w * 0.56 }), SER(c, 'Product Name', w * 0.38, h * 0.42, h * 0.028, BR, { spacing: 12, align: 'left' }), HR(w * 0.42, h * 0.47, w * 0.08, k * 0.004, BR), SER(c, b.tagline, w * 0.9, h * 0.82, h * 0.022, CR, { align: 'right' })]); };
const pSand: Main = c => { const { w, h, k, b } = c; return sd(SA, [G('Arch solid', w * 0.72, h * 0.32, w * 0.36, CL), G('Dome', w * 0.4, h * 0.35, w * 0.6, BU), BIG(c, w / 2, h * 0.7, h * 0.1, BU), HR(w / 2, h * 0.83, w * 0.22, k * 0.005, BU), SER(c, b.tagline, w / 2, h * 0.88, h * 0.03, BU, { spacing: 8 })]); };
const pTeal: Main = c => { const { w, h, k } = c; return sd(TE, [G('Lattice band', w / 2, h * 0.055, w, BR), G('Lattice band', w / 2, h * 0.945, w, BR), BIG(c, w / 2, h * 0.46, h * 0.105, CR), HR(w / 2, h * 0.6, w * 0.24, k * 0.005, BR), SER(c, 'Product Name', w / 2, h * 0.65, h * 0.03, CR, { spacing: 15 })]); };
const pGallery: Main = c => { const { w, h, k, b } = c; return sd(GA, [R(w * 0.2, h * 0.11, w * 0.14, w * 0.14, TC), HR(w * 0.35, h * 0.63, w * 0.5, k * 0.004, GR), BIG(c, w * 0.1, h * 0.75, h * 0.1, IN, { align: 'left', maxW: w * 0.8 }), CAPS(c, b.website, w * 0.1, h * 0.9, h * 0.018, GR, { align: 'left', spacing: 15 })]); };
const pMidnight: Main = c => { const { w, h, k, b } = c; return sd(MI, [G('Crescent moon', w * 0.48, h * 0.13, w * 0.13, SI), G('Sparkle', w * 0.6, h * 0.11, w * 0.04, SI), BIG(c, w / 2, h * 0.35, h * 0.105, CR), HR(w * 0.2, h * 0.48, w * 0.14, k * 0.003, SI), HR(w * 0.8, h * 0.48, w * 0.14, k * 0.003, SI), SER(c, 'Product Name', w / 2, h * 0.48, h * 0.026, SI, { spacing: 15 }), ROT(G('Botanical sprig', w * 0.16, h * 0.84, w * 0.28, SI), -25), ROT(G('Botanical sprig', w * 0.85, h * 0.82, w * 0.28, SI), 25), SER(c, b.tagline, w / 2, h * 0.8, h * 0.024, CR, { italic: true })]); };

export const PREMIUM: Template[] = [
  /* Stand-up pouch: premium tea */
  mk('pouch-forest', 'Forest band editorial', isPouch, pForest, PBACK(IV, FO, BR)),
  mk('pouch-spine', 'Charcoal brass spine', isPouch, pSpine, PBACK(CH, CR, BR)),
  mk('pouch-sand', 'Sand burgundy composition', isPouch, pSand, PBACK(SA, BU, CL)),
  mk('pouch-teal', 'Teal lattice border', isPouch, pTeal, PBACK(TE, CR, BR)),
  mk('pouch-gallery', 'Gallery minimal', isPouch, pGallery, PBACK(GA, IN, TC)),
  mk('pouch-midnight', 'Midnight fine line', isPouch, pMidnight, PBACK(MI, CR, SI)),

  /* Mailer and other boxes: Eid, wedding, gifting */
  mk('box-arch', 'Ivory emerald arch', isMailer, c => { const { w, h, k, b } = c; return sd(IV, [G('Arch', w / 2, h * 0.45, w * 0.36, EM), G('Crescent moon', w * 0.505, h * 0.22, w * 0.05, BR), BIG(c, w / 2, h * 0.5, h * 0.14, EM, { maxW: w * 0.31 }), HR(w * 0.33, h * 0.86, w * 0.1, k * 0.003, BR), HR(w * 0.67, h * 0.86, w * 0.1, k * 0.003, BR), SER(c, b.tagline, w / 2, h * 0.86, h * 0.028, EM)]); }, undefined, [IV, EM]),
  mk('box-frame', 'Burgundy brass frame', isMailer, c => { const { w, h, k } = c; return sd(WI, [FRAME(c, 'Fine frame', BR, undefined, 0.95), FRAME(c, 'Fine frame', BR, undefined, 0.92), ROT(G('Corner ornament', w * 0.09, h * 0.11, k * 0.12, BR), 0), ROT(G('Corner ornament', w * 0.91, h * 0.11, k * 0.12, BR), 90), ROT(G('Corner ornament', w * 0.91, h * 0.89, k * 0.12, BR), 180), ROT(G('Corner ornament', w * 0.09, h * 0.89, k * 0.12, BR), 270), G('Fine divider', w / 2, h * 0.3, w * 0.22, BR), G('Sparkle', w / 2, h * 0.3, k * 0.05, BR), BIG(c, w / 2, h * 0.51, h * 0.15, CR2), G('Fine divider', w / 2, h * 0.68, w * 0.3, BR), SER(c, 'Product Name', w / 2, h * 0.75, h * 0.03, CR2, { spacing: 15 })]); }, undefined, [WI, CR2]),
  mk('box-plum', 'Sand plum arches', isMailer, c => { const { w, h, k, b } = c; return sd('#E6CFB3', [G('Arch solid', w * 0.88, h * 0.62, w * 0.4, PL), G('Arch solid', w * 0.92, h * 0.76, w * 0.24, CL), ROT(G('Botanical sprig', w * 0.7, h * 0.62, w * 0.12, BR), -15), G('Crescent moon', w * 0.82, h * 0.33, w * 0.05, BR), G('Sparkle', w * 0.9, h * 0.3, w * 0.022, BR), HR(w * 0.15, h * 0.24, w * 0.14, k * 0.004, PL), BIG(c, w * 0.08, h * 0.43, h * 0.17, PL, { align: 'left', maxW: w * 0.55 }), SER(c, b.tagline, w * 0.08, h * 0.66, h * 0.045, PL, { align: 'left' }), G('Sparkle', w * 0.2, h * 0.72, w * 0.015, BR)]); }, undefined, [PL, '#E6CFB3']),
  mk('box-lattice', 'Charcoal lattice spine', isMailer, c => { const { w, h, k, b } = c; return sd('#222224', [G('Lattice column', w * 0.045, h / 2, h * 0.1, BR), G('Pointed arch', w * 0.77, h * 0.6, w * 0.3, BR), G('Sparkle', w * 0.84, h * 0.4, w * 0.03, BR), G('Sparkle', w * 0.72, h * 0.78, w * 0.012, BR), BIG(c, w * 0.17, h * 0.42, h * 0.15, CR, { align: 'left', maxW: w * 0.5 }), HR(w * 0.21, h * 0.6, w * 0.08, k * 0.004, BR), CAPS(c, b.website, w * 0.17, h * 0.68, h * 0.025, BR, { align: 'left', spacing: 20 })]); }, undefined, ['#222224', BR]),
  mk('box-gallery', 'Gallery minimal gift', isMailer, c => { const { w, h, k } = c; return sd(GA, [R(w * 0.9, h * 0.13, w * 0.08, w * 0.08, TC), HR(w * 0.15, h * 0.5, w * 0.14, k * 0.004, BR), BIG(c, w * 0.08, h * 0.7, h * 0.16, IN, { align: 'left', maxW: w * 0.65 }), SER(c, 'Product Name', w * 0.08, h * 0.9, h * 0.032, GR, { align: 'left' })]); }, undefined, [GA, IN]),
  mk('box-midnight', 'Midnight silver arches', isMailer, c => { const { w, h, b } = c; return sd(MI, [G('Triple arches', w * 0.82, h * 0.7, w * 0.3, SI), G('Sparkle', w * 0.62, h * 0.15, w * 0.015, SI), G('Sparkle', w * 0.95, h * 0.12, w * 0.012, SI), G('Sparkle', w * 0.08, h * 0.22, w * 0.012, SI), ROT(G('Botanical sprig', w * 0.08, h * 0.86, w * 0.1, SI), 35), BIG(c, w * 0.08, h * 0.4, h * 0.17, CR, { align: 'left', maxW: w * 0.55 }), G('Fine divider', w * 0.26, h * 0.62, w * 0.36, SI), CAPS(c, b.tagline, w * 0.08, h * 0.69, h * 0.025, SI, { align: 'left', spacing: 20 })]); }, undefined, [MI, CR]),

  /* Round stickers: cosmetics seals */
  mk('seal-ivory', 'Ivory double ring', isLabel, c => { const { w, h, k } = c, x = w / 2, y = h / 2, d = k * 0.96; return sd('#FFFFFF', [CIRC(x, y, d, '#F4EDE1'), G('Fine ring', x, y, d * 0.92, BR), G('Fine ring', x, y, d * 0.89, BR), R(x, y - k * 0.24, k * 0.09, k * 0.09, '#B7704F'), BIG(c, x, y, k * 0.13, IN, { maxW: k * 0.6 }), HR(x, y + k * 0.17, k * 0.12, k * 0.003, BR), CAPS(c, 'Product Name', x, y + k * 0.23, k * 0.035, '#4A4440', { spacing: 20 })]); }),
  mk('seal-forest', 'Forest typography', isLabel, c => { const { w, h, k } = c, x = w / 2, y = h / 2; return sd('#FFFFFF', [CIRC(x, y, k * 0.96, '#0D4F40'), BIG(c, x, y - k * 0.04, k * 0.15, CR, { maxW: k * 0.66 }), HR(x, y + k * 0.13, k * 0.24, k * 0.003, BR), CAPS(c, 'Product Name', x, y + k * 0.2, k * 0.04, CR, { spacing: 20 })]); }),
  mk('seal-burgundy', 'Burgundy brass ring', isLabel, c => { const { w, h, k, b } = c, x = w / 2, y = h / 2, d = k * 0.96; return sd('#FFFFFF', [CIRC(x, y, d, WI), G('Fine ring', x, y, d * 0.82, BR), G('Fine ring', x, y, d * 0.815, BR), BIG(c, x, y - k * 0.04, k * 0.14, CR, { maxW: k * 0.6 }), HR(x, y + k * 0.13, k * 0.36, k * 0.002, BR), SER(c, b.tagline, x, y + k * 0.2, k * 0.045, CR, { maxW: k * 0.56 })]); }),
  mk('seal-clinical', 'Clinical white', isLabel, c => { const { w, h, k, b } = c, x = w / 2, y = h / 2, d = k * 0.96; return sd('#FFFFFF', [CIRC(x, y, d, '#FFFFFF'), G('Fine ring', x, y, d * 0.86, '#C9C9D1'), G('Fine ring', x, y, d * 0.855, '#C9C9D1'), CIRC(x, y - k * 0.18, k * 0.05, '#A88E55'), BIG(c, x, y + k * 0.02, k * 0.12, IN, { font: SANS, maxW: k * 0.56 }), T(c, b.website, x, y + k * 0.17, k * 0.035, { font: SANS, color: IN })]); }),
  mk('seal-arch', 'Sand plum arch', isLabel, c => { const { w, h, k } = c, x = w / 2, y = h / 2; return sd('#FFFFFF', [CIRC(x, y, k * 0.96, '#E8D5BA'), G('Arch', x, y - k * 0.04, k * 0.42, PL), BIG(c, x, y - k * 0.02, k * 0.12, PL, { maxW: k * 0.36 }), SER(c, 'Product Name', x, y + k * 0.36, k * 0.045, PL, { italic: true })]); }),
  mk('seal-charcoal', 'Charcoal silver ring', isLabel, c => { const { w, h, k, b } = c, x = w / 2, y = h / 2, d = k * 0.96; return sd('#FFFFFF', [CIRC(x, y, d, '#28282A'), G('Fine ring', x, y, d * 0.88, SI), G('Fine ring', x, y, d * 0.875, SI), BIG(c, x, y - k * 0.04, k * 0.14, CR, { maxW: k * 0.6 }), HR(x, y + k * 0.12, k * 0.14, k * 0.003, SI), SER(c, b.tagline, x, y + k * 0.18, k * 0.032, SI, { spacing: 20, maxW: k * 0.5 })]); }),

  /* Jar and bottle labels: honey and preserves (wide labels; square labels get a centred version) */
  mk('jar-amber', 'Ivory amber stripe', isLabel, c => { const { w, h, k } = c; if (w / h < 1.8) return STACK(c, '#FAF4E4', IN, AM, [R(w / 2, h * 0.92, w, h * 0.16, AM)]); return sd('#FAF4E4', [R(w * 0.92, h / 2, w * 0.16, h, AM), G('Botanical sprig', w * 0.92, h / 2, h * 0.42, '#E9C98F'), LINE(c, w * 0.07, h * 0.42, h * 0.16, IN, { align: 'left', maxW: w * 0.7 }), HR(w * 0.19, h * 0.58, w * 0.24, k * 0.004, '#B9A98A'), SER(c, 'Product Name', w * 0.07, h * 0.68, h * 0.07, GR, { align: 'left' })]); }),
  mk('jar-forest', 'Forest lattice base', isLabel, c => { const { w, h, b } = c; if (w / h < 1.8) return STACK(c, FO, CR, BR, [G('Lattice band', w / 2, h * 0.94, w, BR)]); return sd(FO, [G('Lattice strip', w / 2, h * 0.95, w, BR), ROT(G('Botanical sprig', w * 0.08, h * 0.38, h * 0.5, '#D8C9A3'), -40), ROT(G('Botanical sprig', w * 0.92, h * 0.38, h * 0.5, '#D8C9A3'), 40), LINE(c, w / 2, h * 0.4, h * 0.17, CR, { maxW: w * 0.6 }), CAPS(c, b.tagline, w / 2, h * 0.58, h * 0.065, BR, { spacing: 15 }), G('Fine divider', w / 2, h * 0.7, w * 0.3, BR)]); }),
  mk('jar-sand', 'Sand clay semicircle', isLabel, c => { const { w, h, k } = c; if (w / h < 1.8) return STACK(c, SA, PL, CL, [CIRC(w * 0.82, h * 0.18, k * 0.2, CL)]); return sd(SA, [G('Dome', w * 0.85, h * 0.62, w * 0.34, CL), ROT(G('Botanical sprig', w * 0.82, h * 0.55, h * 0.55, PL), 20), LINE(c, w * 0.08, h * 0.4, h * 0.16, PL, { align: 'left', maxW: w * 0.55 }), HR(w * 0.14, h * 0.56, w * 0.12, k * 0.004, PL), SER(c, 'Product Name', w * 0.08, h * 0.66, h * 0.07, PL, { align: 'left' })]); }),
  mk('jar-spine', 'Charcoal brass spine', isLabel, c => { const { w, h, k, b } = c; if (w / h < 1.8) return STACK(c, '#1C1C1E', CR, BR, [HR(w * 0.12, h / 2, k * 0.006, h * 0.8, BR)]); return sd('#1C1C1E', [HR(w * 0.34, h / 2, k * 0.006, h * 0.8, BR), LINE(c, w * 0.4, h * 0.42, h * 0.14, CR, { align: 'left', maxW: w * 0.4 }), SER(c, 'Product Name', w * 0.4, h * 0.58, h * 0.06, BR, { spacing: 12, align: 'left' }), HR(w * 0.42, h * 0.68, w * 0.04, k * 0.004, BR), SER(c, b.website, w * 0.93, h / 2, h * 0.045, CR, { align: 'right' })]); }),
  mk('jar-gallery', 'Gallery minimal amber', isLabel, c => { const { w, h, k, b } = c; if (w / h < 1.8) return STACK(c, '#FAF6EA', IN, AM, [R(w * 0.18, h * 0.16, k * 0.1, k * 0.1, AM)]); return sd('#FAF6EA', [R(w * 0.08, h * 0.22, h * 0.16, h * 0.16, AM), LINE(c, w * 0.07, h * 0.55, h * 0.17, IN, { align: 'left', maxW: w * 0.7 }), HR(w / 2, h * 0.77, w * 0.86, k * 0.003, '#CFC6B6'), SER(c, b.website, w * 0.93, h * 0.86, h * 0.045, GR, { align: 'right' })]); }),
  mk('jar-frame', 'Burgundy brass frame', isLabel, c => { const { w, h, b } = c; if (w / h < 1.8) return STACK(c, WI, CR2, BR, [FRAME(c, 'Fine frame', BR, undefined, 0.95)]); return sd(WI, [FRAME(c, 'Fine frame', BR, undefined, 0.95), ROT(G('Botanical sprig', w * 0.15, h * 0.5, h * 0.55, BR), -60), ROT(G('Botanical sprig', w * 0.85, h * 0.5, h * 0.55, BR), 60), LINE(c, w / 2, h * 0.42, h * 0.15, CR2, { maxW: w * 0.5 }), G('Fine divider', w / 2, h * 0.58, w * 0.3, BR), SER(c, b.tagline, w / 2, h * 0.7, h * 0.06, CR2)]); }),

  /* Business cards: finance and real estate */
  mk('card-navy', 'Navy ivory serif', isBiz, c => { const { w, h, k, b } = c; return sd(NV, [LINE(c, w * 0.1, h * 0.45, h * 0.16, CR, { align: 'left', maxW: w * 0.8 }), HR(w * 0.25, h * 0.58, w * 0.3, k * 0.004, '#8C96AE'), SER(c, b.tagline, w * 0.1, h * 0.68, h * 0.055, CR, { align: 'left' })]); }, c => { const s = CBACK('#F4EEE3', NV, NV)(c); return { ...s, layers: [R(c.w / 2, c.h * 0.22, c.h * 0.08, c.h * 0.08, BR), ...s.layers] }; }),
  mk('card-gallery', 'Gallery white charcoal', isBiz, c => { const { w, h, k } = c; return sd('#F6F2E8', [R(w * 0.8, h * 0.25, h * 0.18, h * 0.18, TC), HR(w * 0.18, h * 0.6, w * 0.16, k * 0.004, GR), LINE(c, w * 0.1, h * 0.75, h * 0.16, IN, { align: 'left', maxW: w * 0.8 })]); }, CBACK(CH, CR, '#A39C92')),
  mk('card-forest', 'Forest lattice sand', isBiz, c => { const { w, h, b } = c; return sd(FO, [G('Lattice strip', w / 2, h * 0.94, w, BR), LINE(c, w * 0.1, h * 0.4, h * 0.15, CR, { align: 'left', maxW: w * 0.8 }), SER(c, b.tagline, w * 0.1, h * 0.55, h * 0.05, BR, { align: 'left' })]); }, CBACK('#DCCBB0', FO, FO)),
  mk('card-burgundy', 'Burgundy brass frame', isBiz, c => { const { w, h, b } = c; return sd(WI, [FRAME(c, 'Fine frame', BR, undefined, 0.86), LINE(c, w / 2, h * 0.45, h * 0.15, CR2, { maxW: w * 0.7 }), SER(c, b.tagline, w / 2, h * 0.6, h * 0.05, CR2)]); }, CBACK('#F4EADF', WI, WI)),
  mk('card-swiss', 'Swiss navy grid', isBiz, c => { const { w, h, k, b } = c; return sd('#FFFFFF', [HR(w * 0.35, h / 2, k * 0.005, h, '#E5E7EB'), HR(w * 0.7, h / 2, k * 0.005, h, '#E5E7EB'), G('Frame', w * 0.13, h * 0.2, h * 0.12, BR), T(c, up(b.name), w * 0.1, h * 0.52, h * 0.13, { font: HEAVY, color: NV, align: 'left', maxW: w * 0.8 }), T(c, b.tagline, w * 0.1, h * 0.65, h * 0.05, { font: SANS, color: NV, align: 'left', spacing: 10 })]); }, CBACK(NV, '#FFFFFF', BR, HEAVY)),
  mk('card-slate', 'Slate silver arches', isBiz, c => { const { w, h, b } = c; return sd('#3E4F66', [G('Triple arches', w * 0.8, h * 0.85, w * 0.3, '#C9D0DA'), LINE(c, w * 0.1, h * 0.45, h * 0.14, '#E8EBF0', { align: 'left', maxW: w * 0.6 }), SER(c, b.tagline, w * 0.1, h * 0.58, h * 0.045, '#C9D0DA', { align: 'left' })]); }, CBACK('#D9DCE2', '#3E4F66', '#3E4F66')),

  /* Thank-you cards: e-commerce orders */
  mk('thanks-forest', 'Ivory forest', isThanks, c => { const { w, h, k, b } = c; return sd(IV, [SER(c, 'Thank you', w / 2, h * 0.43, h * 0.2, FO), HR(w / 2, h * 0.58, w * 0.12, k * 0.004, BR), CAPS(c, up(b.name), w / 2, h * 0.66, h * 0.04, FO)]); }, SBACK('#14352A', CR, 'website', BR)),
  mk('thanks-spine', 'Charcoal brass spine', isThanks, c => { const { w, h, k, b } = c; return sd(CH, [HR(w * 0.16, h * 0.48, k * 0.005, h * 0.4, BR), SER(c, 'Thank you', w * 0.22, h * 0.43, h * 0.17, CR, { align: 'left', maxW: w * 0.7 }), CAPS(c, up(b.name), w * 0.22, h * 0.6, h * 0.035, BR, { align: 'left' })]); }, SBACK('#F5F0E4', IN, 'tagline')),
  mk('thanks-plum', 'Sand plum arches', isThanks, c => { const { w, h, k, b } = c; return sd('#E6CFB3', [G('Arch solid', w * 0.66, h * 0.64, w * 0.3, PL), G('Arch solid', w * 0.82, h * 0.75, w * 0.22, CL), SER(c, 'Thank\nyou', w * 0.08, h * 0.33, h * 0.17, PL, { italic: true, align: 'left', lineH: 0.85 }), HR(w * 0.12, h * 0.6, w * 0.08, k * 0.004, PL), CAPS(c, up(b.name), w * 0.08, h * 0.68, h * 0.035, PL, { align: 'left' })]); }, SBACK(PL, '#EBD7C0', 'website', '#C9A98F')),
  mk('thanks-gallery', 'Gallery minimal clay', isThanks, c => { const { w, h, k, b } = c; return sd(GA, [R(w * 0.86, h * 0.2, w * 0.12, w * 0.12, TC), HR(w * 0.13, h * 0.52, w * 0.1, k * 0.004, '#9A918A'), SER(c, 'Thank you', w * 0.08, h * 0.66, h * 0.17, IN, { align: 'left' }), CAPS(c, up(b.name), w * 0.08, h * 0.84, h * 0.035, GR, { align: 'left' })]); }, SBACK(CH, CR, 'website', '#A39C92')),
  mk('thanks-frame', 'Burgundy brass frame', isThanks, c => { const { w, h, b } = c; return sd(WI, [FRAME(c, 'Fine frame', BR, undefined, 0.9), SER(c, 'Thank you', w / 2, h * 0.45, h * 0.19, CR2), CAPS(c, up(b.name), w / 2, h * 0.62, h * 0.035, CR2)]); }, SBACK('#F4EADF', WI, 'tagline')),
  mk('thanks-midnight', 'Midnight silver arches', isThanks, c => { const { w, h, b } = c; return sd(MI, [G('Triple arches', w * 0.75, h * 0.62, w * 0.3, SI), SER(c, 'Thank\nyou', w * 0.1, h * 0.45, h * 0.19, CR, { italic: true, align: 'left', lineH: 0.85 }), CAPS(c, up(b.name), w * 0.1, h * 0.75, h * 0.035, SI, { align: 'left' })]); }, SBACK('#D9DCE2', NV, 'website', NV, SANS)),

  /* Hang tags: sportswear */
  mk('tag-signal', 'Black signal orange', isTag, c => { const { w, h } = c; return sd('#141414', [ROT(R(w / 2, h * 0.66, w * 1.6, h * 0.09, OR), -20), ...HOLE(c, '#3A3A3A'), T(c, two(c.b.name), w * 0.12, h * 0.4, h * 0.11, { font: COND, color: '#FFFFFF', align: 'left', lineH: 0.95, maxW: w * 0.8 }), T(c, 'Product Name', w * 0.12, h * 0.9, h * 0.035, { font: SANS, color: '#FFFFFF', align: 'left' })]); },
    c => { const { w, h } = c; return sd('#FFFFFF', [...HOLE(c), T(c, two(c.b.name), w / 2, h * 0.48, h * 0.1, { font: COND, color: '#141414', lineH: 0.95 }), HR(w / 2, h * 0.65, w * 0.25, h * 0.012, OR), T(c, c.b.website, w / 2, h * 0.72, h * 0.035, { font: SANS, color: '#141414' })]); }),
  mk('tag-cobalt', 'White cobalt stripe', isTag, c => { const { w, h, b } = c; return sd('#FFFFFF', [R(w * 0.1, h / 2, w * 0.2, h, CO), ...HOLE(c), T(c, two(b.name), w * 0.3, h * 0.45, h * 0.085, { font: HEAVY, color: NV, align: 'left', lineH: 0.95, maxW: w * 0.64 }), T(c, b.tagline, w * 0.3, h * 0.57, h * 0.032, { font: SANS, color: NV, align: 'left', maxW: w * 0.64 })]); }, SBACK(NV, '#FFFFFF', 'website', '#3D6BE0', HEAVY)),
  mk('tag-slate', 'Slate silver diagonal', isTag, c => { const { w, h } = c; return sd('#4A5563', [...HOLE(c, '#6B7280'), G('Slash lines', w * 0.55, h * 0.27, w * 0.7, '#C9CED6'), T(c, two(c.b.name), w * 0.1, h * 0.55, h * 0.1, { font: HEAVY, color: '#F1F2F4', align: 'left', lineH: 0.95, maxW: w * 0.82 }), CAPS(c, 'Product Name', w * 0.1, h * 0.75, h * 0.032, '#C9CED6', { align: 'left', spacing: 15 })]); }, SBACK('#E5E7EA', '#4A5563', 'website', '#6B7280', HEAVY)),
  mk('tag-forest', 'Forest athleisure', isTag, c => { const { w, h, k } = c; return sd('#24402D', [...HOLE(c, '#4C6655'), BIG(c, w / 2, h * 0.5, h * 0.1, '#E6D7B5'), HR(w / 2, h * 0.63, w * 0.22, k * 0.006, BR), CAPS(c, 'Product Name', w / 2, h * 0.68, h * 0.03, '#D8CCB0', { spacing: 15 })]); }, SBACK('#F4EDE1', '#24402D', 'website')),
  mk('tag-sand', 'Sand burgundy athleisure', isTag, c => { const { w, h, b } = c; return sd('#E8D2B6', [...HOLE(c), R(w * 0.25, h * 0.3, w * 0.24, w * 0.24, '#AE6446'), BIG(c, w * 0.1, h * 0.75, h * 0.1, '#6B0F1A', { align: 'left', maxW: w * 0.85 }), SER(c, b.tagline, w * 0.1, h * 0.9, h * 0.035, '#6B0F1A', { align: 'left' })]); }, SBACK('#650F1C', '#EBD3BC', 'website')),
  mk('tag-swiss', 'Swiss red square', isTag, c => { const { w, h, k } = c; return sd('#FFFFFF', [HR(w * 0.32, h / 2, k * 0.006, h, '#E5E7EB'), HR(w * 0.68, h / 2, k * 0.006, h, '#E5E7EB'), ...HOLE(c), R(w * 0.19, h * 0.33, w * 0.18, w * 0.18, RD), T(c, two(c.b.name), w * 0.1, h * 0.5, h * 0.085, { font: HEAVY, color: '#141414', align: 'left', lineH: 0.95, maxW: w * 0.82 }), T(c, 'Product Name', w * 0.1, h * 0.63, h * 0.032, { font: SANS, color: '#141414', align: 'left' })]); },
    c => { const { w, h } = c; return sd('#1A1A1A', [...HOLE(c, '#3A3A3A'), T(c, two(c.b.name), w / 2, h * 0.46, h * 0.085, { font: HEAVY, color: '#FFFFFF', lineH: 0.95 }), HR(w / 2, h * 0.58, w * 0.24, h * 0.01, RD), T(c, c.b.website, w / 2, h * 0.63, h * 0.032, { font: SANS, color: '#FFFFFF' })]); }),

  /* T-shirts and other apparel: streetwear typography (back = small website under the collar) */
  ...([
    ['tee-orange', 'Black orange rule', (c: Ctx & { k: number }) => { const { w, h, b } = c; return sd('', [T(c, two(b.name), w / 2, h * 0.36, h * 0.2, { font: COND, color: '#151515', lineH: 0.95, maxW: w * 0.8 }), R(w / 2, h * 0.6, w * 0.8, h * 0.02, OR), T(c, b.tagline, w / 2, h * 0.67, h * 0.04, { font: SANS, bold: true, color: '#151515', spacing: 30, maxW: w * 0.8 })]); }, '#151515'],
    ['tee-arch', 'Navy arch editorial', (c: Ctx & { k: number }) => { const { w, h, b } = c; return sd('', [G('Arch frame', w / 2, h * 0.42, w * 0.62, NV), BIG(c, w / 2, h * 0.43, h * 0.13, NV, { maxW: w * 0.52 }), HR(w / 2, h * 0.6, w * 0.14, h * 0.003, BR), CAPS(c, b.website, w / 2, h * 0.86, h * 0.025, NV, { spacing: 30 })]); }, NV],
    ['tee-slate', 'Slate diagonal technical', (c: Ctx & { k: number }) => { const { w, h, b } = c; return sd('', [G('Slash lines', w * 0.55, h * 0.15, w * 0.6, '#3D4450'), T(c, two(b.name), w / 2, h * 0.45, h * 0.17, { font: COND, italic: true, color: '#1E1E22', lineH: 0.95, maxW: w * 0.85 }), T(c, 'Product Name', w / 2, h * 0.72, h * 0.045, { font: SANS, color: '#3D4450', spacing: 20 })]); }, '#1E1E22'],
    ['tee-burgundy', 'Burgundy gallery', (c: Ctx & { k: number }) => { const { w, h, b } = c; return sd('', [R(w * 0.14, h * 0.1, w * 0.1, w * 0.1, '#B86A4F'), BIG(c, w * 0.08, h * 0.66, h * 0.16, '#5A0F1E', { align: 'left', maxW: w * 0.8 }), SER(c, b.tagline, w * 0.08, h * 0.88, h * 0.045, '#5A0F1E', { align: 'left' })]); }, '#5A0F1E'],
    ['tee-cobalt', 'Cobalt offset Swiss', (c: Ctx & { k: number }) => { const { w, h, b } = c, [a, z] = two(b.name).split('\n'); return sd('', [T(c, a, w * 0.44, h * 0.38, h * 0.17, { font: COND, color: CO, maxW: w * 0.6 }), ...(z ? [T(c, z, w * 0.56, h * 0.55, h * 0.17, { font: COND, color: '#111111', maxW: w * 0.7 })] : []), R(w * 0.56, h * 0.67, w * 0.52, h * 0.008, '#111111'), T(c, b.website, w * 0.82, h * 0.71, h * 0.035, { font: SANS, bold: true, color: '#111111', align: 'right' })]); }, '#111111'],
    ['tee-forest', 'Forest block', (c: Ctx & { k: number }) => { const { w, h } = c; return sd('', [R(w / 2, h * 0.4, w * 0.8, w * 0.62, FO), BIG(c, w / 2, h * 0.38, h * 0.13, '#EDE3CF', { maxW: w * 0.68 }), HR(w / 2, h * 0.56, w * 0.16, h * 0.004, BR), SER(c, 'Product Name', w / 2, h * 0.75, h * 0.06, FO)]); }, FO],
  ] as [string, string, Main, string][]).map(([id, name, main, ink]): Template => ({
    id: 'p-' + id, name, group: 'Premium collection', fits: isWear,
    side: (r, c) => r === 'main' ? main(pick(c)) : r === 'back' ? sd('', [CAPS(c, c.b.website, c.w / 2, c.h * 0.1, Math.min(c.w, c.h) * 0.035, ink, { spacing: 20 })]) : sd('', []),
  })),

  /* Posters and flyers: coffee shop */
  mk('poster-clay', 'Ivory clay arch', isPoster, c => { const { w, h, k, b } = c; return sd(IV, [G('Tall arch solid', w * 0.82, h * 0.6, w * 0.4, CL), ROT(G('Botanical sprig', w * 0.8, h * 0.64, w * 0.36, FO), 15), BIG(c, w * 0.09, h * 0.36, h * 0.09, FO, { align: 'left', maxW: w * 0.55 }), HR(w * 0.24, h * 0.52, w * 0.3, k * 0.004, BR), SER(c, 'Product Name', w * 0.09, h * 0.57, h * 0.025, FO, { spacing: 12, align: 'left' }), SER(c, b.website, w * 0.09, h * 0.91, h * 0.02, FO, { align: 'left' })]); }, PBACK(IV, FO, BR)),
  mk('poster-spine', 'Charcoal brass spine', isPoster, pSpine, PBACK(CH, CR, BR)),
  mk('poster-sand', 'Sand burgundy arches', isPoster, c => { const s = pSand(c), { w, h, k } = c; return { ...s, layers: [...s.layers, ROT(G('Botanical sprig', w * 0.2, h * 0.33, w * 0.16, '#E3C3A0'), 30), CIRC(w * 0.9, h * 0.15, k * 0.035, BU), CIRC(w * 0.92, h * 0.19, k * 0.022, CL), CIRC(w * 0.94, h * 0.23, k * 0.015, BU)] }; }, PBACK(SA, BU, CL)),
  mk('poster-teal', 'Teal lattice border', isPoster, pTeal, PBACK(TE, CR, BR)),
  mk('poster-gallery', 'Gallery minimal', isPoster, pGallery, PBACK(GA, IN, TC)),
  mk('poster-midnight', 'Midnight silver arches', isPoster, c => { const { w, h, b } = c; return sd(MI, [G('Triple arches', w * 0.85, h * 0.62, w * 0.5, SI), BIG(c, w * 0.08, h * 0.45, h * 0.095, CR, { align: 'left', maxW: w * 0.55 }), T(c, b.tagline, w * 0.08, h * 0.6, h * 0.026, { font: SANS, color: SI, spacing: 15, align: 'left' }), G('Fine divider', w * 0.28, h * 0.66, w * 0.4, SI), SER(c, b.website, w * 0.08, h * 0.9, h * 0.02, CR, { align: 'left' })]); }, PBACK(MI, CR, SI)),
];

export const TEMPLATES: Template[] = [
  ...PREMIUM,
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

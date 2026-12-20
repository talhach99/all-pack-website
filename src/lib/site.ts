import { cache } from 'react';
import { COMPANY, CLIENTS, RETIRED_CLIENTS, colourLogo, makeLinks, formatPhonePK, type Client, type Company } from './company';
import { kvGet } from './db';
import { articles as defArticles, type Article } from '@/data/articles';
import { PAGE_SEO, ARTICLE_SEO, type Seo } from '@/data/seo';
import { COPY_DEFAULTS } from '@/data/copy';
import { STUDIO_PRODUCTS, fixStudioProducts, type StudioProduct } from '@/data/studio';
import { BOT_FACTS, type BotFact } from '@/data/chatbot';
import { PRODUCT_TILES, type ProductTile, HERO_SLIDES, CATALOG, NEW_ARRIVALS, INDUSTRIES, STEPS, HOME_FAQ, HOW_FAQ, PRINT_ROWS, BENEFITS, MATERIALS, type HeroSlide, type CatalogSection, type CatalogItem, type Industry, type OrderStep, type PrintRow, type Benefit, type Material } from '@/data/home';
import { rs } from './img';

export type Faq = { q: string; a: string };

export const COMPANY_KEYS = ['name', 'tagline', 'email', 'phone', 'whatsapp', 'usPhone', 'usWhatsapp', 'usAddress', 'address', 'street', 'city', 'instagram', 'facebook', 'linkedin'] as const;
export type CompanyKey = (typeof COMPANY_KEYS)[number];

/** Lists the owner edits in the admin panel (one tab each). Defaults come from src/data/home.ts and friends. */
export type Collections = {
  heroSlides: HeroSlide[]; printRows: PrintRow[]; benefits: Benefit[];
  catalog: CatalogSection[]; newArrivals: CatalogItem[]; industries: Industry[]; materials: Material[]; steps: OrderStep[];
  homeFaqs: Faq[]; howFaqs: Faq[]; clients: Client[]; articles: Article[]; studioProducts: StudioProduct[]; botFacts: BotFact[]; productTiles: ProductTile[];
};
/** Client strip (owner, Dec 2026): drop retired clients, use the colour logo files, keep the owner's order for known names. */
function fixClients(list: Client[]): Client[] {
  const order = CLIENTS.map(c => c.name.toLowerCase());
  const rank = (c: Client) => { const i = order.indexOf(c.name.toLowerCase()); return i < 0 ? order.length : i; };
  return list.filter(c => !RETIRED_CLIENTS.includes(c.name.trim().toLowerCase()))
    .map(c => ({ ...c, logo: colourLogo(c.logo) }))
    .map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(x => x.c);
}

/** Product grid photos replaced by the owner (Dec 2026); saved admin tiles still on the old files get the new ones. */
/** Dec 2026 (owner): the white-background mailer and takeaway photos were replaced by cream-background copies so every category tile matches. */
const CREAM_SWAP: Record<string, string> = { '/photos/prod-kraft-mailer.webp': '/photos/prod-kraft-mailer-cream-v1.webp', '/photos/off-food.webp': '/photos/off-food-cream-v1.webp' };
const fixCatalogItem = (i: CatalogItem): CatalogItem => (i.src && CREAM_SWAP[i.src] ? { ...i, src: CREAM_SWAP[i.src], fit: 'cover' } : i);
const TILE_SWAP: Record<string, string> = { '/photos/prod-pharma-vitamin-c-v2.webp': '/photos/prod-pharma-carton-red-v1.webp', '/photos/prod-food-box.webp': '/photos/prod-food-pizza-box-v1.webp' };

/** Low-resolution homepage card photos replaced by the owner's originals (13 Dec 2026); saved admin rows still pointing at them get the new defaults. */
const OLD_COVERS = /^\/photos\/hero-(packaging-studio|offset-marble|dtf-rack)-v1-md\.webp$/;

export const COLLECTION_KEYS: (keyof Collections)[] = ['heroSlides', 'printRows', 'benefits', 'catalog', 'newArrivals', 'industries', 'materials', 'steps', 'homeFaqs', 'howFaqs', 'clients', 'articles', 'studioProducts', 'botFacts', 'productTiles'];
export type SeoMap = Record<string, { title: string; description: string }>;

/** What the owner has changed in the admin panel. Anything missing falls back to the built-in default. */
export type Overrides = { company?: Partial<Record<CompanyKey, string>>; copy?: Record<string, string>; collections?: Partial<Collections>; seo?: SeoMap };

export const defaultCollections = (): Collections => ({
  heroSlides: HERO_SLIDES, printRows: PRINT_ROWS, benefits: BENEFITS, materials: MATERIALS, catalog: CATALOG, newArrivals: NEW_ARRIVALS, industries: INDUSTRIES, steps: STEPS,
  homeFaqs: HOME_FAQ, howFaqs: HOW_FAQ, clients: CLIENTS, articles: defArticles, studioProducts: STUDIO_PRODUCTS, botFacts: BOT_FACTS, productTiles: PRODUCT_TILES,
});
export const defaultSeo = (): SeoMap => {
  const m: SeoMap = {};
  for (const [k, v] of Object.entries(PAGE_SEO as Record<string, Seo>)) m[`page:${k}`] = { title: v.title, description: v.description };
  for (const [k, v] of Object.entries(ARTICLE_SEO)) m[`article:${k}`] = { title: v.title, description: v.description };
  return m;
};

export async function loadOverrides(): Promise<Overrides> {
  try { return (await kvGet<Overrides>('content')) ?? {}; } catch { return {}; }
}

export type Site = Collections & {
  company: Company; links: ReturnType<typeof makeLinks>; copy: Record<string, string>; seo: SeoMap;
  /** Title/description for a page (key such as "home") or guide ("article:slug"). */
  seoFor: (key: string) => Seo;
};

/**
 * Dec 2026: the owner removed every mention of offices and cities (Boston, Lahore) from the site.
 * Text saved in the admin before that change still names them, so such saved wording is ignored and
 * the new default is shown instead. The two old Printful-style slides (hero2/hero3) are retired too.
 */
const OLD_LOCATIONS = /\bBoston\b|Massachusetts|\bLahore\b|\btwo offices\b|\bour offices\b|USA (and|or|&) Pakistan|USD or PKR/i;
const keepSaved = (v: unknown) => !OLD_LOCATIONS.test(JSON.stringify(v ?? ''));
const OLD_SLIDE = /\/photos\/hero[23](-md|-sm)?\.webp/;

/** A slide keeps its phone-sized picture only while it uses one of the built-in hero photos. */
function fixSlides(list: HeroSlide[]): HeroSlide[] {
  // Dec 2026: the cosmetic slide photo was extended to the hero frame's shape (v3), so the whole picture shows.
  list = list.map(sl => (sl.image === '/photos/hero-cosmetic-v2.webp' ? { ...sl, image: '/photos/hero-cosmetic-v3.webp' } : sl));
  // Slide 1 photo replaced by the owner (Dec 2026): saved slides still pointing at the old file get the new one.
  // 14 Dec 2026: owner's cosmetic-box photo for slide 1 (v4 = v3 with plain backdrop added top and bottom so the short fade only touches backdrop); saved slides on v1–v3 get it too.
  // 17 Dec 2026 (owner: navy-to-cream join must be as smooth as the other slides): v7 = v4 with plain backdrop added left (1300 px) and a little top and bottom (50 px; owner: bigger boxes than v6) with a long eased fade; saved v1–v6 slides get it too.
  list = list.map(sl => (/^\/photos\/hero-packaging-studio-v[123456]\.webp$/.test(sl.image) ? { ...sl, image: HERO_SLIDES[0].image, alt: HERO_SLIDES[0].alt, pos: HERO_SLIDES[0].pos, fade: HERO_SLIDES[0].fade, width: HERO_SLIDES[0].width } : sl));
  return list.map(sl => ({ ...sl, srcSet: rs(sl.image, '').srcSet || HERO_SLIDES.find(h => h.image === sl.image)?.srcSet || '', bg: sl.bg || '#F7F7F5', ink: sl.ink || '#0A1433', muted: sl.muted || '#4A4D55', accent: sl.accent || '#2B43F0', button: sl.button || '#0A1433', buttonInk: sl.buttonInk || '#FFFFFF', tab: sl.tab || sl.kicker }));
}

/** Copy only the named fields that exist on `src` (used to give older saved items the new photo-card fields). */
function pick<T extends object>(src: T | undefined, keys: (keyof T)[]): Partial<T> {
  const out: Partial<T> = {};
  if (src) for (const k of keys) if (src[k] !== undefined) out[k] = src[k];
  return out;
}

export function buildSite(o: Overrides): Site {
  const company: Company = { ...COMPANY };
  for (const k of COMPANY_KEYS) { const v = o.company?.[k]; if (typeof v === 'string' && v.trim() !== '') (company as Record<string, string>)[k] = v.trim(); }
  company.phone = formatPhonePK(company.phone);
  company.whatsapp = company.whatsapp.replace(/\D/g, '');
  company.usWhatsapp = company.usWhatsapp.replace(/\D/g, '');
  const d = defaultCollections(), c = { ...(o.collections ?? {}) };
  if (c.heroSlides && c.heroSlides.some(sl => OLD_SLIDE.test(sl.image))) delete c.heroSlides;
  // Dec 2026: slides got their own colour themes and new photos (owner pick); slides saved before that fall back to the new defaults.
  if (c.heroSlides && !c.heroSlides.some(sl => sl.ink)) delete c.heroSlides;
  // Dec 2026: slide 1 moved from the stone cut-out look to navy with the owner's packaging photo; a saved slide still on the old look takes the new picture and colours.
  if (c.heroSlides) c.heroSlides = c.heroSlides.map(sl => (sl.image === '/photos/hero-cosmetic-cut.webp' && sl.bg === '#F7F7F5' ? { ...sl, ...HERO_SLIDES[0], ...{ title: sl.title, cta: sl.cta, href: sl.href, tab: sl.tab, hidden: sl.hidden } } : sl));
  // Dec 2026: the offset slide moved from ivory to espresso (owner); a saved slide still on the old ivory takes the new colours.
  if (c.heroSlides) c.heroSlides = c.heroSlides.map(sl => (sl.bg === '#F3EEE7' && sl.ink === '#0A1A5C' ? { ...sl, ...HERO_SLIDES[1], ...{ kicker: sl.kicker, title: sl.title, text: sl.text, cta: sl.cta, href: sl.href, tab: sl.tab, image: sl.image, alt: sl.alt, hidden: sl.hidden, pos: sl.pos } } : sl));
  // Dec 2026: slides 2 and 3 moved to light themes (owner); a saved slide still on an old dark theme takes the new colours.
  const COLOURS = ['bg', 'ink', 'muted', 'accent', 'button', 'buttonInk'] as const;
  const OLD_DARK: Record<string, number> = { '#241E1A': 1, '#262A20': 2 };
  if (c.heroSlides) c.heroSlides = c.heroSlides.map(sl => (sl.bg && sl.bg in OLD_DARK ? { ...sl, ...pick(HERO_SLIDES[OLD_DARK[sl.bg]], [...COLOURS]) } : sl));
  // Dec 2026 homepage redesign: the old Pouches / DTF / Offset rows ("01 · …") were replaced by the four tabs.
  if (c.printRows && c.printRows.some(r => /^\d\d\s·/.test(r.kicker))) delete c.printRows;
  // Dec 2026: Why choose us became picture rows; old saved items without pictures fall back to the new defaults.
  if (c.benefits && !c.benefits.some(b => b.image)) delete c.benefits;
  for (const k of ['homeFaqs', 'howFaqs', 'steps', 'benefits'] as const) if (c[k] && !keepSaved(c[k])) delete c[k];
  const copy: Record<string, string> = { ...COPY_DEFAULTS };
  // Policy pages may name the business address and governing law (owner, Dec 2026), so they skip the old-locations filter.
  for (const [k, v] of Object.entries(o.copy ?? {})) if (k in copy && typeof v === 'string' && v.trim() !== '' && (k.startsWith('legal.') || keepSaved(v))) copy[k] = v;
  const seo: SeoMap = { ...defaultSeo(), ...Object.fromEntries(Object.entries(o.seo ?? {}).filter(([k, v]) => !k.startsWith('page:') || keepSaved(v))) };
  const absolute = new Set(Object.entries(PAGE_SEO as Record<string, Seo>).filter(([, v]) => v.absolute).map(([k]) => k));
  return {
    company, links: makeLinks(company), copy, seo,
    heroSlides: fixSlides(c.heroSlides ?? d.heroSlides), printRows: (c.printRows ?? d.printRows).map(r => (r.cover && !OLD_COVERS.test(r.cover) ? r : { ...r, ...pick(PRINT_ROWS.find(x => x.kicker === r.kicker), ['cover', 'coverPos', ...(r.cover ? [] : ['tagline' as const])]) })),
    benefits: c.benefits ?? d.benefits, materials: c.materials ?? d.materials, catalog: (c.catalog ?? d.catalog).map(sec => ({ ...sec, items: sec.items.map(fixCatalogItem) })), newArrivals: c.newArrivals ?? d.newArrivals,
    industries: c.industries ?? d.industries, steps: c.steps ?? d.steps, homeFaqs: c.homeFaqs ?? d.homeFaqs, howFaqs: c.howFaqs ?? d.howFaqs,
    clients: fixClients(c.clients ?? d.clients), articles: c.articles ?? d.articles, studioProducts: fixStudioProducts(c.studioProducts ?? d.studioProducts), botFacts: c.botFacts ?? d.botFacts, productTiles: (c.productTiles ?? d.productTiles).map(x => ({ ...x, image: TILE_SWAP[x.image] ?? x.image })),
    seoFor: key => {
      const s = seo[key.startsWith('article:') ? key : `page:${key}`] ?? { title: '', description: '' };
      return { title: s.title, description: s.description, ...(absolute.has(key) ? { absolute: true } : {}) };
    },
  };
}

/** The site as visitors should see it right now (built-in content plus the owner's saved changes). One database read per request. */
export const getSite = cache(async (): Promise<Site> => buildSite(await loadOverrides()));

export const seoTitleOf = (s: Seo) => (s.absolute ? { absolute: s.title } : s.title);

/** Search title, description and canonical address for a page, using the owner's saved wording. */
export async function pageMeta(key: string, path: string, extra: import('next').Metadata = {}): Promise<import('next').Metadata> {
  const s = (await getSite()).seoFor(key);
  return { title: seoTitleOf(s), description: s.description, alternates: { canonical: path }, ...extra };
}

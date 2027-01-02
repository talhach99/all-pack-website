import { cache } from 'react';
import { COMPANY, CLIENTS, RETIRED_CLIENTS, colourLogo, makeLinks, type Client, type Company } from './company';
import { kvGet } from './db';
import { articles as defArticles, type Article } from '@/data/articles';
import posts from '@/data/posts.json';
import { PAGE_SEO, ARTICLE_SEO, type Seo } from '@/data/seo';
import { COPY_DEFAULTS } from '@/data/copy';
import { STUDIO_PRODUCTS, fixStudioProducts, type StudioProduct } from '@/data/studio';
import { BOT_FACTS, type BotFact } from '@/data/chatbot';
import { hexOr } from '@/lib/color';
import { HOME_PRODUCTS, HOME_INDUSTRIES, PRODUCT_TILES, ABOUT_TILES, CATALOG, INDUSTRIES, STEPS, HOME_FAQ, HOW_FAQ, PRINT_ROWS, MATERIALS, type HomeProduct, type HomeIndustry, type ProductTile, type CatalogSection, type Industry, type OrderStep, type PrintRow, type Material } from '@/data/home';
import { cleanPhotos } from '@/data/photo-swap';

export type Faq = { q: string; a: string };

export const COMPANY_KEYS = ['name', 'tagline', 'email', 'instagram', 'facebook', 'linkedin'] as const;
export type CompanyKey = (typeof COMPANY_KEYS)[number];

/** Lists the owner edits in the admin panel (one tab each). Defaults come from src/data/home.ts and friends. */
export type Collections = {
  homeProducts: HomeProduct[]; homeIndustries: HomeIndustry[]; productTiles: ProductTile[]; aboutTiles: ProductTile[]; printRows: PrintRow[];
  catalog: CatalogSection[]; industries: Industry[]; materials: Material[]; steps: OrderStep[];
  homeFaqs: Faq[]; howFaqs: Faq[]; clients: Client[]; articles: Article[]; studioProducts: StudioProduct[]; botFacts: BotFact[];
};
/** Client strip (owner, Dec 2026): drop retired clients, use the colour logo files, keep the owner's order for known names. */
function fixClients(list: Client[]): Client[] {
  const order = CLIENTS.map(c => c.name.toLowerCase());
  const rank = (c: Client) => { const i = order.indexOf(c.name.toLowerCase()); return i < 0 ? order.length : i; };
  return list.filter(c => !RETIRED_CLIENTS.includes(c.name.trim().toLowerCase()))
    .map(c => ({ ...c, logo: colourLogo(c.logo) }))
    .map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(x => x.c);
}

export const COLLECTION_KEYS: (keyof Collections)[] = ['homeProducts', 'homeIndustries', 'productTiles', 'aboutTiles', 'catalog', 'industries', 'materials', 'steps', 'homeFaqs', 'howFaqs', 'clients', 'articles', 'studioProducts', 'botFacts', 'printRows'];
export type SeoMap = Record<string, { title: string; description: string }>;

/** What the owner has changed in the admin panel. Anything missing falls back to the built-in default. */
export type Overrides = { company?: Partial<Record<CompanyKey, string>>; copy?: Record<string, string>; collections?: Partial<Collections>; seo?: SeoMap };

export const defaultCollections = (): Collections => ({
  homeProducts: HOME_PRODUCTS, homeIndustries: HOME_INDUSTRIES, productTiles: PRODUCT_TILES, aboutTiles: ABOUT_TILES, printRows: PRINT_ROWS, materials: MATERIALS, catalog: CATALOG, industries: INDUSTRIES, steps: STEPS,
  homeFaqs: HOME_FAQ, howFaqs: HOW_FAQ, clients: CLIENTS, articles: defArticles, studioProducts: STUDIO_PRODUCTS, botFacts: BOT_FACTS,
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
 * Dec 2026: the owner removed every mention of offices and cities (Boston, Lahore) from the site, and on 30 Dec 2026
 * WhatsApp too (email only). Text saved in the admin before that still names them, so such saved wording is ignored
 * and the new default is shown instead.
 */
const OLD_WORDING = /\bBoston\b|Massachusetts|\bLahore\b|\btwo offices\b|\bour offices\b|USA (and|or|&) Pakistan|USD or PKR|whats\s?app|wa\.me/i;
const OLD_LEGAL = /whats\s?app/i;
const keepSaved = (v: unknown) => !OLD_WORDING.test(JSON.stringify(v ?? ''));

/** Posts from content/blog (pushed by the blog automation) are added to the built-in or admin-saved guides, which win on a clash. Future dates wait (Pakistan time). */
function withPosts(list: Article[]): Article[] {
  const today = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const used = new Set(list.map(a => a.slug));
  return [...(posts as unknown as Article[]).filter(p => p.publishedAt <= today && !used.has(p.slug)), ...list];
}

export function buildSite(saved: Overrides): Site {
  // Saved content that points at the old "YOUR LOGO" photos gets the clean copies.
  const o = JSON.parse(cleanPhotos(JSON.stringify(saved))) as Overrides;
  const company: Company = { ...COMPANY };
  for (const k of COMPANY_KEYS) { const v = o.company?.[k]; if (typeof v === 'string' && v.trim() !== '') (company as Record<string, string>)[k] = v.trim(); }
  const d = defaultCollections(), c = { ...(o.collections ?? {}) };
  for (const k of ['homeFaqs', 'howFaqs', 'steps'] as const) if (c[k] && !keepSaved(c[k])) delete c[k];
  if (c.botFacts) c.botFacts = c.botFacts.filter(keepSaved);
  if (c.printRows && c.printRows.some(r => /^\d\d\s·/.test(r.kicker))) delete c.printRows;
  const copy: Record<string, string> = { ...COPY_DEFAULTS };
  // Policy pages may name the governing law, so they skip the old-locations part of the filter.
  for (const [k, v] of Object.entries(o.copy ?? {})) if (k in copy && typeof v === 'string' && v.trim() !== '' && (k.startsWith('legal.') ? !OLD_LEGAL.test(v) : keepSaved(v))) copy[k] = v;
  const seo: SeoMap = { ...defaultSeo(), ...Object.fromEntries(Object.entries(o.seo ?? {}).filter(([k, v]) => !k.startsWith('page:') || keepSaved(v))) };
  const absolute = new Set(Object.entries(PAGE_SEO as Record<string, Seo>).filter(([, v]) => v.absolute).map(([k]) => k));
  return {
    company, links: makeLinks(company), copy, seo,
    homeProducts: c.homeProducts ?? d.homeProducts, homeIndustries: c.homeIndustries ?? d.homeIndustries, productTiles: c.productTiles ?? d.productTiles, aboutTiles: c.aboutTiles ?? d.aboutTiles, printRows: c.printRows ?? d.printRows,
    materials: c.materials ?? d.materials,
    // A saved product section takes its Products page tab from the default with the same id.
    catalog: (c.catalog ?? d.catalog).map(sec => { const base = CATALOG.find(x => x.id === sec.id); return { ...sec, group: sec.group || base?.group || 'Boxes', min: sec.min ?? base?.min, color: hexOr(sec.color, base?.color ?? '#F2F0EC') }; }),
    industries: c.industries ?? d.industries, steps: c.steps ?? d.steps, homeFaqs: c.homeFaqs ?? d.homeFaqs, howFaqs: c.howFaqs ?? d.howFaqs,
    clients: fixClients(c.clients ?? d.clients), articles: withPosts(c.articles ?? d.articles), studioProducts: fixStudioProducts(c.studioProducts ?? d.studioProducts), botFacts: c.botFacts ?? d.botFacts,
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

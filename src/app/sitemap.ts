import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { company, articles, catalog: CATALOG, heroSlides: HERO_SLIDES } = await getSite();
  const base = company.siteUrl;
  // [path, priority, last real content change]. Update the date when a page's content changes (Google uses it to re-crawl; keep it honest).
  const pages: [string, number, string][] = [['', 1, '2026-12-17'], ['/products', .9, '2026-12-21'], ['/studio', .8, '2026-12-19'], ['/enterprise', .8, '2026-12-21'], ['/how-it-works', .8, '2026-12-21'], ['/blog', .7, '2026-12-12'], ['/about', .7, '2026-12-13'], ['/contact', .7, '2026-12-12'], ['/privacy', .2, '2026-12-21'], ['/terms', .2, '2026-12-21'], ['/shipping', .2, '2026-12-21'], ['/returns', .2, '2026-12-21']];
  return [
    ...pages.map(([path, priority, updated]) => ({
      url: `${base}${path}`, lastModified: new Date(updated), changeFrequency: 'monthly' as const, priority,
      ...(path === '/products' ? { images: CATALOG.flatMap(s => s.items).filter(i => i.src).map(i => `${base}${i.src}`) } : path === '' ? { images: HERO_SLIDES.map(h => `${base}${h.image}`) } : {}),
    })),
    ...articles.map(a => ({ url: `${base}/blog/${a.slug}`, lastModified: new Date(a.updatedAt), changeFrequency: 'monthly' as const, priority: .7, images: [`${base}${a.hero.src}`] })),
  ];
}

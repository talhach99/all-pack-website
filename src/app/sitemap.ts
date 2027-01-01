import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { company, articles, catalog: CATALOG, homeProducts, copy } = await getSite();
  const base = company.siteUrl;
  // [path, priority, last real content change]. Update the date when a page's content changes (Google uses it to re-crawl; keep it honest).
  const pages: [string, number, string][] = [['', 1, '2027-01-01'], ['/products', .9, '2026-12-30'], ['/studio', .8, '2026-12-30'], ['/enterprise', .8, '2026-12-30'], ['/how-it-works', .8, '2026-12-30'], ['/blog', .7, '2026-12-30'], ['/about', .7, '2026-12-30'], ['/contact', .7, '2026-12-30'], ['/privacy', .2, '2026-12-30'], ['/terms', .2, '2026-12-30'], ['/shipping', .2, '2026-12-30'], ['/returns', .2, '2026-12-30']];
  return [
    ...pages.map(([path, priority, updated]) => ({
      url: `${base}${path}`, lastModified: new Date(updated), changeFrequency: 'monthly' as const, priority,
      ...(path === '/products' ? { images: CATALOG.flatMap(s => s.items).filter(i => i.src).map(i => `${base}${i.src}`) } : path === '' ? { images: [copy['hm.hero.photo'], ...homeProducts.map(h => h.image)].filter(Boolean).map(i => `${base}${i}`) } : {}),
    })),
    ...articles.map(a => ({ url: `${base}/blog/${a.slug}`, lastModified: new Date(a.updatedAt), changeFrequency: 'monthly' as const, priority: .7, images: [`${base}${a.hero.src}`] })),
  ];
}

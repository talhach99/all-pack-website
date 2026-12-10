import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { Studio } from '@/components/studio/Studio';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('studio', '/studio'); }
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, themeColor: '#FFFFFF' };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ product?: string; d?: string }> }) {
  const { studioProducts, copy, company, links } = await getSite();
  const { product, d } = await searchParams;
  const wa = links.quoteLink('Hello ALL PACK, I need help with a design in the Design Studio.');
  return <Studio products={studioProducts} copy={copy} initialProduct={product} initialDesign={d && /^[a-f0-9]{12}$/.test(d) ? d : undefined} links={{ whatsapp: wa, email: company.email, logo: copy['site.logoDark'] }} />;
}

import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { ProductSections } from '@/components/ap/ProductSections';
import { Closing } from '@/components/ap/Closing';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('products', '/products'); }

/** Products page (30 Dec 2026): heading, category tabs, then one calm section per category. Products without a photo stay hidden until the owner adds one. */
export default async function ProductsPage() {
  const { catalog, copy: t } = await getSite();
  const sections = catalog.map(s => ({ id: s.id, title: s.title, desc: s.desc, group: s.group || 'Boxes', items: s.items.filter(x => x.src) })).filter(s => s.items.length);
  return (
    <main className="ap">
      <div className="mx-auto max-w-[1360px] px-5 pb-20 pt-12 lg:px-10 lg:pb-32 lg:pt-[88px]">
        <h1 className="text-[42px] leading-[1.06] lg:text-[64px]">{t['products.title']}</h1>
        <p className="mt-3 max-w-[640px] text-[17px] leading-[1.6] text-[#555A68] lg:mt-4 lg:text-[20px]">{t['products.lead']}</p>
        <ProductSections sections={sections} />
      </div>
      <Closing title={t['products.close']} />
    </main>
  );
}

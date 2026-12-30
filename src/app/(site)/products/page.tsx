/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { ProductSections } from '@/components/ap/ProductSections';
import { Closing } from '@/components/ap/Closing';
import { cutOut, rs } from '@/lib/img';
import { hexOr } from '@/lib/color';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('products', '/products'); }

/**
 * Products page (30 Dec 2026). Top: half gold with the gift box, half navy with the heading and a link to every product group
 * (owner pick B). Then category tabs and one section per group, each on its own color. Products without a photo stay hidden.
 */
export default async function ProductsPage() {
  const { catalog, copy: t } = await getSite();
  const sections = catalog.map(s => ({ id: s.id, title: s.title, desc: s.desc, group: s.group || 'Boxes', color: s.color, items: s.items.filter(x => x.src).map(x => ({ ...x, src: cutOut(x.src) })) })).filter(s => s.items.length);
  return (
    <main className="ap">
      <div className="lg:grid lg:min-h-[min(740px,calc(100vh-80px))] lg:grid-cols-2">
        <div className="flex items-center justify-center overflow-hidden px-3 py-9 lg:px-8 lg:py-14" style={{ background: hexOr(t['products.color'], '#D9A441') }}>
          {t['products.image'] && <img {...rs(t['products.image'], '(max-width: 1023px) 92vw, 48vw')} alt={t['products.imageAlt']} width={1412} height={1244} fetchPriority="high" className="h-auto max-h-[340px] w-full object-contain sm:max-h-[420px] lg:max-h-[640px]" />}
        </div>
        <div className="flex flex-col justify-center bg-[#0A1433] px-5 pb-10 pt-11 text-white lg:py-[72px] lg:pl-12 lg:pr-[max(40px,calc((100vw-1280px)/2))] xl:pl-[72px]">
          <h1 className="text-[56px] leading-[1.02] !text-white lg:text-[clamp(64px,6.6vw,96px)]">{t['products.title']}</h1>
          <p className="mt-4 max-w-[440px] text-[18px] leading-[1.6] text-[#C9D0E4] lg:mt-5 lg:text-[20px]">{t['products.lead']}</p>
          <nav aria-label="Product groups" className="mt-7 lg:mt-12">
            <ul className="grid grid-cols-2 gap-x-5 lg:gap-x-8">
              {sections.map(s => (
                <li key={s.id} className="border-t border-white/20">
                  <a href={`#${s.id}`} className="flex min-h-[52px] items-center py-2 text-[16px] font-medium leading-[1.25] tracking-[-.01em] underline-offset-[6px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-[50px] lg:text-[17px] xl:text-[20px]">{s.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-[1360px] px-5 pb-20 pt-3 lg:px-10 lg:pb-32 lg:pt-6">
        <ProductSections sections={sections} />
      </div>
      <Closing title={t['products.close']} />
    </main>
  );
}

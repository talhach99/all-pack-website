/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { ProductSections } from '@/components/ap/ProductSections';
import { Closing } from '@/components/ap/Closing';
import { Rise } from '@/components/ap/Rise';
import { cutOut, rs } from '@/lib/img';
import { hexOr } from '@/lib/color';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('products', '/products'); }

/**
 * Products page (30 Dec 2026). Top: blush half with the heading and the gift box, white half with six picture tiles that open a
 * product group (owner pick 2). Then category tabs and one section per group, each on its own color. Products without a photo stay hidden.
 */
export default async function ProductsPage() {
  const { catalog, productTiles, copy: t } = await getSite();
  const sections = catalog.map(s => ({ id: s.id, title: s.title, desc: s.desc, group: s.group || 'Boxes', color: s.color, items: s.items.filter(x => x.src).map(x => ({ ...x, src: cutOut(x.src) })) })).filter(s => s.items.length);
  return (
    <main className="ap" data-mv="">
      <section className="lg:grid lg:min-h-[min(780px,calc(100vh-80px))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col overflow-hidden text-[#0A1433]" style={{ background: hexOr(t['products.color'], '#DDB0A4') }}>
          <div className="px-5 pt-12 lg:pl-[max(40px,calc((100vw-1280px)/2))] lg:pr-8 lg:pt-[76px]">
            <h1 className="text-[56px] leading-[1.02] !text-[#0A1433] lg:text-[clamp(60px,6.1vw,88px)]"><Rise text={t['products.title']} now /></h1>
            <p className="mv-soft mt-3.5 max-w-[390px] text-[18px] leading-[1.6] lg:mt-5 lg:text-[20px]">{t['products.lead']}</p>
          </div>
          {t['products.image'] && (
            <div className="mt-auto px-5 pb-6 pt-7 lg:pb-8 lg:pl-[max(8px,calc((100vw-1280px)/2-40px))] lg:pr-3 lg:pt-6">
              <img {...rs(t['products.image'], '(max-width: 1023px) 88vw, 520px')} alt={t['products.imageAlt']} width={1412} height={1244} fetchPriority="high" className="mv-obj mx-auto h-auto max-h-[340px] w-full object-contain sm:max-h-[400px] lg:mx-0 lg:max-h-none lg:max-w-[520px]" />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center px-5 pb-12 pt-10 lg:py-[64px] lg:pl-12 lg:pr-[max(40px,calc((100vw-1280px)/2))] xl:pl-[72px]">
          <h2 className="text-[28px] leading-[1.15] lg:text-[40px]">{t['products.pick']}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:mt-[30px] lg:gap-x-[18px] lg:gap-y-[26px]">
            {productTiles.filter(x => x.name && x.image).map(x => (
              <li key={x.name}>
                <a href={x.link} className="ap-tile block">
                  <span className="mv-fill block aspect-[4/3] overflow-hidden" style={{ ['--c' as string]: catalog.find(s => `#${s.id}` === x.link)?.color ?? '#F2F0EC' }}><img {...rs(cutOut(x.image), '(max-width: 640px) 46vw, (max-width: 1023px) 31vw, 240px')} alt="" width={960} height={720} className={`ap-tile-img h-full w-full object-cover ${cutOut(x.image) === x.image ? '' : 'p-[4%]'}`} /></span>
                  <span className="mt-2.5 block text-[16px] font-semibold leading-[1.3] tracking-[-.01em] lg:mt-3 lg:text-[18px]">{x.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="mx-auto max-w-[1360px] px-5 pb-20 pt-2 lg:px-10 lg:pb-32 lg:pt-6">
        <ProductSections sections={sections} />
      </div>
      <Closing title={t['products.close']} />
    </main>
  );
}

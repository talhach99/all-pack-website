/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { PhotoBanner, heroTitle } from '@/components/PageHero';
import { Closing } from '@/components/ap/Closing';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('about', '/about'); }

const VALUES = [
  { t: 'A proof first', d: 'You see and approve the artwork on your box before anything prints.' },
  { t: 'One contact', d: 'The person who quotes your order also answers for the proof, the price and the dates.' },
  { t: 'Built to fit', d: 'Every structure starts from your product, not a template.' },
  { t: 'Everything in one order', d: 'Boxes, labels, inserts, cards and printed apparel can ship together.' },
];

export default async function AboutPage() {
  const { copy: t, clients } = await getSite();
  const logos = clients.filter(c => c.logo);
  return (
    <main className="ap">
      <PhotoBanner image={t['hero.about.banner']} crumb="About" title={heroTitle(t, 'about')} lead={t['hero.about.lead']} />

      <section className="px-5 lg:px-10 py-20 sm:py-24">
        <div className="ap-rv mx-auto flex max-w-[1280px] flex-wrap items-center gap-14">
          <div className="h-[460px] flex-[1_1_440px] overflow-hidden rounded-lg"><img {...rs(t['about.story.image'], '(max-width: 1024px) 100vw, 600px')} alt="ALL PACK printed products in a studio" width={1200} height={800} className="h-full w-full object-cover" /></div>
          <div className="flex flex-[1_1_440px] flex-col gap-4">
            <h2 className="text-[32px] leading-[1.05] sm:text-[40px]">{t['about.story.title']}</h2>
            <p className="text-[17px] leading-[1.7] text-[#4A5060]">{t['about.lead']}</p>
            <p className="text-[17px] leading-[1.7] text-[#4A5060]">{t['about.story.p2']}</p>
          </div>
        </div>
      </section>

      <section className="bg-[#F2F0EC] px-5 lg:px-10 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[1280px]">
          <h2 className="mb-10 text-[32px] leading-[1.05] sm:text-[40px]">How we work</h2>
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(v => <div key={v.t} className="border-t border-[#C9C6BE] pt-5"><h3 className="text-[20px]">{v.t}</h3><p className="mt-2 text-[16px] leading-[1.6] text-[#555A68]">{v.d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="px-5 lg:px-10 py-20 sm:py-24">
        <div id="certificates" className="mx-auto max-w-[1280px]">
          <h2 className="text-[32px] leading-[1.12] sm:text-[40px]">Experience and certificates</h2>
          <dl className="mt-8 grid gap-8 sm:mt-12 sm:grid-cols-3 lg:gap-10">
            {[1, 2, 3].filter(n => t[`about.stat${n}.value`]).map(n => <div key={n} className="flex flex-col-reverse justify-end border-t border-[#DEDBD4] pt-6"><dt className="mt-2 text-[16px] leading-[1.6] text-[#555A68]">{t[`about.stat${n}.label`]}</dt><dd className="text-[28px] font-semibold tracking-[-.02em] lg:text-[34px]">{t[`about.stat${n}.value`]}</dd></div>)}
          </dl>
        </div>
        {t['clients.show']?.trim().toLowerCase() === 'yes' && logos.length > 0 && <div className="mx-auto mt-16 max-w-[1280px]">
          <p className="mb-6 text-center text-[15px] font-semibold text-[#5C6272]">Brands we have printed for</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{logos.map(c => <div key={c.name} className="grid h-20 place-items-center rounded-lg border border-[#EEECE8] bg-white p-3"><img src={c.logo} alt={c.name} width={120} height={48} loading="lazy" className="max-h-12 max-w-full w-auto object-contain" /></div>)}</div>
        </div>}
      </section>

      <Closing title="Tell us what you are packaging." />
    </main>
  );
}

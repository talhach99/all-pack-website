/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { Closing } from '@/components/ap/Closing';
import { Rise } from '@/components/ap/Rise';
import { cutOut, rs } from '@/lib/img';
import { hexOr } from '@/lib/color';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('about', '/about'); }

/** About page (30 Dec 2026, same style as Products, Enterprise and Blog): sand top with the products → who we are → who we make it for → how we work, half photo half navy. */
export default async function AboutPage() {
  const { copy: t, clients, catalog, aboutTiles } = await getSite();
  const logos = clients.filter(c => c.logo);
  const work = [1, 2, 3, 4].map(i => ({ title: t[`about.work.${i}.title`], text: t[`about.work.${i}.text`] })).filter(w => w.title);
  return (
    <main className="ap" data-mv="">
      <section className="overflow-hidden text-[#0A1433]" style={{ background: hexOr(t['about.hero.color'], '#D8C8AE') }}>
        <div className="mx-auto max-w-[1360px] lg:grid lg:min-h-[min(700px,calc(100vh-80px))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-10 lg:px-10">
          <div className="px-5 pt-12 lg:px-0 lg:py-16">
            <h1 className="text-balance text-[52px] leading-[1.02] !text-[#0A1433] lg:text-[clamp(56px,6.2vw,88px)]"><Rise text={t['about.hero.title']} now /></h1>
            <p className="mv-soft mt-3.5 max-w-[430px] text-[18px] leading-[1.6] lg:mt-6 lg:text-[21px]">{t['about.hero.text']}</p>
          </div>
          {t['about.hero.image'] && <img {...rs(t['about.hero.image'], '(max-width: 1023px) 92vw, 760px')} alt={t['about.hero.imageAlt']} width={1700} height={971} fetchPriority="high" className="mv-obj mx-auto h-auto w-full max-w-[600px] px-4 pb-9 pt-9 lg:max-w-[780px] lg:p-0" />}
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 py-16 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-10 lg:py-[120px]">
        <h2 className="max-w-[460px] text-balance text-[34px] leading-[1.1] lg:text-[52px]">{t['about.story.title']}</h2>
        <div className="mt-5 max-w-[680px] space-y-5 text-[17px] leading-[1.65] text-[#3E434F] lg:mt-2 lg:text-[20px]">
          <p data-mv-up="">{t['about.lead']}</p>
          <p data-mv-up="">{t['about.story.p2']}</p>
        </div>
      </section>

      {aboutTiles.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-5 pb-16 lg:px-10 lg:pb-[120px]">
          <h2 className="text-[30px] leading-[1.12] lg:text-[40px]">{t['about.made.title']}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 lg:mt-10 lg:grid-cols-4 lg:gap-x-6">
            {aboutTiles.filter(x => x.name && x.image).map(x => (
              <li key={x.name}>
                <a href={x.link.startsWith('#') ? `/products${x.link}` : x.link} className="ap-tile block">
                  <span className="mv-fill block aspect-[4/5] overflow-hidden" style={{ ['--c' as string]: catalog.find(s => `#${s.id}` === x.link)?.color ?? '#F2F0EC' }}><img {...rs(cutOut(x.image), '(max-width: 1023px) 60vw, 420px')} alt="" width={960} height={720} loading="lazy" decoding="async" className={`ap-tile-img h-full w-full ${cutOut(x.image) === x.image ? 'object-cover' : 'object-contain'}`} /></span>
                  <span className="mt-3 block text-[17px] font-semibold leading-[1.3] tracking-[-.01em] lg:mt-4 lg:text-[20px]">{x.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-[#0A1433] text-white lg:grid lg:min-h-[760px] lg:grid-cols-2">
        <div className="relative h-[380px] overflow-hidden sm:h-[520px] lg:h-auto">{t['about.work.image'] && <img {...rs(t['about.work.image'], '(max-width: 1023px) 100vw, 50vw')} alt={t['about.work.imageAlt']} width={876} height={1152} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-[50%_80%]" />}</div>
        <div className="flex flex-col justify-center px-5 py-14 lg:py-24 lg:pl-12 lg:pr-[max(40px,calc((100vw-1280px)/2))] xl:pl-[72px]">
          <h2 className="text-[34px] leading-[1.1] !text-white lg:text-[52px]">{t['about.work.title']}</h2>
          <ul className="mt-7 lg:mt-10">
            {work.map(w => (
              <li key={w.title} data-mv-up="" className="border-t border-white/25 py-5 lg:py-6">
                <h3 className="text-[20px] leading-[1.25] !text-white lg:text-[22px]">{w.title}</h3>
                <p className="mt-1.5 max-w-[480px] text-[16px] leading-[1.6] text-[#C3CAE0] lg:text-[17px]">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {t['clients.show']?.trim().toLowerCase() === 'yes' && logos.length > 0 && <section className="px-5 py-20 sm:py-24 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <p className="mb-6 text-center text-[15px] font-semibold text-[#5C6272]">Brands we have printed for</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{logos.map(c => <div key={c.name} className="grid h-20 place-items-center rounded-lg border border-[#EEECE8] bg-white p-3"><img src={c.logo} alt={c.name} width={120} height={48} loading="lazy" className="max-h-12 w-auto max-w-full object-contain" /></div>)}</div>
        </div>
      </section>}

      <Closing title={t['about.close']} />
    </main>
  );
}

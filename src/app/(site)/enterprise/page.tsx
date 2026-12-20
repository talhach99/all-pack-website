/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite, pageMeta } from '@/lib/site';
import { rs } from '@/lib/img';
import { EnterpriseForm } from '@/components/ap/EnterpriseForm';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('enterprise', '/enterprise'); }

/**
 * Enterprise page (owner, 21 Dec 2026; replaced Industries). Laid out like printful.com/enterprise in ALL PACK's own words:
 * ivory hero with a four-photo mosaic → intro + three cards → "Hand us the packaging" lists on pale blue → navy product card + six products
 * → standards → two-step enquiry form (source "enterprise"). Every word and picture is under Page text → Enterprise page.
 */
const Arrow = () => <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Out = () => <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 14L14 6M7 6h7v7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Check = () => <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="flex-none"><circle cx="12" cy="12" r="9" /><path d="M8 12.3l2.7 2.7L16 9.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ICONS = [
  <path key="a" d="M3 21V9l9-5 9 5v12M8 21v-7h8v7" />,
  <g key="b"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></g>,
  <g key="c"><circle cx="12" cy="9" r="5" /><path d="M8.5 13l-2 8 5.5-3 5.5 3-2-8" /></g>,
];
const lines = (s?: string) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const list = (s?: string) => (s || '').split(',').map(x => x.trim()).filter(Boolean);

export default async function EnterprisePage() {
  const { copy: t, links } = await getSite();
  const wa = links.whatsappLink('Hello ALL PACK, I would like to talk about packaging for my brand.') || links.emailLink();
  const pics = [1, 2, 3, 4].map(n => t[`ent.hero.img${n}`]).filter(Boolean);
  const products = [1, 2, 3, 4, 5, 6].map(n => ({ name: t[`ent.p${n}.name`], text: t[`ent.p${n}.text`], img: t[`ent.p${n}.image`], link: t[`ent.p${n}.link`] || '/products' })).filter(p => p.name && p.img);
  const std = [1, 2, 3, 4].map(n => [t[`ent.std.${n}.value`], t[`ent.std.${n}.label`]]).filter(([a]) => a);
  const ext = (h: string) => /^https?:|^mailto:/.test(h);

  return (
    <main className="ap">
      {/* Hero: ivory with a four-photo mosaic */}
      <section className="bg-[#F2EDE4] px-5">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-[90px]">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[.2em] text-[#0A208C]">{t['ent.hero.kicker']}</p>
            <h1 className="mt-5 text-[42px] leading-[1.02] tracking-[-.04em] text-[#0B0D12] sm:text-[56px] xl:text-[68px]">{t['ent.hero.title']}</h1>
            <p className="mt-6 max-w-[500px] text-[17px] leading-[1.6] text-[#5C5A55] sm:text-[19px]">{t['ent.hero.lead']}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#start" className="ap-btn min-h-[52px] bg-[#0A1433] px-7 text-[15px] text-white hover:bg-[#16244F]">{t['ent.hero.button']} <Arrow /></a>
              <a href={wa} {...(ext(wa) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="ap-ul inline-flex items-center gap-2 text-[15px] font-bold text-[#0B0D12]">{t['ent.hero.link']} <Out /></a>
            </div>
            {list(t['ent.hero.badges']).length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-[#DDD6C9] pt-6 text-[12.5px] font-bold uppercase tracking-[.14em] text-[#8C877D]">
                {list(t['ent.hero.badges']).map(b => <li key={b}>{b}</li>)}
              </ul>
            )}
          </div>
          {pics.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:h-[620px] lg:grid-rows-[1.15fr_1fr]">
              {pics.map((src, i) => (
                <div key={src + i} className="aspect-square overflow-hidden rounded-[18px] bg-[#EFE8DA] sm:rounded-[20px] lg:aspect-auto">
                  <img {...rs(src, '(min-width: 1024px) 300px, 50vw')} alt="" width={600} height={600} fetchPriority={i < 2 ? 'high' : 'auto'} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Intro + three cards */}
      <section className="px-5 py-20 sm:py-[100px]">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="max-w-[760px] text-[30px] leading-[1.15] tracking-[-.025em] sm:text-[40px]">{t['ent.intro.title']}</h2>
          <p className="mt-4 max-w-[760px] text-[17px] leading-[1.65] text-[#5C6272] sm:text-[18px]">{t['ent.intro.text']}</p>
          <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
            {[1, 2, 3].map((n, i) => t[`ent.c${n}.title`] && (
              <div key={n} className="rounded-[10px] bg-[#EAF6FA] px-6 py-7">
                <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#0A1433" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">{ICONS[i]}</svg>
                <h3 className="mt-6 text-[18px] leading-snug">{t[`ent.c${n}.title`]}</h3>
                <p className="mt-1.5 text-[15.5px] leading-[1.55] text-[#3A4152]">{t[`ent.c${n}.text`]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hand us the packaging */}
      <section className="bg-[#EAF6FA] px-5 py-20 sm:py-[110px]">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="max-w-[1100px] text-[44px] leading-[1.02] tracking-[-.035em] sm:text-[64px] lg:text-[90px]">
            {t['ent.care.title']}{t['ent.care.accent'] && <> <span className="whitespace-nowrap border-b-[6px] border-[#22C3EE] sm:border-b-[9px]">{t['ent.care.accent']}</span></>}
          </h2>
          <div className="mt-14 grid items-start gap-8 sm:mt-20 md:grid-cols-2 lg:grid-cols-3">
            <ul>
              <li className="mb-3.5 rounded-[8px] bg-[#BDEBF5] px-4 py-3.5 text-[15.5px] font-bold">{t['ent.care.ours.title']}</li>
              {lines(t['ent.care.ours']).map(x => <li key={x} className="mb-3.5 flex items-center gap-3 rounded-[8px] bg-[#BDEBF5] px-4 py-3.5 text-[15.5px]"><Check />{x}</li>)}
            </ul>
            <ul>
              <li className="mb-3.5 rounded-[8px] bg-white px-4 py-3.5 text-[15.5px] font-bold">{t['ent.care.yours.title']}</li>
              {lines(t['ent.care.yours']).map(x => <li key={x} className="mb-3.5 flex items-center gap-3 rounded-[8px] bg-white px-4 py-3.5 text-[15.5px]"><Check />{x}</li>)}
            </ul>
            <div className="rounded-[10px] bg-[#0A1433] px-6 py-8 text-white md:col-span-2 lg:col-span-1">
              <p className="text-[22px] font-bold leading-[1.35] sm:text-[23px]">{t['ent.care.cta.title']}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href="#start" className="ap-btn ap-white">{t['ent.care.cta.button']} <Arrow /></a>
                <a href={wa} {...(ext(wa) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="ap-ul inline-flex items-center gap-2 text-[15px] font-bold">{t['ent.care.cta.link']} <Out /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our range */}
      <section className="px-5 pt-20 sm:pt-[110px]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-4 gap-y-6 sm:gap-5 md:grid-cols-3 lg:grid-cols-[1.15fr_1fr_1fr_1fr] lg:gap-[22px]">
          <div className="flex flex-col justify-between gap-8 rounded-[10px] bg-[#0A1433] px-8 py-9 text-white col-span-2 md:col-span-3 lg:col-span-1 lg:row-span-2">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[.14em] text-[#22C3EE]">{t['ent.range.kicker']}</p>
              <h2 className="mt-4 text-[32px] leading-[1.1] !text-white sm:text-[38px]">{t['ent.range.title']}</h2>
              <p className="mt-4 text-[16px] leading-[1.6] text-[#B9C2DD]">{t['ent.range.text']}</p>
            </div>
            <Link href="/products" className="ap-btn ap-white self-start">{t['ent.range.button']} <Arrow /></Link>
          </div>
          {products.map(p => (
            <Link key={p.name} href={p.link} className="group block">
              <div className="aspect-square overflow-hidden rounded-[10px] bg-[#F3EEE4]"><img {...rs(p.img, '(min-width: 1024px) 270px, 50vw')} alt={p.name} width={540} height={540} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></div>
              <p className="mt-3.5 text-[16px] font-bold text-[#0B0D12]">{p.name}</p>
              {p.text && <p className="text-[14px] text-[#5C6272]">{p.text}</p>}
            </Link>
          ))}
        </div>
      </section>

      {/* Standards */}
      {std.length > 0 && (
        <section className="px-5 py-20 sm:py-[100px]">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="text-[32px] tracking-[-.025em] sm:text-[46px]">{t['ent.std.title']}</h2>
            <dl className="mt-10 grid grid-cols-2 gap-8 sm:mt-12 lg:grid-cols-4 lg:gap-10">
              {std.map(([a, b]) => <div key={a}><dt className="text-[28px] font-bold leading-tight text-[#0B0D12] sm:text-[34px]">{a}</dt><dd className="mt-1 text-[15px] text-[#5C6272] sm:text-[17px]">{b}</dd></div>)}
            </dl>
          </div>
        </section>
      )}

      {/* Enquiry form */}
      <section id="start" className="scroll-mt-24 bg-[#EAF6FA] px-5 py-14 sm:py-[80px]">
        <div className="mx-auto grid max-w-[1200px] gap-5 lg:grid-cols-[380px_1fr] lg:gap-6">
          <div className="rounded-[10px] bg-white px-8 py-10 sm:px-10 sm:py-14"><h2 className="text-[32px] leading-[1.15] tracking-[-.02em] sm:text-[40px]">{t['ent.form.title']}</h2></div>
          <div className="relative rounded-[10px] bg-white px-6 py-9 sm:px-10 sm:py-12">
            <EnterpriseForm industries={lines(t['ent.form.industries'])} volumes={lines(t['ent.form.volumes'])} done={t['ent.form.done']} />
          </div>
        </div>
      </section>
    </main>
  );
}

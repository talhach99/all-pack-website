/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { preload } from 'react-dom';
import { getSite, pageMeta } from '@/lib/site';
import { logoHeight } from '@/lib/company';
import { HeroSlider, AskButton } from '@/components/ap/HomeClient';
import { FaqAccordion } from '@/components/FaqAccordion';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('home', '/'); }

export default async function Home() {
  const { clients, links, copy, heroSlides: allSlides, homeFaqs, printRows: PRINT_ROWS, benefits, productTiles } = await getSite();
  const t = copy;
  const HERO_SLIDES = allSlides.filter(s => !s.hidden && s.image);
  const heroSeconds = Math.min(60, Math.max(2, Number.parseFloat(t['home.hero.seconds']) || 6));
  const logos = clients.filter(c => c.logo);
  const tiles = productTiles.filter(x => x.image && x.name);
  const showClients = t['clients.visible']?.trim().toLowerCase() !== 'no' && logos.length > 0;
  const wa = links.whatsappLink();
  if (HERO_SLIDES[0]) preload(HERO_SLIDES[0].image, { as: 'image', fetchPriority: 'high', ...(HERO_SLIDES[0].srcSet ? { imageSrcSet: HERO_SLIDES[0].srcSet, imageSizes: '(max-width: 640px) 320px, (max-width: 1024px) 100vw, 62vw' } : {}) });
  return (
    <main className="ap">
      {HERO_SLIDES.length > 0 && <HeroSlider slides={HERO_SLIDES} seconds={heroSeconds} />}

      {/* Client logos: Printful-style strip (owner, Dec 2026). Logos in their original colours, equal visual weight, slow loop; hidden when clients.visible = no */}
      {showClients && <section aria-label="Our clients" className="border-b border-[#E8E6E1] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-stretch gap-5 py-8 sm:flex-row sm:items-center sm:gap-0 sm:py-12">
          <div className="shrink-0 px-5 text-center sm:w-[290px] sm:border-r sm:border-[#0A1433] sm:py-5 sm:pl-10 sm:pr-8 sm:text-left">
            <p className="mx-auto max-w-[300px] text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#0A1433] sm:mx-0 sm:max-w-none sm:text-[21px]">{t['home.clients.big']}</p>
          </div>
          <div className="ap-loopwrap ap-fade min-w-0 flex-1 overflow-hidden">
            <div className="ap-loop items-center gap-12 pl-12 sm:gap-[72px] sm:pl-16" style={{ animationDuration: `${Math.max(30, logos.length * 5)}s` }}>
              {[...logos, ...logos].map((c, i) => { const h = logoHeight(c); return <img key={i} src={c.logo} alt={i < logos.length ? c.name : ''} aria-hidden={i >= logos.length || undefined} height={h} loading="lazy" decoding="async" className="ap-client w-auto max-w-none shrink-0 object-contain" style={{ ['--h' as string]: `${h}px` }} />; })}
            </div>
          </div>
        </div>
      </section>}

      {/* Trust line. Desktop: four items in one slim row (homepage B2). Phones: 2×2 soft stone cards with short text (owner pick A, Dec 2026) */}
      <section className="border-b border-[#ECEAE5] bg-white px-5">
        <ul className="mx-auto grid max-w-[1160px] grid-cols-2 gap-2.5 py-5 lg:grid-cols-4 lg:gap-0 lg:py-8">
          {(['1', '2', '3', '4'] as const).filter(n => t[`home.trust.${n}.title`]).map((n, k) => (
            <li key={n} className={`flex flex-col gap-1 rounded-2xl bg-[#F7F7F5] p-4 lg:flex-row lg:items-center lg:gap-3.5 lg:rounded-none lg:bg-transparent lg:p-0 ${k ? 'lg:border-l lg:border-[#ECEAE5] lg:pl-6' : ''}`}>
              <span className="mb-2 grid h-9 w-9 flex-none place-items-center rounded-full bg-white lg:mb-0 lg:h-11 lg:w-11 lg:bg-[#F2F4FE]"><TrustIcon n={n} /></span>
              <span className="min-w-0">
                <b className="block text-[14.5px] font-bold leading-snug text-[#0A1433] lg:hidden">{t[`home.trust.${n}.mtitle`] || t[`home.trust.${n}.title`]}</b>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-[#5F6573] lg:hidden">{t[`home.trust.${n}.mtext`] || t[`home.trust.${n}.text`]}</span>
                <b className="hidden text-[15px] font-bold leading-snug text-[#0A1433] lg:block">{t[`home.trust.${n}.title`]}</b>
                <span className="hidden text-[13px] leading-snug text-[#6A6D76] lg:line-clamp-2">{t[`home.trust.${n}.text`]}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* What we make: four tall photo cards */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px]">
          <div className="ap-rv flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[640px]"><span className="ap-kicker">{t['home.print.kicker']}</span><h2 className="mt-3 text-[32px] leading-[1.04] sm:text-[46px]">{t['home.print.title']}</h2></div>
            <Link href="/products" className="ap-btn bg-[#0A1433] text-white hover:bg-[#16224D]">{t['home.print.cta']} <span className="ap-go" aria-hidden="true">&rarr;</span></Link>
          </div>
          <div className="ap-rv ap-swipe -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-5">
            {PRINT_ROWS.map((r, k) => {
              const cover = r.cover || r.cards.find(c => c.src)?.src;
              return (
                <Link key={`${r.kicker}-${k}`} href={r.href || '/products'} className="group relative flex h-[440px] w-[78%] flex-none snap-start flex-col justify-end overflow-hidden rounded-[26px] bg-[#0A1433] p-6 sm:w-auto lg:h-[500px]">
                  {cover && <img {...rs(cover, '(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 290px')} alt={r.title} width={600} height={800} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" style={r.coverPos ? { objectPosition: r.coverPos } : undefined} />}
                  <span className="ap-card-shade absolute inset-0" aria-hidden="true" />
                  <span className="relative text-[12px] font-bold uppercase tracking-[.12em] text-white/85">{r.kicker}</span>
                  <span className="relative mt-2 text-[24px] font-bold leading-[1.12] tracking-[-.02em] text-white">{r.tagline || r.title}</span>
                  <span className="relative mt-4 inline-flex self-start rounded-full bg-white px-4 py-2 text-[14px] font-bold text-[#0A1433] transition-colors group-hover:bg-[#E9EDF7]">{r.link || 'Explore'} <span className="ml-1.5" aria-hidden="true">&rarr;</span></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why brands choose us: the one navy band on the page */}
      <section className="bg-[#0A1433] px-5 py-20 text-white sm:py-28">
        <div className="ap-rv mx-auto grid max-w-[1160px] items-center gap-10 lg:grid-cols-2 lg:gap-[72px]">
          {t['home.why.image'] && <div className="overflow-hidden rounded-[28px]"><img {...rs(t['home.why.image'], '(max-width: 1024px) 100vw, 50vw')} alt="ALL PACK box with gold foil stamping" width={1200} height={800} loading="lazy" className="aspect-[4/3] h-full w-full object-cover lg:aspect-[1/1.05]" /></div>}
          <div>
            <span className="text-[13px] font-bold uppercase tracking-[.14em] text-[#22C3EE]">{t['home.why.kicker']}</span>
            <h2 className="mt-3 text-[32px] leading-[1.06] !text-white sm:text-[44px]">{t['home.why.heading']}</h2>
            <ol className="mt-8">
              {benefits.slice(0, 4).map((b, k) => (
                <li key={`${b.title}-${k}`} className="flex gap-6 border-t border-white/[.12] py-6">
                  <span className="min-w-[52px] text-[34px] font-extrabold leading-none tracking-[-.04em] text-[#22C3EE] sm:text-[40px]">{String(k + 1).padStart(2, '0')}</span>
                  <span><b className="block text-[19px] font-bold text-white sm:text-[21px]">{b.title}</b><span className="mt-1.5 block text-[15px] leading-[1.6] text-[#B8C0D9]">{b.text}</span></span>
                </li>
              ))}
            </ol>
            <Link href="/contact" className="ap-btn mt-4 inline-flex bg-white text-[#0A1433] hover:bg-[#E9EDF7]">{t['home.why.cta']} <span className="ap-go" aria-hidden="true">&rarr;</span></Link>
          </div>
        </div>
      </section>

      {/* Product grid (owner pick A, Dec 2026, Printful-style): navy card + photo tiles, each opening its Products section. Replaced the warehouse banner. */}
      {tiles.length > 0 && <section className="bg-white px-5 py-16 sm:py-24">
        <div className="ap-rv mx-auto flex max-w-[1160px] flex-col gap-3 sm:gap-4 lg:grid lg:grid-cols-4 lg:gap-5">
          <div className="col-span-2 flex flex-col justify-between gap-5 rounded-[18px] bg-[#0A1433] p-6 text-white sm:gap-7 sm:p-10 lg:aspect-[2.035/1] lg:gap-4 lg:p-10">
            <div>
              {t['home.grid.kicker'] && <span className="mb-3 block text-[12px] font-bold uppercase tracking-[.16em] text-[#22C3EE]">{t['home.grid.kicker']}</span>}
              <h2 className="max-w-[480px] text-[28px] leading-[1.1] !text-white sm:text-[40px]">{t['home.grid.title']}</h2>
              {t['home.grid.text'] && <p className="mt-3 max-w-[440px] text-[15px] leading-[1.55] text-[#B9C0D8] hidden sm:block sm:text-[16px] lg:hidden">{t['home.grid.text']}</p>}
            </div>
            <Link href="/products" className="ap-btn ap-white self-start">{t['home.grid.cta']} <span className="ap-go" aria-hidden="true">&rarr;</span></Link>
          </div>
          {/* Phones and tablets: one swipeable row; computers: tiles join the 4-column grid (lg:contents) */}
          <div className="ap-swipe -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 scroll-px-5 sm:gap-4 lg:contents">
          {tiles.map(x => (
            <Link key={x.name + x.link} href={x.link || '/products'} className="group relative block aspect-square w-[64vw] max-w-[300px] flex-none snap-start overflow-hidden rounded-[18px] bg-[#F5EFE4] sm:w-[38vw] lg:w-auto lg:max-w-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1433]">
              <img {...rs(x.image, '(max-width: 640px) 64vw, (max-width: 1024px) 38vw, 290px')} alt={`ALL PACK ${x.name.toLowerCase()}`} width={600} height={600} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span className="absolute bottom-2.5 left-2.5 rounded-[10px] bg-white px-2.5 py-1.5 text-[13px] font-semibold text-[#0A1433] shadow-[0_1px_2px_rgba(10,20,51,.06)] sm:bottom-3.5 sm:left-3.5 sm:px-3.5 sm:py-2 sm:text-[15px]">{x.name}</span>
            </Link>
          ))}
          </div>
        </div>
      </section>}

      {/* How it works: four steps on a line */}
      <section className="ap-defer bg-[#0A1433] px-5 py-20 text-white sm:py-28">
        <div className="ap-rv mx-auto max-w-[1160px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div><span className="text-[13px] font-bold uppercase tracking-[.14em] text-[#22C3EE]">{t['home.how.kicker']}</span><h2 className="mt-3 max-w-[560px] text-[32px] leading-[1.05] !text-white sm:text-[46px]">{t['home.how.title']}</h2></div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="ap-btn bg-white text-[#0A1433] hover:bg-[#E9EDF7]">{t['home.how.quote']} <span className="ap-go" aria-hidden="true">&rarr;</span></Link>
              <Link href="/how-it-works" className="ap-btn ap-ghost-light">{t['home.how.cta']}</Link>
            </div>
          </div>
          <ol className="mt-14 grid gap-10 border-t border-white/[.16] sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {(['1', '2', '3', '4'] as const).map(n => (
              <li key={n} className="relative pt-8 lg:pr-8">
                <span className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-[#22C3EE]" aria-hidden="true" />
                <span className="text-[13px] font-extrabold tracking-[.1em] text-[#22C3EE]">STEP 0{n}</span>
                <h3 className="mt-3 text-[21px] leading-tight !tracking-[-.01em] !text-white">{t[`home.how.s${n}.title`]}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#B8C0D9]">{t[`home.how.s${n}.text`]}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ: heading and help card on the left, questions on the right */}
      <section className="bg-white px-5 py-20 sm:py-28">
        <div className="ap-rv mx-auto grid max-w-[1160px] gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <span className="ap-kicker">{t['home.faq.kicker']}</span>
            <h2 className="mt-3 text-[32px] leading-[1.04] sm:text-[46px]">{t['home.faq.title']}</h2>
            {t['home.faq.text'] && <p className="mt-4 max-w-[400px] text-[16px] leading-[1.6] text-[#5C6070]">{t['home.faq.text']}</p>}
            <AskButton label={t['home.faq.ask']} sub={t['home.faq.askText']} />
          </div>
          <FaqAccordion faqs={homeFaqs} />
        </div>
      </section>

      {/* Closing CTA: navy banner, foil photo fading in from the right (owner picked sample D, Dec 2026) */}
      <section className="ap-stone px-4 py-16 sm:px-5 sm:py-24">
        <div className="ap-rv ap-cta relative mx-auto max-w-[1160px] overflow-hidden rounded-[28px] bg-[#0E1528] text-white sm:rounded-[34px]">
          {t['home.cta.photo'] && <img {...rs(t['home.cta.photo'], '(max-width: 640px) 320px, (max-width: 1024px) 100vw, 55vw')} alt="ALL PACK navy, black and cream rigid gift boxes with gold foil logos" width={1200} height={800} loading="lazy" className="ap-cta-img" />}
          <div className="relative flex flex-col gap-5 px-7 pb-10 pt-[260px] sm:px-14 sm:pb-14 sm:pt-[340px] lg:min-h-[600px] lg:max-w-[640px] lg:justify-center lg:px-20 lg:py-20">
            {t['home.cta.kicker'] && <span className="text-[12px] font-bold uppercase tracking-[.14em] text-[#D9B26A] sm:text-[13px]">{t['home.cta.kicker']}</span>}
            <h2 className="max-w-[560px] text-[46px] leading-[.98] tracking-[-.035em] !text-white sm:text-[64px] lg:text-[76px]">{t['home.cta.title']}</h2>
            <p className="max-w-[460px] text-[17px] leading-[1.6] text-[#C3C8D6] sm:text-[19px]">{t['home.cta.text']}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/contact" className="ap-btn ap-white">Get a quote <span aria-hidden="true">&rarr;</span></Link>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-ghost-light">Chat on WhatsApp</a>}
            </div>
            {[t['home.cta.step1'], t['home.cta.step2'], t['home.cta.step3']].some(Boolean) && (
              <ol className="mt-6 flex flex-wrap gap-x-9 gap-y-2 border-t border-white/[.18] pt-6 text-[14px] text-[#C3C8D6]">
                {[t['home.cta.step1'], t['home.cta.step2'], t['home.cta.step3']].filter(Boolean).map((step, i) => (
                  <li key={i}><b className="mr-1.5 font-bold text-white">{String(i + 1).padStart(2, '0')}</b>{step}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}


/** Line icons for the trust panel: navy outline with a cyan accent. */
function TrustIcon({ n }: { n: '1' | '2' | '3' | '4' }) {
  const c = { fill: 'none', stroke: '#0A208C', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5 lg:h-7 lg:w-7" aria-hidden="true">
      {n === '1' && (<><path d="M24 6l14 6v10c0 9-6 16.5-14 20-8-3.5-14-11-14-20V12z" fill="#CFF3FC" stroke="none" transform="translate(3 3) scale(.88)" /><path d="M24 5l15 6.5v10.5c0 9.5-6.4 17.4-15 21-8.6-3.6-15-11.5-15-21V11.5z" {...c} /><path d="M17 24.5l5 5 9.5-10" {...c} /></>)}
      {n === '2' && (<><circle cx="24" cy="20" r="11" fill="#CFF3FC" /><circle cx="24" cy="20" r="12" {...c} /><path d="M18.5 30l-3.5 13 9-5 9 5-3.5-13" {...c} /><path d="M19.5 20l3 3 6-6" {...c} /></>)}
      {n === '4' && (<><rect x="11" y="6" width="26" height="36" rx="4" {...c} fill="#CFF3FC" /><path d="M17 16h14M17 23h14M17 30h8" {...c} /></>)}
      {n === '3' && (<><path d="M12 27v-4a12 12 0 0124 0v4" {...c} /><rect x="9" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><rect x="32" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><path d="M35.5 36c0 3.5-3 5.5-7.5 5.5h-3" {...c} /></>)}
    </svg>
  );
}

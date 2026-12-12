/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { preload } from 'react-dom';
import { getSite, pageMeta } from '@/lib/site';
import { HeroSlider, CapabilityTabs } from '@/components/ap/HomeClient';
import { FaqAccordion } from '@/components/FaqAccordion';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('home', '/'); }

export default async function Home() {
  const { clients, links, copy, heroSlides: allSlides, homeFaqs, printRows: PRINT_ROWS, benefits } = await getSite();
  const t = copy;
  const HERO_SLIDES = allSlides.filter(s => !s.hidden && s.image);
  const heroSeconds = Math.min(60, Math.max(2, Number.parseFloat(t['home.hero.seconds']) || 6));
  const logos = clients.filter(c => c.logo);
  const showClients = t['clients.show']?.trim().toLowerCase() === 'yes' && logos.length > 0;
  const wa = links.whatsappLink();
  if (HERO_SLIDES[0]) preload(HERO_SLIDES[0].image, { as: 'image', fetchPriority: 'high', ...(HERO_SLIDES[0].srcSet ? { imageSrcSet: HERO_SLIDES[0].srcSet, imageSizes: '(max-width: 1024px) 100vw, 800px' } : {}) });
  return (
    <main className="ap">
      {HERO_SLIDES.length > 0 && <HeroSlider slides={HERO_SLIDES} seconds={heroSeconds} chip={{ title: t['home.hero.chip.title'], text: t['home.hero.chip.text'] }} />}

      {/* Client logos (hidden unless clients.show = yes) */}
      {showClients && <section className="border-y border-[#E8E6E1] bg-white px-5 py-8">
        <div className="mx-auto flex max-w-[1392px] items-center gap-8">
          <div className="hidden shrink-0 border-r border-[#DEDBD4] pr-8 sm:block">
            <p className="text-[15px] font-bold">{t['home.clients.title'].replace('{n}', String(logos.length))}</p>
            <p className="text-[13px] text-[#5C6272]">{t['home.clients.text']}</p>
          </div>
          <div className="ap-loopwrap ap-fade min-w-0 flex-1 overflow-hidden">
            <div className="ap-loop items-center gap-14" style={{ animationDuration: '45s' }}>
              {[...logos, ...logos].map((c, i) => <img key={i} src={c.logo} alt={i < logos.length ? c.name : ''} width={130} height={44} loading="lazy" className="ap-mono h-11 w-auto max-w-[130px] shrink-0 object-contain" />)}
            </div>
          </div>
        </div>
      </section>}

      {/* Trust panel */}
      <section className="bg-white px-5 py-16 sm:py-20">
        <div className="ap-rv mx-auto grid max-w-[1160px] gap-6 rounded-[20px] bg-[#F7F7F5] px-5 py-7 sm:grid-cols-3 sm:gap-6 sm:px-10 sm:py-14">
          {(['1', '2', '3'] as const).map(n => (
            <div key={n} className="grid grid-cols-[44px_1fr] items-start gap-x-4 text-left sm:flex sm:flex-col sm:items-center sm:text-center">
              <TrustIcon n={n} />
              <h3 className="text-[17px] !font-bold !tracking-[-.01em] sm:mt-5 sm:text-[18px]">{t[`home.trust.${n}.title`]}</h3>
              <p className="col-start-2 mt-1 max-w-[300px] text-[14px] leading-[1.55] text-[#4A4D55] sm:mt-2 sm:text-[15px]">{t[`home.trust.${n}.text`]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we make */}
      <section className="ap-stone px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px]">
          <div className="ap-rv mx-auto mb-10 max-w-[820px] text-center"><span className="ap-kicker">{t['home.print.kicker']}</span><h2 className="mt-3 text-[32px] leading-[1.03] sm:text-[40px]">{t['home.print.title']}</h2><p className="mx-auto mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#4A4D55] sm:text-[16px]">{t['home.print.text']}</p></div>
          <CapabilityTabs rows={PRINT_ROWS} />
        </div>
      </section>

      {/* Why brands choose us: alternating picture rows */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px]">
          <div className="ap-rv mx-auto mb-14 max-w-[720px] text-center sm:mb-16"><h2 className="text-[30px] leading-[1.1] sm:text-[40px]">{t['home.why.title']}</h2><p className="mt-4 text-[16px] leading-[1.6] text-[#4A4D55] sm:text-[18px]">{t['home.why.text']}</p></div>
          <div className="flex flex-col gap-16 sm:gap-24">
            {benefits.map((b, bi) => (
              <div key={`${b.title}-${bi}`} className="ap-rv grid items-center gap-8 md:grid-cols-2 md:gap-14">
                {b.image && <div className={`overflow-hidden rounded-[16px] bg-[#F7F7F5] ${bi % 2 ? 'md:order-2' : ''}`}><img src={b.image} alt={`ALL PACK: ${b.kicker || b.title}`} width={960} height={640} loading="lazy" className="aspect-[3/2] h-full w-full object-cover" /></div>}
                <div className="max-w-[480px]">
                  {b.kicker && <span className="ap-kicker">{b.kicker}</span>}
                  <h3 className={`${b.kicker ? 'mt-3 ' : ''}text-[24px] leading-[1.2] sm:text-[30px]`}>{b.title}</h3>
                  <p className="mt-4 text-[16px] leading-[1.7] text-[#4A4D55] sm:text-[17px]">{b.text}</p>
                  {b.chips && <div className="mt-5 flex flex-wrap gap-2">{b.chips.split(',').map(x => x.trim()).filter(Boolean).map(x => <span key={x} className="rounded-full border border-[#E2DFD8] bg-white px-3.5 py-1.5 text-[13px] font-semibold">{x}</span>)}</div>}
                  {b.points && (
                    <ul className="mt-6 flex flex-col gap-3">
                      {b.points.split('\n').map(x => x.trim()).filter(Boolean).map(x => (
                        <li key={x} className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#24262C] sm:text-[16px]">
                          <Tick />{x}
                        </li>
                      ))}
                    </ul>
                  )}
                  {b.cta && <Link href={b.href || '/contact'} className={`ap-btn mt-7 inline-flex ${bi % 2 ? 'ap-ghost' : 'ap-dark'}`}>{b.cta} <span className="ap-go">›</span></Link>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warehouse banner: from sample to scale */}
      {t['home.scale.title'] && (
        <section className="bg-white px-5 pb-20 sm:pb-24">
          <div className="ap-rv relative mx-auto max-w-[1160px] overflow-hidden rounded-[20px] bg-[#0B0D12]">
            <img src={t['home.scale.image']} alt="ALL PACK warehouse with packed orders ready to ship" width={1600} height={600} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="relative p-4 sm:p-10 md:py-14">
              <div className="max-w-[440px] rounded-[16px] bg-white p-7 sm:p-9">
                <span className="ap-kicker">{t['home.scale.kicker']}</span>
                <h2 className="mt-3 text-[26px] leading-[1.15] sm:text-[30px]">{t['home.scale.title']}</h2>
                <ul className="mt-5 flex flex-col gap-3">
                  {(t['home.scale.points'] || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => <li key={x} className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#24262C]"><Tick />{x}</li>)}
                </ul>
                {t['home.scale.badges'] && <div className="mt-5 flex flex-wrap gap-2">{t['home.scale.badges'].split(',').map(x => x.trim()).filter(Boolean).map(x => <span key={x} className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DFD8] px-3 py-1.5 text-[12px] font-bold uppercase tracking-[.04em]"><span className="text-[#16A34A]" aria-hidden="true">✓</span>{x}</span>)}</div>}
                <Link href="/contact" className="ap-btn ap-dark mt-7 inline-flex">{t['home.scale.cta']} <span className="ap-go">›</span></Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* How it works: photo step cards (owner picked sample A2, Dec 2026) */}
      <section className="ap-defer ap-stone px-5 py-20 sm:py-28">
        <div className="ap-rv mx-auto max-w-[1160px]">
          <div className="grid items-end gap-8 md:grid-cols-[1.2fr_1fr] md:gap-12">
            <div><span className="ap-kicker">{t['home.how.kicker']}</span><h2 className="mt-3 text-[34px] leading-[1.05] sm:text-[46px]">{t['home.how.title']}</h2></div>
            <div>
              <p className="max-w-[440px] text-[17px] leading-[1.6] text-[#4A4D55]">{t['home.how.text']}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contact" className="ap-btn ap-dark">{t['home.how.quote']} <span className="ap-go">›</span></Link>
                <Link href="/how-it-works" className="ap-btn ap-ghost">{t['home.how.cta']}</Link>
              </div>
            </div>
          </div>
          <div className="mt-12 hidden grid-cols-4 gap-5 lg:grid" aria-hidden="true">{['1', '2', '3', '4'].map(n => <span key={n} className="h-[3px] rounded-full bg-[#0A208C]" />)}</div>
          <ol className="ap-swipe -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:mt-5 lg:grid-cols-4">
            {(['1', '2', '3', '4'] as const).map((n, i) => (
              <li key={n} className="flex w-[80%] flex-none snap-start flex-col overflow-hidden rounded-[22px] border border-[#E8E6E1] bg-white sm:w-auto">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EEE4] sm:aspect-[4/3.4]">
                  <img src={t[`home.how.s${n}.image`]} alt="" width={480} height={408} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold tracking-[.1em]">STEP 0{n}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2.5"><StepIcon i={i} /><h3 className="text-[20px] leading-tight !tracking-[-.01em]">{t[`home.how.s${n}.title`]}</h3></div>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#4A4D55]">{t[`home.how.s${n}.text`]}</p>
                  {t[`home.how.s${n}.note`] && <p className="mt-auto flex items-center gap-2 pt-5 text-[13px] font-semibold text-[#0A208C]"><span className="h-1.5 w-1.5 rounded-full bg-[#22C3EE]" aria-hidden="true" />{t[`home.how.s${n}.note`]}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[860px]">
          <div className="mb-10 text-center"><span className="ap-kicker">{t['home.faq.kicker']}</span><h2 className="mt-2.5 text-[32px] leading-none sm:text-[38px]">{t['home.faq.title']}</h2></div>
          <FaqAccordion faqs={homeFaqs} />
        </div>
      </section>

      {/* Closing CTA: navy banner, foil photo fading in from the right (owner picked sample D, Dec 2026) */}
      <section className="ap-stone px-4 py-16 sm:px-5 sm:py-24">
        <div className="ap-rv ap-cta relative mx-auto max-w-[1160px] overflow-hidden rounded-[28px] bg-[#0E1528] text-white sm:rounded-[34px]">
          {t['home.cta.photo'] && <img src={t['home.cta.photo']} alt="Navy box with gold foil stamping by ALL PACK" width={1200} height={800} loading="lazy" className="ap-cta-img" />}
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

const STEP_ICONS = [
  'M4 6h16v10H8l-4 4z',
  'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  'M5 12l4 4 10-10',
  'M3 7h11v9H3zM14 10h4l3 3v3h-7zM5.4 18a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M15.4 18a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0',
];
function StepIcon({ i }: { i: number }) {
  return <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="#0A208C" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={STEP_ICONS[i]} /></svg>;
}

/** Line icons for the trust panel: navy outline with a cyan accent. */
function TrustIcon({ n }: { n: '1' | '2' | '3' }) {
  const c = { fill: 'none', stroke: '#0A208C', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" className="row-span-2 h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
      {n === '1' && (<><path d="M24 6l14 6v10c0 9-6 16.5-14 20-8-3.5-14-11-14-20V12z" fill="#CFF3FC" stroke="none" transform="translate(3 3) scale(.88)" /><path d="M24 5l15 6.5v10.5c0 9.5-6.4 17.4-15 21-8.6-3.6-15-11.5-15-21V11.5z" {...c} /><path d="M17 24.5l5 5 9.5-10" {...c} /></>)}
      {n === '2' && (<><circle cx="24" cy="20" r="11" fill="#CFF3FC" /><circle cx="24" cy="20" r="12" {...c} /><path d="M18.5 30l-3.5 13 9-5 9 5-3.5-13" {...c} /><path d="M19.5 20l3 3 6-6" {...c} /></>)}
      {n === '3' && (<><path d="M12 27v-4a12 12 0 0124 0v4" {...c} /><rect x="9" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><rect x="32" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><path d="M35.5 36c0 3.5-3 5.5-7.5 5.5h-3" {...c} /></>)}
    </svg>
  );
}

function Tick() {
  return <svg viewBox="0 0 20 20" className="mt-[2px] h-5 w-5 flex-none" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#E8F8FD" /><path d="M6 10.4l2.6 2.6L14 7.6" fill="none" stroke="#0A208C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

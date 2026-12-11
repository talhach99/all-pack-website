/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { preload } from 'react-dom';
import { getSite, pageMeta } from '@/lib/site';
import { HeroSlider, CapabilityTabs } from '@/components/ap/HomeClient';
import { FaqAccordion } from '@/components/FaqAccordion';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('home', '/'); }

export default async function Home() {
  const { clients, links, copy, heroSlides: allSlides, homeFaqs, printRows: PRINT_ROWS, benefits, articles } = await getSite();
  const guides = articles.filter(a => !/Lahore|Pakistan/i.test(a.title)).sort((x, y) => (y.publishedAt > x.publishedAt ? 1 : -1)).slice(0, 4);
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
        <div className="ap-rv mx-auto grid max-w-[1160px] gap-10 rounded-[20px] bg-[#F7F7F5] px-6 py-12 sm:grid-cols-3 sm:gap-6 sm:px-10 sm:py-14">
          {(['1', '2', '3'] as const).map(n => (
            <div key={n} className="flex flex-col items-center text-center">
              <TrustIcon n={n} />
              <h3 className="mt-5 text-[18px] !font-bold !tracking-[-.01em]">{t[`home.trust.${n}.title`]}</h3>
              <p className="mt-2 max-w-[300px] text-[15px] leading-[1.6] text-[#4A4D55]">{t[`home.trust.${n}.text`]}</p>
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

      {/* How it works */}
      <section className="ap-defer ap-stone px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[1200px]">
          <div className="mx-auto mb-14 max-w-[640px] text-center"><span className="ap-kicker">{t['home.how.kicker']}</span><h2 className="mt-3 text-[32px] leading-[1.05] sm:text-[38px]">{t['home.how.title']}</h2><p className="mt-4 text-[17px] leading-[1.6] text-[#5C6272]">{t['home.how.text']}</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard n="01" title={t['home.how.s1.title']} text={t['home.how.s1.text']} bg="#EFEDE8">
              <div className="ap-img max-w-[85%] self-start rounded-[14px_14px_14px_4px] bg-white px-3 py-2.5 text-[12px] leading-[1.45] shadow">Hi! We need 2,000 mailer boxes, 10 × 8 × 4 in, for a launch next month.</div>
              <div className="max-w-[80%] self-end rounded-[14px_14px_4px_14px] bg-[#2B43F0] px-3 py-2.5 text-[12px] leading-[1.45] text-white">Great, sending options and pricing today.</div>
            </StepCard>
            <StepCard n="02" title={t['home.how.s2.title']} text={t['home.how.s2.text']} bg="#F1EFEB">
              <div className="ap-img flex w-full flex-col gap-2 rounded-[14px] bg-white px-4 py-3.5 text-[12px] shadow">
                <div className="flex justify-between font-bold"><span>Quote #1042</span><span className="text-[#2B43F0]">Itemized</span></div>
                <div className="flex justify-between text-[#5C6272]"><span>Mailer box, E-flute</span><span>2,000</span></div>
                <div className="flex justify-between text-[#5C6272]"><span>Matte lamination</span><span>✓</span></div>
                <div className="h-px bg-[#EEECE8]" /><div className="flex justify-between font-bold"><span>Unit price</span><span>Quoted</span></div>
              </div>
            </StepCard>
            <StepCard n="03" title={t['home.how.s3.title']} text={t['home.how.s3.text']} bg="#F3EEE6">
              <div className="relative h-full w-full"><img src={t['home.how.s3.image']} alt="A proof approved by an ALL PACK customer" width={400} height={300} loading="lazy" className="ap-img h-full w-full rounded-xl object-cover" /><span className="absolute right-2 top-2 rotate-[4deg] rounded-full bg-[#16A34A] px-3 py-1.5 text-[12px] font-bold text-white">Approved ✓</span></div>
            </StepCard>
            <StepCard n="04" title={t['home.how.s4.title']} text={t['home.how.s4.text']} bg="#0A208C">
              <div className="ap-img flex w-full flex-col gap-2.5 rounded-[14px] bg-white px-4 py-3.5 text-[12px]">
                <div className="flex justify-between font-bold"><span>Order #1042</span><span className="text-[#16A34A]">Delivered</span></div>
                <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#2B43F0]" /><span className="h-[3px] flex-1 rounded bg-[#2B43F0]" /><span className="h-2.5 w-2.5 rounded-full bg-[#2B43F0]" /><span className="h-[3px] flex-1 rounded bg-[#2B43F0]" /><span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /></div>
                <div className="flex justify-between text-[11px] text-[#5C6272]"><span>Printed</span><span>Shipped</span><span>At your door</span></div>
              </div>
            </StepCard>
          </div>
          <div className="mt-10 text-center"><Link href="/how-it-works" className="ap-btn ap-dark">{t['home.how.cta']} <span className="ap-go">›</span></Link></div>
        </div>
      </section>

      {/* Guides */}
      {guides.length > 0 && (
        <section className="ap-stone px-5 py-20 sm:py-24">
          <div className="mx-auto max-w-[1160px]">
            <div className="ap-rv mx-auto mb-12 max-w-[760px] text-center"><h2 className="text-[30px] leading-[1.1] sm:text-[40px]">{t['home.guides.title']}</h2><p className="mt-4 text-[16px] leading-[1.6] text-[#4A4D55] sm:text-[18px]">{t['home.guides.text']}</p></div>
            <div className={`mx-auto grid gap-5 sm:grid-cols-2 ${guides.length >= 4 ? 'lg:grid-cols-4' : guides.length === 3 ? 'lg:grid-cols-3' : 'max-w-[760px]'}`}>
              {guides.map(g => (
                <Link key={g.slug} href={`/blog/${g.slug}`} className="ap-rv group flex flex-col overflow-hidden rounded-[14px] border border-[#E8E6E1] bg-white transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(20,20,30,.35)]">
                  <div className="aspect-[4/3] overflow-hidden bg-[#F7F7F5]"><img src={g.hero.src} alt={g.hero.alt} width={600} height={450} loading="lazy" className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${g.hero.cover ? 'object-cover' : 'object-contain p-6'}`} /></div>
                  <div className="flex flex-1 flex-col gap-2 p-5"><h3 className="text-[17px] leading-[1.3] !font-bold !tracking-[-.01em]">{g.title}</h3><p className="line-clamp-3 text-[15px] leading-[1.6] text-[#4A4D55]">{g.excerpt}</p></div>
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center"><Link href="/blog" className="ap-btn ap-ghost">All guides</Link></div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[860px]">
          <div className="mb-10 text-center"><span className="ap-kicker">{t['home.faq.kicker']}</span><h2 className="mt-2.5 text-[32px] leading-none sm:text-[38px]">{t['home.faq.title']}</h2></div>
          <FaqAccordion faqs={homeFaqs} />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="ap-stone px-4 py-16 sm:px-5 sm:py-24">
        <div className="ap-rv mx-auto grid max-w-[1160px] overflow-hidden rounded-[28px] bg-[#0B0D12] text-white sm:rounded-[34px] lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 p-8 sm:p-14 lg:p-20">
            <h2 className="text-[40px] leading-[1.02] !text-white sm:text-[40px]">{t['home.cta.title']}</h2>
            <p className="max-w-[460px] text-[17px] leading-[1.6] text-[#B9BCC6] sm:text-[16px]">{t['home.cta.text']}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/contact" className="ap-btn ap-white">Get a quote</Link>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-ghost-light">Chat on WhatsApp</a>}
            </div>
          </div>
          {t['home.cta.image'] && <div className="relative h-[280px] sm:h-[380px] lg:h-auto"><img src={t['home.cta.image']} alt="ALL PACK printed packaging" width={900} height={620} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /></div>}
        </div>
      </section>
    </main>
  );
}

function StepCard({ n, title, text, bg, children }: { n: string; title: string; text: string; bg: string; children: React.ReactNode }) {
  return (
    <div className="ap-card ap-lift flex flex-col overflow-hidden rounded-[20px] bg-white">
      <div className="flex h-[200px] flex-col justify-center gap-2 p-5" style={{ background: bg }}>{children}</div>
      <div className="flex flex-col gap-2 p-6"><span className="text-[13px] font-bold text-[#2B43F0]">STEP {n}</span><h3 className="text-[20px]">{title}</h3><p className="text-[14px] leading-[1.6] text-[#5C6272]">{text}</p></div>
    </div>
  );
}

/** Line icons for the trust panel: navy outline with a cyan accent. */
function TrustIcon({ n }: { n: '1' | '2' | '3' }) {
  const c = { fill: 'none', stroke: '#0A208C', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
      {n === '1' && (<><path d="M24 6l14 6v10c0 9-6 16.5-14 20-8-3.5-14-11-14-20V12z" fill="#CFF3FC" stroke="none" transform="translate(3 3) scale(.88)" /><path d="M24 5l15 6.5v10.5c0 9.5-6.4 17.4-15 21-8.6-3.6-15-11.5-15-21V11.5z" {...c} /><path d="M17 24.5l5 5 9.5-10" {...c} /></>)}
      {n === '2' && (<><circle cx="24" cy="20" r="11" fill="#CFF3FC" /><circle cx="24" cy="20" r="12" {...c} /><path d="M18.5 30l-3.5 13 9-5 9 5-3.5-13" {...c} /><path d="M19.5 20l3 3 6-6" {...c} /></>)}
      {n === '3' && (<><path d="M12 27v-4a12 12 0 0124 0v4" {...c} /><rect x="9" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><rect x="32" y="25" width="7" height="11" rx="3" {...c} fill="#CFF3FC" /><path d="M35.5 36c0 3.5-3 5.5-7.5 5.5h-3" {...c} /></>)}
    </svg>
  );
}

function Tick() {
  return <svg viewBox="0 0 20 20" className="mt-[2px] h-5 w-5 flex-none" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#E8F8FD" /><path d="M6 10.4l2.6 2.6L14 7.6" fill="none" stroke="#0A208C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

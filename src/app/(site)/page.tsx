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
  const wa = links.whatsappLink();
  if (HERO_SLIDES[0]) preload(HERO_SLIDES[0].image, { as: 'image', fetchPriority: 'high', ...(HERO_SLIDES[0].srcSet ? { imageSrcSet: HERO_SLIDES[0].srcSet, imageSizes: '(max-width: 1024px) 100vw, 800px' } : {}) });
  return (
    <main className="ap">
      {HERO_SLIDES.length > 0 && <HeroSlider slides={HERO_SLIDES} seconds={heroSeconds} chip={{ title: t['home.hero.chip.title'], text: t['home.hero.chip.text'] }} />}

      {/* Client logos */}
      <section className="border-y border-[#E7E2D8] bg-white px-5 py-8">
        <div className="mx-auto flex max-w-[1392px] items-center gap-8">
          <div className="hidden shrink-0 border-r border-[#DDD6C8] pr-8 sm:block">
            <p className="text-[15px] font-extrabold">{t['home.clients.title'].replace('{n}', String(logos.length))}</p>
            <p className="text-[13px] text-[#5C6272]">{t['home.clients.text']}</p>
          </div>
          <div className="ap-loopwrap ap-fade min-w-0 flex-1 overflow-hidden">
            <div className="ap-loop items-center gap-14" style={{ animationDuration: '45s' }}>
              {[...logos, ...logos].map((c, i) => <img key={i} src={c.logo} alt={i < logos.length ? c.name : ''} width={130} height={44} loading="lazy" className="ap-mono h-11 w-auto max-w-[130px] shrink-0 object-contain" />)}
            </div>
          </div>
        </div>
      </section>

      {/* What we make */}
      <section className="ap-stone px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="ap-rv mx-auto mb-10 max-w-[820px] text-center"><span className="ap-kicker">{t['home.print.kicker']}</span><h2 className="mt-3 text-[32px] leading-[1.03] sm:text-[46px]">{t['home.print.title']}</h2><p className="mx-auto mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#5C574C] sm:text-[16px]">{t['home.print.text']}</p></div>
          <CapabilityTabs rows={PRINT_ROWS} />
        </div>
      </section>

      {/* Why brands choose us */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[1280px]">
          <div className="mx-auto mb-14 max-w-[720px] text-center"><h2 className="text-[32px] leading-[1.03] sm:text-[46px]">{t['home.why.title']}</h2><p className="mt-4 text-[17px] leading-[1.6] text-[#5C574C] sm:text-[16px]">{t['home.why.text']}</p></div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {benefits.map((b, bi) => (
              <div key={`${b.title}-${bi}`} className="border-t-2 border-[#0B0D12] pt-6"><h3 className="text-[22px]">{b.title}</h3><p className="mt-2.5 text-[16px] leading-[1.6] text-[#5C6272]">{b.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="ap-defer ap-stone px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[1200px]">
          <div className="mx-auto mb-14 max-w-[640px] text-center"><span className="ap-kicker">{t['home.how.kicker']}</span><h2 className="mt-3 text-[32px] leading-[1.05] sm:text-[42px]">{t['home.how.title']}</h2><p className="mt-4 text-[17px] leading-[1.6] text-[#5C6272]">{t['home.how.text']}</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard n="01" title={t['home.how.s1.title']} text={t['home.how.s1.text']} bg="#EAE5DA">
              <div className="ap-img max-w-[85%] self-start rounded-[14px_14px_14px_4px] bg-white px-3 py-2.5 text-[12px] leading-[1.45] shadow">Hi! We need 2,000 mailer boxes, 10 × 8 × 4 in, for a launch next month.</div>
              <div className="max-w-[80%] self-end rounded-[14px_14px_4px_14px] bg-[#2B43F0] px-3 py-2.5 text-[12px] leading-[1.45] text-white">Great, sending options and pricing today.</div>
            </StepCard>
            <StepCard n="02" title={t['home.how.s2.title']} text={t['home.how.s2.text']} bg="#EEE9DF">
              <div className="ap-img flex w-full flex-col gap-2 rounded-[14px] bg-white px-4 py-3.5 text-[12px] shadow">
                <div className="flex justify-between font-extrabold"><span>Quote #1042</span><span className="text-[#2B43F0]">Itemized</span></div>
                <div className="flex justify-between text-[#5C6272]"><span>Mailer box, E-flute</span><span>2,000</span></div>
                <div className="flex justify-between text-[#5C6272]"><span>Matte lamination</span><span>✓</span></div>
                <div className="h-px bg-[#ECE7DD]" /><div className="flex justify-between font-extrabold"><span>Unit price</span><span>Quoted</span></div>
              </div>
            </StepCard>
            <StepCard n="03" title={t['home.how.s3.title']} text={t['home.how.s3.text']} bg="#F3EEE6">
              <div className="relative h-full w-full"><img src={t['home.how.s3.image']} alt="A proof approved by an ALL PACK customer" width={400} height={300} loading="lazy" className="ap-img h-full w-full rounded-xl object-cover" /><span className="absolute right-2 top-2 rotate-[4deg] rounded-full bg-[#16A34A] px-3 py-1.5 text-[12px] font-extrabold text-white">Approved ✓</span></div>
            </StepCard>
            <StepCard n="04" title={t['home.how.s4.title']} text={t['home.how.s4.text']} bg="#0A208C">
              <div className="ap-img flex w-full flex-col gap-2.5 rounded-[14px] bg-white px-4 py-3.5 text-[12px]">
                <div className="flex justify-between font-extrabold"><span>Order #1042</span><span className="text-[#16A34A]">Delivered</span></div>
                <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#2B43F0]" /><span className="h-[3px] flex-1 rounded bg-[#2B43F0]" /><span className="h-2.5 w-2.5 rounded-full bg-[#2B43F0]" /><span className="h-[3px] flex-1 rounded bg-[#2B43F0]" /><span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /></div>
                <div className="flex justify-between text-[11px] text-[#5C6272]"><span>Printed</span><span>Shipped</span><span>At your door</span></div>
              </div>
            </StepCard>
          </div>
          <div className="mt-10 text-center"><Link href="/how-it-works" className="ap-btn ap-dark">{t['home.how.cta']} <span className="ap-go">›</span></Link></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[860px]">
          <div className="mb-10 text-center"><span className="ap-kicker">{t['home.faq.kicker']}</span><h2 className="mt-2.5 text-[32px] leading-none sm:text-[42px]">{t['home.faq.title']}</h2></div>
          <FaqAccordion faqs={homeFaqs} />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="ap-stone px-4 py-16 sm:px-5 sm:py-24">
        <div className="ap-rv mx-auto grid max-w-[1280px] overflow-hidden rounded-[28px] bg-[#0B0D12] text-white sm:rounded-[34px] lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 p-8 sm:p-14 lg:p-20">
            <h2 className="text-[40px] leading-[1.02] !text-white sm:text-[46px]">{t['home.cta.title']}</h2>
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
      <div className="flex flex-col gap-2 p-6"><span className="text-[13px] font-extrabold text-[#2B43F0]">STEP {n}</span><h3 className="text-[20px]">{title}</h3><p className="text-[14px] leading-[1.6] text-[#5C6272]">{text}</p></div>
    </div>
  );
}

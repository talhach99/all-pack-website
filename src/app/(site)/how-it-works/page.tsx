/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite, pageMeta } from '@/lib/site';
import { ORDERING, STEPS as DEFAULT_STEPS } from '@/data/home';
import { PhotoBanner, heroTitle } from '@/components/PageHero';
import { FaqAccordion } from '@/components/FaqAccordion';
import { StartTabs, type StartTab } from '@/components/ap/StartTabs';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('how', '/how-it-works'); }

/** How it works (owner pick sample C, Dec 2026): timeline band under the banner → four checkpoints → starting-point tabs → ordering details → FAQ → closing banner. */
export default async function HowItWorksPage() {
  const { links, steps: STEPS, howFaqs: HOW_FAQ, copy: t } = await getSite();
  const wa = links.whatsappLink();
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HOW_FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const points = [1, 2, 3, 4, 5].map(i => ({ when: t[`how.tl.${i}.when`], title: t[`how.tl.${i}.title`], text: t[`how.tl.${i}.text`] })).filter(p => p.title);
  const stepText = (s: (typeof STEPS)[number]) => s.text || DEFAULT_STEPS.find(d => d.n === s.n && d.title === s.title)?.text || s.get.join(', ');
  const tabs: StartTab[] = [1, 2, 3, 4].map(i => ({
    tab: t[`how.start.${i}.tab`], title: t[`how.start.${i}.title`], text: t[`how.start.${i}.text`],
    points: [1, 2, 3].map(j => t[`how.start.${i}.p${j}`]).filter(Boolean), image: t[`how.start.${i}.image`], button: t[`how.start.${i}.button`], link: t[`how.start.${i}.link`],
  })).filter(x => x.tab && x.title);

  // Day-by-day timeline: its own band under the banner (owner, 21 Dec 2026: all main-page banners share one height)
  const timeline = points.length > 0 && (
    <section className="border-b border-[#E8E6E1] bg-white px-5 py-12 sm:py-14">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-[17px] font-bold text-[#0B0D12]">{t['how.tl.title']}</p>
          {t['how.tl.note'] && <p className="text-[13.5px] text-[#5B6070]">{t['how.tl.note']}</p>}
        </div>
        <ol className="relative mt-7 grid gap-5 md:gap-4 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]" style={{ '--n': points.length } as React.CSSProperties}>
          <span aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-[2px] bg-[#E8E6E1] md:bottom-auto md:left-2 md:right-2 md:top-[7px] md:h-[2px] md:w-auto" />
          {points.map(p => (
            <li key={p.title} className="relative flex gap-4 md:block">
              <span aria-hidden="true" className="relative z-[1] mt-1 block h-4 w-4 shrink-0 rounded-full border-[3px] border-white bg-[#2B43F0] ring-1 ring-[#2B43F0] md:mt-0" />
              <div className="md:mt-5">
                <p className="text-[11.5px] font-bold uppercase tracking-[.1em] text-[#2B43F0]">{p.when}</p>
                <p className="mt-1 text-[18px] font-bold text-[#0B0D12]">{p.title}</p>
                {p.text && <p className="mt-0.5 text-[14px] text-[#5B6070]">{p.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );

  return (
    <main className="ap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />
      <PhotoBanner image={t['hero.how.banner']} crumb="How it works" title={heroTitle(t, 'how')} lead={t['hero.how.lead']}>
        <Link href="/contact" className="ap-btn ap-white">Start your quote</Link>
        <Link href="/studio" className="ap-btn ap-ghost-light">Design online</Link>
      </PhotoBanner>
      {timeline}

      {/* Four checkpoints (from the Ordering steps tab) beside a photo with a card */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">
          <div className="ap-rv">
            <span className="ap-kicker">{t['how.cp.kicker']}</span>
            <h2 className="mb-8 mt-3 max-w-[560px] text-[32px] leading-[1.05] sm:mb-10 sm:text-[44px]">{t['how.cp.title']}</h2>
            <ol className="border-b border-[#E8E6E1]">
              {STEPS.map(s => (
                <li key={s.n + s.title} className="grid grid-cols-[44px_1fr] gap-x-4 gap-y-3 border-t border-[#E8E6E1] py-7 sm:grid-cols-[64px_1fr_auto] sm:gap-x-6">
                  <span className="pt-1.5 text-[15px] font-extrabold text-[#2B43F0]">{s.n}</span>
                  <div>
                    <h3 className="text-[22px] leading-[1.15] sm:text-[27px]">{s.title}</h3>
                    <p className="mt-2 max-w-[520px] text-[15.5px] leading-[1.6] text-[#5C6272]">{stepText(s)}</p>
                  </div>
                  {s.time && <span className="col-start-2 self-start justify-self-start whitespace-nowrap rounded-full bg-[#EEF1FF] px-3.5 py-1.5 text-[13px] font-bold text-[#0A208C] sm:col-start-3 sm:mt-1">{s.time}</span>}
                </li>
              ))}
            </ol>
          </div>
          {t['how.cp.photo'] && (
            <div className="ap-rv relative h-[420px] self-start overflow-hidden rounded-[26px] bg-[#F7F7F5] sm:h-[560px] lg:sticky lg:top-28 lg:mt-[118px] lg:h-[600px]">
              <img {...rs(t['how.cp.photo'], '(max-width: 1024px) 100vw, 420px')} alt="ALL PACK branded packaging" width={840} height={1200} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              {t['how.cp.card.title'] && (
                <div className="absolute inset-x-4 bottom-4 rounded-[18px] bg-white px-5 py-4 sm:inset-x-5 sm:bottom-5">
                  <p className="text-[16px] font-bold">{t['how.cp.card.title']}</p>
                  {t['how.cp.card.text'] && <p className="mt-1 text-[14px] leading-[1.5] text-[#5C6272]">{t['how.cp.card.text']}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pick your starting point */}
      {tabs.length > 0 && (
        <section className="ap-stone px-5 py-20 sm:py-24">
          <div className="ap-rv mx-auto max-w-[1200px]">
            <span className="ap-kicker">{t['how.start.kicker']}</span>
            <h2 className="mt-3 text-[32px] leading-[1.05] sm:text-[44px]">{t['how.start.title']}</h2>
            <StartTabs tabs={tabs} />
          </div>
        </section>
      )}

      {/* Ordering details: navy band (owner pick, 20 Dec 2026) */}
      <section className="bg-[#0A1433] px-5 py-20 text-white sm:py-24">
        <div className="ap-rv mx-auto max-w-[1200px]">
          <span className="ap-kicker !text-[#22C3EE]">{t['how.facts.kicker']}</span><h2 className="mb-10 mt-3 text-[32px] leading-[1.05] !text-white sm:text-[40px]">{t['how.facts.title']}</h2>
          <dl className="grid gap-px overflow-hidden rounded-[24px] border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {ORDERING.map(([label, key]) => (
              <div key={key} className="flex flex-col gap-2 bg-[#0A1433] p-8">
                <dt className="text-[13px] font-bold uppercase tracking-[.08em] text-[#8FA2D8]">{label}</dt>
                <dd className="text-[22px] font-bold leading-tight tracking-tight text-white">{t[key]}</dd>
              </div>
            ))}
          </dl>
          {t['how.facts.note'] && <p className="mt-5 text-[15px] text-[#B9C2DD]">{t['how.facts.note']}</p>}
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto max-w-[860px]"><h2 className="mb-8 text-center text-[36px] sm:text-[40px]">Frequently asked questions</h2><FaqAccordion faqs={HOW_FAQ} /></div>
      </section>

      <section className="px-5 pb-20 sm:pb-24">
        <div className="ap-rv mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-7 rounded-[24px] bg-[#0B0D12] p-7 text-white sm:rounded-[28px] sm:p-16">
          <div className="max-w-[620px]"><h2 className="text-[32px] leading-[1.05] !text-white sm:text-[40px]">{t['how.cta.title']}</h2>{t['how.cta.text'] && <p className="mt-3 text-[17px] leading-[1.6] text-[#B9BCC6]">{t['how.cta.text']}</p>}</div>
          <div className="flex flex-wrap gap-2.5"><Link href="/contact" className="ap-btn ap-white">Start your quote</Link>{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-ghost-light">WhatsApp us</a>}</div>
        </div>
      </section>
    </main>
  );
}

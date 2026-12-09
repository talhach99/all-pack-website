import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { PageHero, HeroCard, heroTitle } from '@/components/PageHero';
import { EnquiryForm } from '@/components/EnquiryForm';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('contact', '/contact'); }

export default async function ContactPage() {
  const { company, links, copy: t } = await getSite();
  const wa = links.whatsappLink();
  return (
    <main className="ap">
      <PageHero kicker="Contact" title={heroTitle(t, 'contact')} description={t['hero.contact.lead']} aside={
        <HeroCard className="flex flex-col gap-3">
          <p className="text-[12px] font-extrabold uppercase tracking-[.1em] text-[#0A208C]">Message us on WhatsApp</p>
          <p className="text-[15px] leading-relaxed text-[#4F4A40]">The fastest way to reach our team. Send your specs or a photo of your product and we will reply within one business day.</p>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-dark mt-1 w-full justify-center">Chat with us on WhatsApp</a>}
          <a href={links.emailLink()} className="mt-1 text-[15px] text-[#4F4A40]">Or email <span className="ap-ul font-bold text-[#0B0D12] [overflow-wrap:anywhere]">{company.email}</span></a>
        </HeroCard>
      }>
        <a href="#quote" className="ap-btn ap-dark">Request a quote</a>
      </PageHero>
      <section className="px-5 py-16 sm:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-8">
          <div id="quote" className="min-w-0 flex-[999_1_560px] scroll-mt-28 rounded-[28px] border border-[#E7E2D8] p-7 sm:p-11">
            <h2 className="text-[32px]">Request a quote</h2>
            <p className="mb-7 mt-2 text-[15px] text-[#5C6272]">Tell us the product, size, quantity, finish and where it ships. We will take care of the rest.</p>
            <EnquiryForm />
          </div>
          <aside className="flex flex-[1_1_340px] flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-3xl bg-[#0B0D12] p-7 text-white">
              <span className="text-[13px] font-extrabold tracking-[.08em] text-[#22C3EE]">FASTEST REPLY · WHATSAPP</span>
              <p className="text-[15px] leading-relaxed text-[#B9BCC6]">Share your product, size and quantity, and get answers from our packaging team in real time.</p>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-white self-start font-extrabold text-[#0A208C]">Open WhatsApp</a>}
            </div>
            <a href={links.emailLink()} className="ap-lift flex flex-col gap-1.5 rounded-3xl bg-[#F4F1EB] p-7">
              <span className="ap-kicker">Email</span><span className="text-[20px] font-extrabold [overflow-wrap:anywhere]">{company.email}</span><span className="text-[15px] text-[#5C6272]">For quotes, artwork and samples</span>
            </a>
            <div className="rounded-3xl bg-[#EEE9DF] p-7">
              <span className="ap-kicker">For an accurate quote</span>
              <ul className="mt-3 flex flex-col gap-2 text-[15px]">{['The product and its weight', 'Size (length × width × height)', 'Quantity per design', 'Artwork or logo, if available', 'Delivery address and date'].map(x => <li key={x} className="flex gap-2"><span className="text-[#2B43F0]">•</span>{x}</li>)}</ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

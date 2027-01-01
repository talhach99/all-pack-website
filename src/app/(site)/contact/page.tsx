/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { EnquiryForm } from '@/components/EnquiryForm';
import { Rise } from '@/components/ap/Rise';
import { rs } from '@/lib/img';
import { hexOr } from '@/lib/color';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('contact', '/contact'); }

/**
 * Contact page (owner pick, 30 Dec 2026: "half and half" with the clay color and the paper bags): color panel with the heading, email and
 * photo on the left, the quote form on white on the right. On phones the panel sits above the form. Email is the only contact shown.
 */
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string | string[]; country?: string | string[] }> }) {
  const { company, links, copy: t } = await getSite();
  const { product: q, country: land } = await searchParams;
  const wanted = (typeof q === 'string' ? q : '').replace(/[^\p{L}\p{N} ,.&'’()/-]/gu, '').trim().slice(0, 80);
  const products = (t['contact.products'] || '').split('\n').map(x => x.trim()).filter(Boolean);
  const color = hexOr(t['contact.color'], '#B26045');
  return (
    <main className="ap lg:grid lg:min-h-[calc(100vh-80px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col overflow-hidden text-white" style={{ background: color }}>
        <div className="px-5 pt-12 lg:pl-[max(40px,calc((100vw-1280px)/2))] lg:pr-10 lg:pt-[88px]">
          <h1 className="text-balance text-[48px] leading-[1.04] !text-white lg:text-[clamp(56px,5vw,72px)]"><Rise text={t['contact.title']} now /></h1>
          <p className="mv-soft mt-4 max-w-[420px] text-[18px] leading-[1.6] lg:mt-6 lg:text-[20px]">{t['contact.lead']}</p>
          <a href={links.emailLink()} className="mt-3 inline-flex min-h-[44px] items-center text-[18px] font-semibold underline decoration-1 underline-offset-[6px] [overflow-wrap:anywhere] hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:mt-5">{company.email}</a>
        </div>
        {t['contact.image'] && (
          <div className="mt-auto px-5 pb-7 pt-8 lg:pb-14 lg:pl-[max(40px,calc((100vw-1280px)/2))] lg:pr-10 lg:pt-14">
            <img {...rs(t['contact.image'], '(max-width: 1023px) 100vw, 560px')} alt={t['contact.imageAlt']} width={1500} height={887} fetchPriority="high" className="mv-obj mx-auto h-auto max-h-[480px] w-full max-w-[560px] object-contain object-bottom lg:mx-0" />
          </div>
        )}
      </div>
      <div id="quote" className="flex scroll-mt-20 flex-col justify-center px-5 pb-16 pt-11 lg:py-[72px] lg:pl-[72px] lg:pr-[max(40px,calc((100vw-1280px)/2))]">
        <EnquiryForm products={products} wanted={wanted} email={company.email} country={typeof land === 'string' ? land : ''} />
      </div>
    </main>
  );
}

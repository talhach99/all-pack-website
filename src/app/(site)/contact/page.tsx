import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { EnquiryForm } from '@/components/EnquiryForm';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('contact', '/contact'); }

/** Contact page (30 Dec 2026): a plain heading, the quote form, and three short notes beside it. Email is the only contact shown. */
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string | string[] }> }) {
  const { company, links, copy: t } = await getSite();
  const q = (await searchParams).product;
  const wanted = (typeof q === 'string' ? q : '').replace(/[^\p{L}\p{N} ,.&'’()/-]/gu, '').trim().slice(0, 80);
  const products = (t['contact.products'] || '').split('\n').map(x => x.trim()).filter(Boolean);
  const h = 'text-[20px] leading-[1.3]';
  const p = 'mt-2 text-[17px] leading-[1.6] text-[#555A68]';
  return (
    <main className="ap">
      <div id="quote" className="mx-auto max-w-[1360px] scroll-mt-24 px-5 pb-20 pt-12 lg:px-10 lg:pb-32 lg:pt-24">
        <h1 className="text-[42px] leading-[1.06] lg:text-[64px]">{t['contact.title']}</h1>
        <p className="mt-3 max-w-[640px] text-[17px] leading-[1.6] text-[#555A68] lg:mt-4 lg:text-[20px]">{t['contact.lead']}</p>
        <div className="mt-9 grid gap-14 lg:mt-16 lg:grid-cols-[2fr_1fr] lg:gap-24">
          <EnquiryForm products={products} wanted={wanted} email={company.email} />
          <aside className="flex flex-col gap-9 border-t border-[#DEDBD4] pt-10 lg:border-0 lg:pt-0">
            <div><h2 className={h}>Email</h2><p className="mt-1"><a href={links.emailLink()} className="inline-flex min-h-[44px] items-center text-[18px] text-[#0A208C] underline decoration-1 underline-offset-[5px] [overflow-wrap:anywhere] hover:decoration-2">{company.email}</a></p></div>
            <div><h2 className={h}>{t['contact.reply.title']}</h2><p className={p}>{t['contact.reply.text']}</p></div>
            <div><h2 className={h}>{t['contact.help.title']}</h2><p className={p}>{t['contact.help.text']}</p></div>
          </aside>
        </div>
      </div>
    </main>
  );
}

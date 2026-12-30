/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSite } from '@/lib/site';

const COLS: { h: string; links: [string, string][] }[] = [
  { h: 'Products', links: [['Boxes and cartons', '/products#rigid'], ['Bags and pouches', '/products#bags'], ['Labels and print', '/products#labels'], ['Apparel', '/products#apparel']] },
  { h: 'Company', links: [['About', '/about'], ['Enterprise', '/enterprise'], ['Blog', '/blog'], ['Certificates', '/about#certificates']] },
  { h: 'Support', links: [['How it works', '/how-it-works'], ['Shipping', '/shipping'], ['Returns', '/returns'], ['Contact', '/contact']] },
];

/** Navy footer (owner pick "Best of all", 30 Dec 2026): white logo and email, three link columns, slim bottom bar. Email is the only contact shown. */
export async function Footer() {
  const { company, links, copy } = await getSite();
  const link = 'inline-flex min-h-[40px] items-center text-[15px] text-[#B8C0D9] transition-colors hover:text-white lg:min-h-[34px]';
  // Social links come from admin → Contact details (defaults in company.ts).
  const small: [string, string][] = [['Privacy', '/privacy'], ['Terms', '/terms'], ...([['LinkedIn', company.linkedin], ['Instagram', company.instagram], ['Facebook', company.facebook]] as [string, string][]).filter(([, h]) => /^https?:\/\//.test(h))];
  return (
    <footer className="ap bg-[#0A1433] text-white">
      <div className="ap-wrap pb-24 pt-14 sm:pb-9 lg:pt-[88px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-10">
          <div className="col-span-2 flex flex-col items-start gap-5 lg:col-span-1">
            <Link href="/" aria-label={`${company.name} home`}><img src={copy['site.logo']} alt={company.name} width={440} height={97} loading="lazy" decoding="async" className="h-auto w-[136px]" /></Link>
            <a href={links.emailLink()} className="inline-flex min-h-[44px] items-center text-[17px] text-white underline decoration-1 underline-offset-[6px] [overflow-wrap:anywhere] hover:decoration-2">{company.email}</a>
          </div>
          {COLS.map(c => (
            <div key={c.h} className="flex flex-col items-start">
              <p className="mb-2 text-[15px] font-semibold text-white">{c.h}</p>
              {c.links.map(([t, h]) => <Link key={t} href={h} className={link}>{t}</Link>)}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/[.14] pt-5 text-[14px] text-[#9AA4C3] lg:mt-20">
          <span>© {new Date().getFullYear()} {company.name}</span>
          <span className="flex flex-wrap gap-x-[18px] sm:gap-x-6">
            {small.map(([t, h]) => h.startsWith('/')
              ? <Link key={t} href={h} className="inline-flex min-h-[40px] items-center hover:text-white">{t}</Link>
              : <a key={t} href={h} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center hover:text-white">{t}</a>)}
          </span>
        </div>
      </div>
    </footer>
  );
}

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSite } from '@/lib/site';

const COLS: { h: string; links: [string, string][] }[] = [
  { h: 'Company', links: [['About', '/about'], ['Enterprise', '/enterprise'], ['Blog', '/blog'], ['Contact', '/contact']] },
  { h: 'Help', links: [['How it works', '/how-it-works'], ['FAQ', '/how-it-works#faq'], ['Shipping', '/shipping'], ['Returns and refunds', '/returns'], ['Design online', '/studio']] },
];

/** Navy footer (owner picked sample 5 without the product photos, Dec 2026): brand + socials, two link columns, contact column, slim bottom bar. */
export async function Footer() {
  const { company, links, copy } = await getSite();
  const wa = links.whatsappLink();
  // Social links come from admin → Contact details (defaults in company.ts).
  const socials = [
    { name: 'Instagram', href: company.instagram, icon: ICONS.instagram },
    { name: 'Facebook', href: company.facebook, icon: ICONS.facebook },
    { name: 'LinkedIn', href: company.linkedin, icon: ICONS.linkedin },
  ].filter(s => /^https?:\/\//.test(s.href));
  const head = 'text-[12px] font-bold uppercase tracking-[.14em] text-[#7F8AAD]';
  const link = 'ap-ul self-start text-[15px] text-[#B8C0D9] transition-colors hover:text-white';
  return (
    <footer className="ap bg-[#0A1433] pb-24 pt-16 text-white sm:pb-8 sm:pt-20">
      <div className="ap-wrap grid grid-cols-2 gap-x-6 gap-y-11 pb-14 sm:pb-16 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
        <div className="col-span-2 flex flex-col gap-5 lg:col-span-1">
          <Link href="/" aria-label={`${company.name} home`} className="self-start"><img src={copy['site.logo'] || copy['site.logoDark']} alt={company.name} width={160} height={48} loading="lazy" decoding="async" className="h-10 w-auto" /></Link>
          <p className="max-w-[300px] text-[15px] leading-[1.7] text-[#B8C0D9]">Custom packaging, offset and DTF printing, from sample to full production.</p>
          {socials.length > 0 && (
            <div className="flex gap-2.5" aria-label="ALL PACK on social media">
              {socials.map(s => (
                <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`ALL PACK on ${s.name}`} title={s.name}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A1433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22C3EE]">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d={s.icon} /></svg>
                </a>
              ))}
            </div>
          )}
        </div>
        {COLS.map(c => (
          <div key={c.h} className="flex flex-col gap-3">
            <span className={`${head} mb-1.5`}>{c.h}</span>
            {c.links.map(([t, h]) => <Link key={t} href={h} className={link}>{t}</Link>)}
          </div>
        ))}
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
          <span className={`${head} mb-1.5`}>Get in touch</span>
          <Link href="/contact" className="ap-ul self-start text-[15px] font-semibold text-white">Get a quote <span aria-hidden="true">&rarr;</span></Link>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>Chat on WhatsApp</a>}
          <a href={links.emailLink()} className={`${link} break-all`}>{company.email}</a>
        </div>
      </div>
      <div className="ap-wrap flex flex-col items-center gap-4 border-t border-white/[.12] pt-6 text-[13px] text-[#7F8AAD] sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {company.name}. All rights reserved.</span>
        <a href="https://getservices.ai/" target="_blank" rel="noopener" title="AI automation and AEO by GetServices.ai" className="inline-flex items-center gap-2 text-[#B8C0D9] transition-colors hover:text-white">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white"><img src={GETSERVICES_ICON} alt="" width={18} height={18} decoding="sync" className="block h-[18px] w-[18px]" /></span>
          <span>Powered by <strong className="font-semibold text-white">GetServices.ai</strong></span>
        </a>
        <span className="flex flex-wrap justify-center gap-x-5 gap-y-2"><Link href="/privacy" className="ap-ul hover:text-white">Privacy</Link><Link href="/terms" className="ap-ul hover:text-white">Terms</Link><Link href="/shipping" className="ap-ul hover:text-white">Shipping</Link><Link href="/returns" className="ap-ul hover:text-white">Returns</Link></span>
      </div>
    </footer>
  );
}

/** Simple Icons paths (CC0), 24×24. */
const ICONS = {
  instagram: 'M12 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.382.896-.422.164-1.057.36-2.227.413-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.413-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.819-.896-1.382-.164-.422-.36-1.057-.413-2.227-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.054-1.17.249-1.805.413-2.227.217-.562.477-.96.896-1.381.42-.419.819-.679 1.382-.896.422-.166 1.057-.361 2.227-.415 1.266-.058 1.646-.07 4.85-.07M12 0C8.741 0 8.333.014 7.053.072 5.775.131 4.902.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.903.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.014 3.668.072 4.948c.059 1.277.261 2.15.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.668-.014 4.948-.072c1.277-.059 2.15-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.059-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z',
  facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

/** GetServices.ai icon (56px WebP, ~2 KB) inlined so it renders with the page instead of waiting on getservices.ai. */
const GETSERVICES_ICON = 'data:image/webp;base64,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';

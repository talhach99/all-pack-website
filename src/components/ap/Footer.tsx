/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSite } from '@/lib/site';

const COLS: { h: string; links: [string, string][] }[] = [
  { h: 'Products', links: [['Rigid boxes', '/products#rigid'], ['Folding cartons', '/products#cartons'], ['Mailer and shipping boxes', '/products#mailer'], ['Bags and pouches', '/products#bags'], ['Labels and tags', '/products#labels'], ['Apparel', '/products#apparel']] },
  { h: 'Company', links: [['About', '/about'], ['Enterprise', '/enterprise'], ['Blog', '/blog'], ['Contact', '/contact']] },
  { h: 'Support', links: [['How it works', '/how-it-works'], ['Design online', '/studio'], ['Shipping', '/shipping'], ['Returns', '/returns']] },
];
const ICONS = {
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  instagram: 'M12 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.382.896-.422.164-1.057.36-2.227.413-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.413-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.819-.896-1.382-.164-.422-.36-1.057-.413-2.227-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.054-1.17.249-1.805.413-2.227.217-.562.477-.96.896-1.381.42-.419.819-.679 1.382-.896.422-.166 1.057-.361 2.227-.415 1.266-.058 1.646-.07 4.85-.07M12 0C8.741 0 8.333.014 7.053.072 5.775.131 4.902.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.903.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.014 3.668.072 4.948c.059 1.277.261 2.15.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.668-.014 4.948-.072c1.277-.059 2.15-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.059-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z',
  facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
};

/**
 * Navy footer (owner, 30 Dec 2026): logo, one line, email and the social icons on the left, three link columns, slim bottom bar.
 * A shade darker than the navy sections so it reads as its own block. Email is the only contact shown.
 */
export async function Footer() {
  const { company, links, copy } = await getSite();
  const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
  const link = `inline-flex min-h-[44px] items-center text-[16px] leading-[1.3] text-[#B8C0D9] transition-colors hover:text-white lg:min-h-[38px] ${focus}`;
  // Social links come from admin → Contact details (defaults in company.ts); an empty one hides its icon.
  const social = [
    { name: 'LinkedIn', href: company.linkedin, icon: ICONS.linkedin }, { name: 'Instagram', href: company.instagram, icon: ICONS.instagram }, { name: 'Facebook', href: company.facebook, icon: ICONS.facebook },
  ].filter(s => /^https?:\/\//.test(s.href));
  return (
    <footer className="ap bg-[#070E26] text-white">
      <div className="ap-wrap pb-24 pt-14 sm:pb-8 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,2fr)_minmax(0,2fr)] lg:gap-10">
          <div className="col-span-2 flex flex-col items-start lg:col-span-1">
            <Link href="/" aria-label={`${company.name} home`} className={focus}><img src={copy['site.logo']} alt={company.name} width={440} height={97} loading="lazy" decoding="async" className="h-auto w-[168px]" /></Link>
            {copy['site.footer'] && <p className="mt-6 max-w-[330px] text-[16px] leading-[1.6] text-[#B8C0D9]">{copy['site.footer']}</p>}
            <a href={links.emailLink()} className={`mt-3 inline-flex min-h-[44px] items-center text-[18px] font-medium text-white underline decoration-1 underline-offset-[6px] [overflow-wrap:anywhere] hover:decoration-2 ${focus}`}>{company.email}</a>
            {social.length > 0 && (
              <ul className="mt-5 flex gap-3">
                {social.map(s => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${company.name} on ${s.name}`} className={`grid h-11 w-11 place-items-center rounded-md border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A1433] ${focus}`}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={s.icon} /></svg>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {COLS.map((c, i) => (
            <div key={c.h} className={`flex flex-col items-start ${i ? '' : 'col-span-2 lg:col-span-1'}`}>
              <p className="mb-2 text-[16px] font-semibold text-white lg:mb-2.5">{c.h}</p>
              <ul className={i ? '' : 'grid w-full grid-cols-2 gap-x-6 lg:block'}>
                {c.links.map(([t, h]) => <li key={t}><Link href={h} className={link}>{t}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-white/[.16] pt-5 text-[15px] text-[#9AA4C3] lg:mt-[72px]">
          <span>© {new Date().getFullYear()} {company.name}</span>
          <span className="flex gap-x-7">
            {[['Privacy', '/privacy'], ['Terms', '/terms']].map(([t, h]) => <Link key={t} href={h} className={`inline-flex min-h-[44px] items-center transition-colors hover:text-white ${focus}`}>{t}</Link>)}
          </span>
        </div>
      </div>
    </footer>
  );
}

import Link from 'next/link';
import { Header, type NavCard, type SearchEntry } from './ap/Header';
import { Footer } from './ap/Footer';
import { FloatingContact } from './FloatingContact';
import { ChatWidget } from './ChatWidget';
import { Analytics } from './Analytics';
import { ScrollReveal } from './ScrollReveal';
import { getSite } from '@/lib/site';
import { buildInstant } from '@/lib/chatbot';

/** Header, announcement bar, footer and the "Ask ALL PACK" chat assistant (or the WhatsApp button if the chat is switched off) around every public page. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const { company, links, copy } = site;
  // Organization + WebSite (audit 21 Dec 2026: WebSite helps Google show "ALL PACK" as the site name).
  const org = {
    '@type': 'Organization',
    '@id': `${company.siteUrl}/#organization`,
    name: company.name,
    slogan: company.tagline,
    description: copy['site.description'],
    email: company.email,
    url: company.siteUrl,
    image: `${company.siteUrl}${copy['site.ogImage']}`,
    logo: `${company.siteUrl}/brand/allpack-logo.png`,
    sameAs: [company.instagram, company.facebook, company.linkedin].filter(Boolean),
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [org, { '@type': 'WebSite', '@id': `${company.siteUrl}/#website`, name: company.name, url: company.siteUrl, publisher: { '@id': `${company.siteUrl}/#organization` }, inLanguage: 'en-US' }],
  };
  // Header menus and search are built from the admin content, so they follow every product, industry and guide edit.
  const shortList = (names: string[]) => names.filter(Boolean).slice(0, 3).join(', ');
  const navProducts: NavCard[] = site.catalog.filter(c => c.items.some(i => i.src)).slice(0, 6)
    .map(c => ({ title: c.title, text: shortList(c.items.map(i => i.name)), href: `/products#${c.id}`, img: c.items.find(i => i.src)?.src }));
  const navIndustries: NavCard[] = site.industries.map(i => ({ title: i.name, text: i.short ? i.short.charAt(0).toUpperCase() + i.short.slice(1) : '', href: `/industries#${i.id}`, img: i.src }));
  const pages: SearchEntry[] = [['Products', '/products'], ['Industries', '/industries'], ['How it works', '/how-it-works'], ['Design online', '/studio'], ['Blog and guides', '/blog'], ['About ALL PACK', '/about'], ['Contact and quotes', '/contact'], ['Shipping', '/shipping'], ['Returns and refunds', '/returns'], ['Privacy policy', '/privacy'], ['Terms of service', '/terms'], ['FAQ', '/how-it-works#faq']]
    .map(([title, href]) => ({ title, href, kind: 'Page' }));
  const search: SearchEntry[] = [
    ...site.catalog.flatMap(c => [{ title: c.title, href: `/products#${c.id}`, kind: 'Products', extra: c.desc }, ...c.items.filter(i => i.src).map(i => ({ title: i.name, href: `/products#${c.id}`, kind: 'Product', extra: c.title }))]),
    ...site.industries.map(i => ({ title: i.name, href: `/industries#${i.id}`, kind: 'Industry', extra: i.desc })),
    ...site.articles.map(a => ({ title: a.title, href: `/blog/${a.slug}`, kind: 'Guide', extra: a.category })),
    ...pages,
  ];
  const feature = { title: copy['nav.feature.title'], text: copy['nav.feature.text'], link: copy['nav.feature.link'], href: copy['nav.feature.href'] || '/contact', img: copy['nav.feature.image'] };
  const note = copy['site.announcement'], noteHref = copy['site.announcement.link'];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      {note && (
        <div className="bg-rule px-4 py-2 text-center text-[14px] font-medium text-white">
          {noteHref ? <Link href={noteHref} className="underline-offset-4 hover:underline">{note}</Link> : note}
        </div>
      )}
      <Header logo={copy['site.logoDark']} products={navProducts} industries={navIndustries} feature={feature} search={search} />
      <div id="main">{children}</div>
      <Footer />
      {copy['chat.enabled']?.trim().toLowerCase() === 'no'
        ? <FloatingContact href={links.whatsappLink()} />
        : <ChatWidget copy={Object.fromEntries(Object.entries(copy).filter(([k]) => k.startsWith('chat.') && k !== 'chat.rules'))} wa={links.whatsappLink('Hello ALL PACK, I have a question about packaging.')} instant={buildInstant(site)} />}
      <ScrollReveal />
      <Analytics />
    </>
  );
}

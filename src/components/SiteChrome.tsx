import Link from 'next/link';
import { Header } from './ap/Header';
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
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    slogan: company.tagline,
    description: copy['site.description'],
    email: company.email,
    url: company.siteUrl,
    image: `${company.siteUrl}${copy['site.ogImage']}`,
    logo: `${company.siteUrl}/brand/allpack-logo.png`,
    sameAs: [company.instagram, company.facebook, company.linkedin].filter(Boolean),
  };
  const note = copy['site.announcement'], noteHref = copy['site.announcement.link'];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      {note && (
        <div className="bg-rule px-4 py-2 text-center text-[14px] font-medium text-white">
          {noteHref ? <Link href={noteHref} className="underline-offset-4 hover:underline">{note}</Link> : note}
        </div>
      )}
      <Header logo={copy['site.logoDark']} />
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

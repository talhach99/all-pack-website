import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite, pageMeta } from '@/lib/site';
import { readMinutes, cardImage } from '@/data/articles';
import { BlogList, type BlogCard } from '@/components/ap/BlogList';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('insights', '/blog'); }

/** Blog page (owner, 21 Dec 2026: like imlaak.com/blog in the ALL PACK theme). Wording under Page text → Blog page; card pictures per article in the Blog tab. */
export default async function BlogPage() {
  const { articles, copy: t, links } = await getSite();
  const wa = links.whatsappLink();
  const posts: BlogCard[] = articles.map(a => ({ slug: a.slug, title: a.title, category: a.category, excerpt: a.excerpt, img: cardImage(a), alt: a.hero.alt, date: a.publishedAt, minutes: readMinutes(a) }));
  return (
    <main className="ap">
      <section className="bg-[#0A1433] px-5 pb-14 pt-12 text-white sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-[1200px]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] text-[#AEB8D6]"><Link href="/" className="ap-ul">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white">Blog</span></nav>
          {t['blog.kicker'] && <p className="mt-6 text-[12px] font-bold uppercase tracking-[.16em] text-[#22C3EE]">{t['blog.kicker']}</p>}
          <h1 className="mt-3 max-w-[820px] text-[38px] leading-[1.05] tracking-[-.03em] !text-white sm:text-[52px]">{t['hero.blog.title']}{t['hero.blog.accent'] && <> <span className="text-[#7FD8F2]">{t['hero.blog.accent']}</span></>}</h1>
          {t['hero.blog.lead'] && <p className="mt-4 max-w-[640px] text-[17px] leading-[1.6] text-[#C9D0E6]">{t['hero.blog.lead']}</p>}
        </div>
      </section>
      <section className="px-5 pb-20 pt-2 sm:pb-24">
        <div className="mx-auto max-w-[1200px]">
          <BlogList posts={posts} labels={{ topics: t['blog.topics'], latest: t['blog.latest'], read: t['blog.read'] }} />
          <div className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-[#0A1433] p-8 text-white sm:p-14">
            <div className="max-w-[620px]"><h2 className="text-[28px] leading-[1.1] !text-white sm:text-[36px]">{t['blog.cta.title']}</h2>{t['blog.cta.text'] && <p className="mt-3 text-[16px] leading-[1.6] text-[#B9C2DD]">{t['blog.cta.text']}</p>}</div>
            <div className="flex flex-wrap gap-2.5">{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn ap-white">{t['blog.cta.button']} ↗</a>}<Link href="/contact" className="ap-btn ap-ghost-light">Get a quote</Link></div>
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { readMinutes, cardImage } from '@/data/articles';
import { PhotoBanner } from '@/components/PageHero';
import { Closing } from '@/components/ap/Closing';
import { BlogList, type BlogCard } from '@/components/ap/BlogList';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('insights', '/blog'); }

/** Blog page (owner, 21 Dec 2026: like imlaak.com/blog in the ALL PACK theme). Wording under Page text → Blog page; card pictures per article in the Blog tab. */
export default async function BlogPage() {
  const { articles, copy: t } = await getSite();
  const posts: BlogCard[] = articles.map(a => ({ slug: a.slug, title: a.title, category: a.category, excerpt: a.excerpt, img: cardImage(a), alt: a.hero.alt, date: a.publishedAt, minutes: readMinutes(a) }));
  return (
    <main className="ap">
      <PhotoBanner image={t['hero.blog.banner']} crumb="Blog" kicker={t['blog.kicker']} title={<>{t['hero.blog.title']}{t['hero.blog.accent'] && <> <span className="ap-accent">{t['hero.blog.accent']}</span></>}</>} lead={t['hero.blog.lead']} />
      <section className="px-5 lg:px-10 pb-20 pt-6 sm:pb-24">
        <div className="mx-auto max-w-[1280px]">
          <BlogList posts={posts} labels={{ topics: t['blog.topics'], latest: t['blog.latest'], read: t['blog.read'] }} />
        </div>
      </section>
      <Closing title={t['blog.cta.title']} text={t['blog.cta.text']} cta={t['blog.cta.button']} />
    </main>
  );
}

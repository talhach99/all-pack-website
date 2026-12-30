/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { readMinutes, cardImage } from '@/data/articles';
import { hexOr } from '@/lib/color';
import { rs } from '@/lib/img';
import { Closing } from '@/components/ap/Closing';
import { BlogList, type BlogCard } from '@/components/ap/BlogList';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('insights', '/blog'); }

/** Blog page: plum top with the notebooks (owner pick A, 30 Dec 2026), then topics and guides. Wording under Page text → Blog page; card pictures per article in the Blog tab. */
export default async function BlogPage() {
  const { articles, copy: t } = await getSite();
  const posts: BlogCard[] = articles.map(a => ({ slug: a.slug, title: a.title, category: a.category, excerpt: a.excerpt, img: cardImage(a), alt: a.hero.alt, date: a.publishedAt, minutes: readMinutes(a) }));
  return (
    <main className="ap">
      <section className="overflow-hidden text-white" style={{ background: hexOr(t['blog.hero.color'], '#5B3448') }}>
        <div className="mx-auto max-w-[1440px] lg:grid lg:min-h-[min(700px,calc(100vh-80px))] lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:items-center">
          <div className="px-5 pt-12 lg:py-16 lg:pl-10 lg:pr-0 xl:pl-20">
            <h1 className="text-[52px] leading-[1.02] !text-white lg:text-[clamp(60px,6.6vw,96px)]">{t['blog.hero.title']}</h1>
            <p className="mt-3.5 max-w-[430px] text-[18px] leading-[1.6] text-[#EBDCE3] lg:mt-6 lg:text-[21px]">{t['blog.hero.text']}</p>
          </div>
          {t['blog.hero.image'] && <img {...rs(t['blog.hero.image'], '(max-width: 1023px) 100vw, 860px')} alt={t['blog.hero.imageAlt']} width={1554} height={1195} fetchPriority="high" className="mx-auto h-auto w-full max-w-[560px] px-1 pb-7 pt-8 lg:w-[95%] lg:max-w-none lg:p-0" />}
        </div>
      </section>
      <section className="px-5 lg:px-10 pb-20 pt-6 sm:pb-24">
        <div className="mx-auto max-w-[1280px]">
          <BlogList posts={posts} labels={{ topics: t['blog.topics'], latest: t['blog.latest'], read: t['blog.read'] }} />
        </div>
      </section>
      <Closing title={t['blog.cta.title']} text={t['blog.cta.text']} cta={t['blog.cta.button']} />
    </main>
  );
}

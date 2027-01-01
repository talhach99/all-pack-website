/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { readMinutes, cardImage } from '@/data/articles';
import { hexOr } from '@/lib/color';
import { Rise } from '@/components/ap/Rise';
import { rs } from '@/lib/img';
import { Closing } from '@/components/ap/Closing';
import { BlogList, type BlogCard } from '@/components/ap/BlogList';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('insights', '/blog'); }

/** Blog page: plum top with the notebooks (owner pick A, 30 Dec 2026), then topics and guides. Wording under Page text → Blog page; card pictures per article in the Blog tab. */
export default async function BlogPage() {
  const { articles, copy: t } = await getSite();
  const posts: BlogCard[] = articles.map(a => ({ slug: a.slug, title: a.title, category: a.category, excerpt: a.excerpt, img: cardImage(a), alt: a.hero.alt, date: a.publishedAt, minutes: readMinutes(a) }));
  return (
    <main className="ap" data-mv="">
      <section className="overflow-hidden text-white" style={{ background: hexOr(t['blog.hero.color'], '#5B3448') }}>
        <div className="mx-auto max-w-[1440px] lg:grid lg:min-h-[min(700px,calc(100vh-80px))] lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:items-center lg:pr-10 xl:pr-20">
          {/* The picture has more shadow room below than above, so it is moved a little to sit exactly in the middle, its right edge on the page margin. */}
          <div className="px-5 pt-12 lg:py-16 lg:pl-10 lg:pr-0 xl:pl-20">
            <h1 className="text-[52px] leading-[1.02] !text-white lg:text-[clamp(60px,6.6vw,96px)]"><Rise text={t['blog.hero.title']} now /></h1>
            <p className="mv-soft mt-3.5 max-w-[430px] text-[18px] leading-[1.6] text-[#EBDCE3] lg:mt-6 lg:text-[21px]">{t['blog.hero.text']}</p>
          </div>
          {t['blog.hero.image'] && <div className="mv-obj"><img {...rs(t['blog.hero.image'], '(max-width: 1023px) 100vw, 860px')} alt={t['blog.hero.imageAlt']} width={1554} height={1195} fetchPriority="high" className="mx-auto h-auto w-full max-w-[540px] px-2 pb-1 pt-9 lg:ml-auto lg:mr-0 lg:w-[90%] lg:max-w-[690px] lg:translate-x-[7.7%] lg:translate-y-[4.2%] lg:p-0" /></div>}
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

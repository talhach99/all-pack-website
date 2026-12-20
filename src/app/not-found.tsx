/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { SiteChrome } from '@/components/SiteChrome';

export const metadata: Metadata = { title: 'Page not found', description: 'The page you are looking for could not be found.', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteChrome><main className="ap flex min-h-[78vh] flex-col items-center justify-center px-5 py-20 text-center">
      <img src="/renders/mailer-boxes-sm.webp" alt="" width={256} height={214} className="w-56 sm:w-64" />
      <span className="ap-kicker mt-8">Error 404</span>
      <h1 className="mt-3 text-[34px] leading-[1.08] sm:text-[44px]">This page could not be found</h1>
      <p className="mt-4 max-w-md text-[17px] leading-[1.6] text-[#5C6272]">The page may have moved when we reorganized the site. Our full product range is now on one page.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3"><Link href="/products" className="ap-btn ap-dark">View the product range <ArrowRight size={16} /></Link><Link href="/" className="ap-btn ap-ghost">Return to the homepage</Link></div>
    </main></SiteChrome>
  );
}

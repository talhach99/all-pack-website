import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { PolicyPage } from '@/components/ap/PolicyPage';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('terms', '/terms'); }

export default async function Page() {
  const { copy, company } = await getSite();
  return <PolicyPage current="terms" copy={copy} company={company} />;
}

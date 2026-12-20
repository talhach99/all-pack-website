import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { PolicyPage } from '@/components/ap/PolicyPage';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('shipping', '/shipping'); }

export default async function Page() {
  const { copy, company } = await getSite();
  return <PolicyPage current="shipping" copy={copy} company={company} />;
}

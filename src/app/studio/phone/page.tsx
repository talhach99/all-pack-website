import type { Metadata } from 'next';
import { getSite } from '@/lib/site';
import { PhoneUpload } from '@/components/studio/PhoneUpload';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Send pictures to your design', robots: { index: false, follow: false } };

export default async function PhonePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { copy } = await getSite();
  const { s = '' } = await searchParams;
  return <PhoneUpload session={/^[a-f0-9]{16}$/.test(s) ? s : ''} title={copy['studio.phone.title']} text={copy['studio.phone.text']} logo={copy['site.logoDark']} />;
}

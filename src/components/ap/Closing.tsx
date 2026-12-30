import Link from 'next/link';

/** Closing band shared by the inner pages (30 Dec 2026): one line and one button on the light stone, right above the navy footer. */
export function Closing({ title, text, cta = 'Get a quote', href = '/contact' }: { title: string; text?: string; cta?: string; href?: string }) {
  return (
    <section className="ap ap-stone px-5 py-16 lg:px-10 lg:py-[104px]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-10 gap-y-7">
        <div className="max-w-[720px]">
          <h2 className="text-[32px] leading-[1.12] sm:text-[40px] lg:text-[48px]">{title}</h2>
          {text && <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#555A68]">{text}</p>}
        </div>
        <Link href={href} className="ap-btn ap-btn-lg ap-blue w-full sm:w-auto">{cta}</Link>
      </div>
    </section>
  );
}

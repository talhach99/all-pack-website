import type { Metadata } from 'next';
import { getSite, pageMeta } from '@/lib/site';
import { PACKS, PACK_IDS, pieces, type PackId } from '@/lib/pack';
import { EntProvider } from '@/components/ent/context';
import { EntHero } from '@/components/ent/EntHero';
import { hexOr } from '@/lib/color';
import { SpecBuilder, type SpecOption } from '@/components/ent/SpecBuilder';
import { Lineup } from '@/components/ent/Lineup';
import { Finishes } from '@/components/ent/Finishes';
import { Planner } from '@/components/ent/Planner';
import { RequestForm } from '@/components/ent/RequestForm';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('enterprise', '/enterprise'); }

const lines = (v?: string) => (v || '').split('\n').map(x => x.trim()).filter(Boolean);
const H2 = 'text-[34px] leading-[1.1] lg:text-[52px]', LEAD = 'text-[17px] leading-[1.6] text-[#555A68] lg:text-[19px]';

/**
 * Enterprise page (owner pick "Best of all", 30 Dec 2026): pick a structure → specification builder → one brand on every pack → one name, five finishes →
 * launch-date planner → terms → request form. What the visitor builds is attached to the form (EntProvider).
 * Boards, printing methods and smallest orders come from the Design Studio products, everything else from Page text → Enterprise page.
 */
export default async function EnterprisePage() {
  const { copy, links, studioProducts } = await getSite();
  const t = (k: string) => copy[`ent.${k}`] || '';
  const options = Object.fromEntries(PACK_IDS.map(id => {
    const p = studioProducts.find(x => x.id === PACKS[id].product);
    return [id, { boards: p?.materials ?? [], prints: p?.methods ?? [], min: pieces(p?.minQty ?? '') || 1 }];
  })) as Record<PackId, SpecOption>;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="ap" data-mv="">
      <EntProvider>
        <EntHero color={hexOr(t('hero.color'), '#561F2C')} words={{ title: t('hero.title'), text: t('hero.text'), image: t('hero.image'), imageAlt: t('hero.imageAlt'), pick: t('hero.pick'), button: t('hero.button'), unsure: t('hero.unsure'), unsureButton: t('hero.unsureButton') }} />

        <section id="build" className="ap-wrap pb-[72px] pt-14 lg:pb-32 lg:pt-[104px]">
          <h2 className={`max-w-[860px] text-balance ${H2}`}>{t('spec.title')}</h2>
          <p className={`mt-3.5 max-w-[460px] ${LEAD}`}>{t('spec.text')}</p>
          <div className="mt-8 lg:mt-14"><SpecBuilder options={options} finishes={lines(t('spec.finishes'))} words={{ pdf: t('spec.pdf'), quote: t('spec.button'), note: t('spec.note') }} /></div>
        </section>

        <section className="ap-stone">
          <div className="ap-wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-8 py-16 lg:gap-y-14 lg:py-[120px]">
            <div className="max-w-[560px]"><h2 className={H2}>{t('line.title')}</h2><p className={`mt-3.5 ${LEAD}`}>{t('line.text')}</p></div>
            <Lineup words={{ name: t('line.name'), color: t('line.color'), add: t('line.add'), added: t('line.added') }} />
          </div>
        </section>

        <Finishes title={t('fin.title')} text={t('fin.text')} nameLabel={t('line.name')} img={t('fin.img')} imgPhone={t('fin.imgPhone')}
          items={[1, 2, 3, 4, 5].map(n => ({ name: t(`fin.${n}.name`), text: t(`fin.${n}.text`) }))} />

        <section className="ap-wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-7 py-16 lg:gap-y-[72px] lg:py-[120px]">
          <h2 className={`max-w-[620px] ${H2}`}>{t('plan.title')}</h2>
          <Planner today={today} words={{ need: t('plan.need'), transit: t('plan.transit'), add: t('plan.add'), added: t('plan.added'), late: t('plan.late'), steps: [1, 2, 3, 4, 5].map(n => ({ name: t(`plan.${n}.name`), text: t(`plan.${n}.text`) })) }} />
        </section>

        <section className="bg-[#0A1433] text-white">
          <div className="ap-wrap py-16 lg:py-[120px]">
            <h2 className="text-[32px] leading-[1.12] !text-white lg:text-[48px]">{t('term.title')}</h2>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-10">
              {[1, 2, 3, 4].map(n => t(`term.${n}.name`) && <div key={n} data-mv-up="" className="border-t border-white/30 pt-5"><h3 className="text-[20px] !text-white">{t(`term.${n}.name`)}</h3><p className="mt-2.5 text-[16px] leading-[1.6] text-[#C3CAE0]">{t(`term.${n}.text`)}</p></div>)}
            </div>
          </div>
        </section>

        <section id="start" className="ap-stone scroll-mt-16 lg:scroll-mt-20">
          <div className="ap-wrap grid gap-8 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24 lg:py-[120px]">
            <div><h2 className={H2}>{t('req.title')}</h2><p className={`mt-4 max-w-[420px] ${LEAD}`}>{t('req.text')}</p></div>
            <RequestForm done={t('req.done')} button={t('req.button')} mail={links.emailLink('Enterprise request')} />
          </div>
        </section>
      </EntProvider>
    </main>
  );
}

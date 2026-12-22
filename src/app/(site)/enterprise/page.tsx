/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite, pageMeta } from '@/lib/site';
import { rs } from '@/lib/img';
import { EnterpriseForm } from '@/components/ap/EnterpriseForm';
import { BoxStory } from '@/components/ap/BoxStory';
import s from './enterprise.module.css';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('enterprise', '/enterprise'); }

/**
 * Enterprise page (redesigned with the owner, 22 Dec 2026): navy hero with rows of identical boxes → facts → five product pictures → flat sheet folding into a box (BoxStory) →
 * gift box pulled apart → pallets with two lists → savings tips → two-step form (source "enterprise").
 * Every word and picture is under Page text → Enterprise page. The leader-line positions below match the ent-layers-v1 render.
 */
const LAYER_AT: [number, number][] = [[391, 89], [467, 190], [467, 289], [446, 397], [461, 517]];
const lines = (v?: string) => (v || '').split('\n').map(x => x.trim()).filter(Boolean);
const out = (h: string) => (/^https?:/.test(h) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

export default async function EnterprisePage() {
  const { copy, links } = await getSite();
  const t = (k: string) => copy[`ent.${k}`] || '';
  const mail = links.emailLink();
  const wa = links.whatsappLink('Hello ALL PACK, I would like to talk about packaging for my brand.') || mail;
  const phone = rs(t('top.imgPhone'), '100vw');

  return (
    <main className={`ap ${s.ent}`}>
      <section className={s.hero}>
        <picture>
          {phone.src && <source media="(max-width: 860px)" srcSet={phone.srcSet || phone.src} sizes={phone.sizes} />}
          <img {...rs(t('top.img'), 'max(100vw, 1440px)')} alt="Rows of identical navy ALL PACK gift boxes with gold foil logos" width={2880} height={1680} fetchPriority="high" className={s.heroImg} />
        </picture>
        <div className={`${s.wrap} ${s.heroIn}`}>
          <h1 className={s.h1}>{t('top.title')}</h1>
          <p className={s.heroLead}>{t('top.lead')}</p>
          <div className={s.cta}>
            <a href="#start" className={`ap-btn ${s.btn} ${s.btnLight}`}>{t('top.button')}</a>
            <a href="#range" className={`ap-btn ${s.btn} ${s.btnLine}`}>{t('top.link')}</a>
          </div>
        </div>
      </section>

      <section className={s.facts} aria-label="Key facts">
        <div className={s.wrap}>
          <dl>{[1, 2, 3, 4].map(n => t(`fact.${n}.value`) && <div key={n}><dt>{t(`fact.${n}.value`)}</dt><dd>{t(`fact.${n}.label`)}</dd></div>)}</dl>
        </div>
      </section>

      <section id="range" className={s.range}>
        <div className={`${s.wrap} ${s.rangeHead}`}>
          <h2 className={s.h2}>{t('rng.title')}</h2>
          <p className={s.lead}>{t('rng.text')} <Link href="/products" className={s.link}>{t('rng.link')}</Link></p>
        </div>
        <div className={s.scroll}>
          <ul className={s.tiles}>
            {[1, 2, 3, 4, 5].map(n => t(`rng.${n}.name`) && (
              <li key={n}>
                <Link href={t(`rng.${n}.link`) || '/products'} className={s.tile}>
                  <span className={s.tilePic}><img {...rs(t(`rng.${n}.img`), n < 3 ? '(min-width: 861px) 680px, 80vw' : '(min-width: 861px) 480px, 80vw')} alt={t(`rng.${n}.name`)} width={960} height={720} loading="lazy" /></span>
                  <b>{t(`rng.${n}.name`)}</b><span>{t(`rng.${n}.text`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BoxStory title={t('fold.title')} nameLabel={t('fold.name')} colorLabel={t('fold.color')} quote={t('fold.quote')} studio={t('fold.studio')} studioNote={t('fold.note')}
        steps={[1, 2, 3, 4, 5].map(n => ({ name: t(`fold.${n}.name`), text: t(`fold.${n}.text`) }))}
        art={{ sample: t('fold.sample'), lidTitle: t('fold.lid.title'), lidText: t('fold.lid.text') }} />

      <section className={s.layers}>
        <div className={`${s.wrap} ${s.layersIn}`}>
          <div className={s.layersText}><h2 className={s.h2}>{t('lay.title')}</h2><p className={s.lead}>{t('lay.text')}</p></div>
          <div className={s.box}>
            <img {...rs(t('lay.img'), '520px')} alt="A rigid gift box separated into its layers" width={1180} height={1600} loading="lazy" />
            <svg viewBox="0 0 778 700" fill="none" stroke="#8C8A84" aria-hidden="true">
              {LAYER_AT.map(([x, y]) => <g key={y}><path d={`M${x} ${y}H536`} /><circle cx={x} cy={y} r="3" fill="#0A1433" stroke="none" /></g>)}
            </svg>
            <dl>{LAYER_AT.map(([, y], i) => <div key={y} style={{ top: y }}><dt>{t(`lay.${i + 1}.name`)}</dt><dd>{t(`lay.${i + 1}.text`)}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section className={s.help}>
        <div className={s.helpPic}><img {...rs(t('help.img'), '(min-width: 861px) 87vw, 174vw')} alt="ALL PACK shipping cartons stacked on pallets" width={1700} height={1275} loading="lazy" /></div>
        <div className={s.helpText}>
          <h2 className={s.h2}>{t('help.title')}</h2>
          <div className={s.two}>
            {['ours', 'yours'].map(k => <div key={k}><h3>{t(`help.${k}.title`)}</h3><ul>{lines(t(`help.${k}`)).map(x => <li key={x}>{x}</li>)}</ul></div>)}
          </div>
          {t('help.note') && <p className={s.note}><b>{t('help.note.title')}</b> {t('help.note')} <Link href="/returns" className={s.link}>{t('help.note.link')}</Link></p>}
        </div>
      </section>

      <section className={s.save}>
        <div className={s.savePic}>
          <img {...rs(t('save.img'), '100vw')} alt="Close-up of a gold foil logo on a navy box" width={1920} height={1056} loading="lazy" />
          <div className={s.wrap}><h2 className={s.h2}>{t('save.title')}</h2></div>
        </div>
        <div className={`${s.wrap} ${s.tips}`}>
          {[1, 2, 3, 4].map(n => t(`save.${n}.title`) && <div key={n}><h3>{t(`save.${n}.title`)}</h3><p>{t(`save.${n}.text`)}</p></div>)}
        </div>
      </section>

      <section id="start" className={s.form}>
        <div className={`${s.wrap} ${s.formIn}`}>
          <div>
            <h2 className={s.h2}>{t('form.head')}</h2>
            <p className={s.lead}>{t('form.text')}</p>
            <p className={s.alt}><a href={wa} {...out(wa)} className={s.link}>{t('form.wa')}</a><a href={mail} {...out(mail)} className={s.link}>{t('form.mail')}</a></p>
          </div>
          <div><EnterpriseForm industries={lines(t('form.industries'))} volumes={lines(t('form.volumes'))} done={t('form.done')} /></div>
        </div>
      </section>
    </main>
  );
}

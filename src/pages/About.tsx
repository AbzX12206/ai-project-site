import { Code2, LayoutTemplate, MousePointerClick, ShieldCheck, Sprout, Users } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regions } from '../data/regions';
import { tours } from '../data/tours';
import { photos } from '../data/photos';
import Img from '../components/Img';
import { CountUp, ScrollReveal } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

export default function About() {
  const { t } = useI18n();
  const a = ui.about;
  const avg = tours.reduce((s, x) => s + x.rating, 0) / tours.length;
  const credits = Object.entries(photos).sort(([x], [y]) => x.localeCompare(y));

  return (
    <>
      <PageHead title={ui.pageTitle.about} lead={t(a.lead)} />

      <ScrollReveal as="section" className="wrap mt-14 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Img id="yurt" alt="" className="aspect-[4/5] w-full rounded-3xl" sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
        <div className="lg:col-span-7 lg:pl-6">
          <p className="eyebrow">{t(a.missionTitle)}</p>
          <p className="mt-4 font-serif text-[26px] leading-[1.35] text-ink sm:text-[32px]">{t(a.mission)}</p>

          <h2 className="eyebrow-muted mt-12">{t(a.principlesTitle)}</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-3">
            {([[Sprout, a.p1t, a.p1d], [ShieldCheck, a.p2t, a.p2d], [Users, a.p3t, a.p3d]] as const).map(([Icon, title, d], i) => (
              <div key={i} className="border-t-2 border-teal pt-4">
                <Icon size={20} className="text-teal" aria-hidden />
                <h3 className="mt-3 font-semibold">{t(title)}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{t(d)}</p>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal as="section" className="glass mt-20 border-x-0" aria-label={t(a.numbersTitle)}>
        <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
          {([[String(regions.length), a.n1], [String(tours.length), a.n2], ['60+', a.n3], [avg.toFixed(1), a.n4]] as const).map(([v, l], i) => (
            <div key={i} className={`flex flex-col-reverse py-8 ${i ? 'border-l border-line pl-6 lg:pl-10' : ''} ${i === 2 ? 'border-l-0 lg:border-l' : ''} ${i >= 2 ? 'border-t border-line lg:border-t-0' : ''}`}>
              <dt className="mt-1 text-[13.5px] text-ink-3">{t(l)}</dt>
              <dd className="font-serif text-[48px] leading-none text-teal"><CountUp value={v} /></dd>
            </div>
          ))}
        </dl>
      </ScrollReveal>

      <ScrollReveal as="section" className="wrap mt-20" aria-labelledby="tech-title">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Web Engineering</p>
            <h2 id="tech-title" className="display mt-3 text-[30px] leading-tight sm:text-[36px]">{t(a.techTitle)}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{t(a.techLead)}</p>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[620px] text-left text-[14px]">
                <thead className="border-b border-line bg-sand-2/60 text-[11.5px] uppercase tracking-wider text-ink-3">
                  <tr>{[a.colApproach, a.colTools, a.colStrength, a.colLimit].map((c, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{t(c)}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {([
                    [LayoutTemplate, a.nocode, a.nocodeTools, a.nocodeStrength, a.nocodeLimit, false],
                    [MousePointerClick, a.lowcode, a.lowcodeTools, a.lowcodeStrength, a.lowcodeLimit, false],
                    [Code2, a.coding, a.codingTools, a.codingStrength, a.codingLimit, true],
                  ] as const).map(([Icon, n, tools, s, l, current], i) => (
                    <tr key={i} className={current ? 'bg-teal-soft/60' : ''}>
                      <th scope="row" className="px-4 py-4 align-top font-semibold"><span className="inline-flex items-center gap-2"><Icon size={16} className="text-teal" aria-hidden />{t(n)}</span></th>
                      <td className="px-4 py-4 align-top text-ink-2">{t(tools)}</td>
                      <td className="px-4 py-4 align-top text-ink-2">{t(s)}</td>
                      <td className="px-4 py-4 align-top text-ink-2">{t(l)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-ink-3">{t(a.stackNote)}</p>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal as="section" id="credits" className="wrap mt-20 scroll-mt-32" aria-labelledby="credits-title">
        <h2 id="credits-title" className="eyebrow-muted border-b border-line pb-2">{t(ui.footer.credits)} · Wikimedia Commons</h2>
        <ul className="mt-3 grid gap-x-8 gap-y-1.5 text-[12.5px] text-ink-3 sm:grid-cols-2 lg:grid-cols-3">
          {credits.map(([id, p]) => (
            <li key={id} className="truncate"><span className="font-mono text-ink-2">{id}</span> — <a href={p.page} target="_blank" rel="noreferrer" className="hover:text-teal hover:underline">{p.author}</a> · {p.license}</li>
          ))}
        </ul>
      </ScrollReveal>

      <CrossLinks links={[
        { to: '/tours', eyebrow: ui.nav.tours, title: ui.pageTitle.tours },
        { to: '/contact', eyebrow: ui.nav.contact, title: ui.contact.formTitle },
      ]} />
    </>
  );
}

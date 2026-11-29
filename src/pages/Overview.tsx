import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { pages } from '../routes';
import { topologies } from '../data/topologies';
import { useSession } from '../state/session';
import { useTitle } from '../components/Page';

export default function Overview() {
  const { t, lang } = useI18n();
  const o = ui.overview;
  const { topology, readiness, etl } = useSession();
  useTitle(t(ui.nav.overview));
  const topo = topologies.find((x) => x.id === topology) ?? topologies[0];
  const etlOn = Object.values(etl).filter(Boolean).length;
  const levelLabel = { blocked: ui.gov.levelBlocked, pilot: ui.gov.levelPilot, ready: ui.gov.levelReady }[readiness.level];
  const levelColor = { blocked: 'bg-crimson', pilot: 'bg-amber', ready: 'bg-accent' }[readiness.level];

  return (
    <div>
      {/* Hero: editorial split */}
      <section className="wrap grid gap-12 pb-16 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-24">
        <div className="lg:col-span-8">
          <p className="eyebrow-accent">{t(o.eyebrow)}</p>
          <h1 className="display mt-6 text-[40px] leading-[1.02] sm:text-[60px] lg:text-[76px]">{t(o.title)}</h1>
          <p className="mt-8 max-w-2xl text-[16px] leading-[1.6] text-ink-2 sm:text-[17px]">{t(o.lead)}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/workbench" className="btn-solid">{t(o.ctaWorkbench)} <ArrowRight size={16} aria-hidden /></Link>
            <Link to="/topologies" className="btn-line">{t(o.ctaTopologies)}</Link>
          </div>
        </div>

        {/* Session state */}
        <aside className="self-end lg:col-span-4" aria-label={t(o.session)}>
          <div className="border-t-2 border-ink">
            <div className="flex items-baseline justify-between py-3">
              <span className="eyebrow">{t(o.session)}</span>
              <span className="font-mono text-[10.5px] text-ink-4">{t(o.sessionNote)}</span>
            </div>
            <dl className="divide-y divide-rule border-y border-rule text-[13.5px]">
              <Link to="/topologies" className="group flex items-center justify-between gap-4 py-3.5">
                <dt className="text-ink-3">{t(o.activeTopology)}</dt>
                <dd className="flex items-center gap-2 text-right font-medium text-ink group-hover:text-accent">
                  <span className="font-mono">{topo.id}</span> {t(topo.name)}
                </dd>
              </Link>
              <Link to="/governance" className="group block py-3.5">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-3">{t(o.readiness)}</dt>
                  <dd className="num font-mono text-[15px] font-semibold text-ink group-hover:text-accent">{readiness.score}%</dd>
                </div>
                <div className="mt-2 h-[3px] bg-sunk"><div className={`h-full ${levelColor} transition-all`} style={{ width: `${readiness.score}%` }} /></div>
                <div className="mt-1.5 text-[12px] text-ink-3">{t(levelLabel)}</div>
              </Link>
              <Link to="/data-etl" className="group flex items-center justify-between gap-4 py-3.5">
                <dt className="text-ink-3">{t(o.etlSteps)}</dt>
                <dd className="num font-mono font-medium text-ink group-hover:text-accent">{etlOn} / 4</dd>
              </Link>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-ink-3">{t(o.language)}</dt>
                <dd className="font-mono font-medium text-ink">{lang === 'kz' ? 'Қазақша · KZ' : 'Русский · RU'}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </section>

      {/* Facts strip */}
      <section className="border-y border-ink bg-paper" aria-label={t(o.facts)}>
        <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
          {([['4', o.kpi1], ['3', o.kpi2], ['12', o.kpi3], ['8', o.kpi4]] as const).map(([v, l], i) => (
            <div key={i} className={`flex flex-col-reverse border-rule py-6 ${['pr-4', 'border-l pl-6 lg:pl-8', 'border-t pr-4 lg:border-l lg:border-t-0 lg:pl-8', 'border-l border-t pl-6 lg:border-t-0 lg:pl-8'][i]}`}>
              <dt className="mt-1 text-[13px] text-ink-3">{t(l)}</dt>
              <dd className="display num font-mono text-[34px] leading-none">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Workspaces index */}
      <section className="wrap py-20 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 className="eyebrow lg:sticky lg:top-24">{t(o.workspaces)}</h2>
          </div>
          <ol className="border-t border-ink lg:col-span-9">
            {pages.map((p) => (
              <li key={p.key} className="border-b border-rule">
                <Link to={p.path} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:gap-x-6">
                  <span className="font-mono text-[12px] text-ink-4 group-hover:text-accent">{p.index}</span>
                  <span className="display text-[20px] leading-tight transition-colors group-hover:text-accent sm:text-[24px]">{t(p.name)}</span>
                  <ArrowUpRight size={20} strokeWidth={1.5} className="row-span-2 self-center text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent sm:order-last sm:row-span-1" aria-hidden />
                  <span className="col-start-2 text-[13.5px] leading-[1.55] text-ink-3 sm:col-start-auto">{t(p.desc)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* System flow */}
      <section className="border-t border-rule bg-sunk/60 py-20 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="eyebrow">{t(o.flow)}</h2>
            <p className="mt-4 max-w-sm text-[15px] leading-[1.6] text-ink-2">{t(o.flowLead)}</p>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-7">
            {o.stages.map((s, i) => (
              <li key={i} className="relative border-t border-ink pb-6 pr-3 pt-4 lg:pb-0">
                <span className="absolute -top-[4px] left-0 h-[7px] w-[7px] bg-accent" aria-hidden />
                <div className="font-mono text-[11px] text-ink-4">{String(i + 1).padStart(2, '0')}</div>
                <div className="mt-1 text-[14.5px] font-semibold text-ink">{t(s.t)}</div>
                <div className="mt-1 text-[12px] leading-snug text-ink-3">{t(s.d)}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

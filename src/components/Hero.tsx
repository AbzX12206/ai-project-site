import { ArrowRight, Network } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { layers } from '../data/modules';

export default function Hero() {
  const { t } = useI18n();
  const h = ui.hero;
  const kpis = [
    [h.kpi1v, h.kpi1],
    [h.kpi2v, h.kpi2],
    [h.kpi3v, h.kpi3],
    [h.kpi4v, h.kpi4],
  ] as const;

  return (
    <section id="top" className="grid-bg relative border-b border-slate-200">
      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div className="min-w-0">
          <p className="kicker">{t(h.eyebrow)}</p>
          <h1 className="mt-3 text-[28px] font-semibold leading-[1.15] tracking-tight text-ink-900 sm:text-4xl lg:text-[44px]">{t(h.title)}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px]">{t(h.lead)}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#workbench" className="btn-primary">
              {t(h.ctaWorkbench)} <ArrowRight size={16} aria-hidden />
            </a>
            <a href="#topologies" className="btn-ghost">
              <Network size={16} aria-hidden /> {t(h.ctaTopologies)}
            </a>
          </div>
        </div>

        {/* Architecture stack preview */}
        <div className="panel min-w-0 self-start p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between">
            <span className="label">AI SYSTEM HUB · stack</span>
            <span className="font-mono text-[11px] text-slate-400">v2.6</span>
          </div>
          <ol className="mt-4 space-y-2">
            {[...layers].reverse().map((l) => (
              <li key={l.id}>
                <a href="#architecture" className="group flex items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40">
                  <span className="font-mono text-xs font-semibold text-indigo-700">L{l.index}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-900">{t(l.title)}</span>
                    <span className="block truncate text-[11.5px] text-slate-500">{l.modules.map((m) => m.code).join(' · ')}</span>
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-4 border-t border-slate-200 pt-3">
            <span className="label">{t(h.lifecycle)}</span>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              {h.stages.map((s, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-700">{t(s)}</span>
                  {i < h.stages.length - 1 && <span className="text-slate-300" aria-hidden>→</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white">
        <dl className="container-page grid grid-cols-2 divide-slate-200 lg:grid-cols-4 lg:divide-x">
          {kpis.map(([v, label], i) => (
            <div key={i} className={`flex flex-col-reverse px-1 py-5 sm:px-4 ${i % 2 === 1 ? 'pl-4 border-l border-slate-200 lg:border-l-0' : ''} ${i < 2 ? 'border-b border-slate-200 lg:border-b-0' : ''}`}>
              <dt className="mt-1 text-[13px] leading-snug text-slate-600">{t(label)}</dt>
              <dd className="font-mono text-2xl font-semibold text-ink-900 sm:text-3xl">{t(v)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

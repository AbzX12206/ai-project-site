import { Fragment, useEffect, useState } from 'react';
import { CircleCheck, OctagonAlert, Timer } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { topologies, type Level, type TopoNode, type Topology } from '../data/topologies';
import { SectionHead } from './ui';

const kindStyle: Record<TopoNode['kind'], string> = {
  io: 'border-slate-300 bg-white',
  process: 'border-sky-300 bg-sky-50',
  store: 'border-violet-300 bg-violet-50',
  model: 'border-indigo-400 bg-indigo-50',
  guard: 'border-amber-300 bg-amber-50',
};
const kindDot: Record<TopoNode['kind'], string> = {
  io: 'bg-slate-400', process: 'bg-sky-500', store: 'bg-violet-500', model: 'bg-indigo-600', guard: 'bg-amber-500',
};

function Connector({ async }: { async: boolean }) {
  const color = async ? 'text-amber-500' : 'text-indigo-500';
  return (
    <>
      {/* horizontal (desktop) */}
      <div className={`hidden flex-1 items-center lg:flex ${color}`} aria-hidden>
        <div className="flow-h h-0.5 min-w-[16px] flex-1" />
        <svg width="7" height="10" viewBox="0 0 7 10" className="-ml-px shrink-0"><path d="M0 0l7 5-7 5z" fill="currentColor" /></svg>
      </div>
      {/* vertical (mobile / tablet) */}
      <div className={`flex flex-col items-center py-0.5 lg:hidden ${color}`} aria-hidden>
        <div className="flow-v h-5 w-0.5" />
        <svg width="10" height="7" viewBox="0 0 10 7" className="-mt-px"><path d="M0 0l5 7 5-7z" fill="currentColor" /></svg>
      </div>
    </>
  );
}

function LevelBar({ label, level, good, value }: { label: string; level: Level; good: 'low' | 'high'; value?: string }) {
  const { t } = useI18n();
  const w = { low: 'w-1/3', medium: 'w-2/3', high: 'w-full' }[level];
  const score = good === 'low' ? { low: 2, medium: 1, high: 0 }[level] : { low: 0, medium: 1, high: 2 }[level];
  const color = ['bg-rose-500', 'bg-amber-500', 'bg-emerald-500'][score];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
        <span className="text-slate-600">{label}</span>
        <span className="font-mono text-[11.5px] font-medium text-ink-900">{value ?? t(ui.topo[level])}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-slate-100">
        <div className={`h-1.5 rounded-full ${w} ${color} transition-all duration-300`} />
      </div>
    </div>
  );
}

export default function Topologies({ active, setActive }: { active: Topology['id']; setActive: (id: Topology['id']) => void }) {
  const { t } = useI18n();
  const tp = ui.topo;
  const topo = topologies.find((x) => x.id === active) ?? topologies[0];
  const [nodeId, setNodeId] = useState<string>(topo.nodes[0].id);
  useEffect(() => setNodeId(topo.nodes[0].id), [topo]);
  const node = topo.nodes.find((n) => n.id === nodeId) ?? topo.nodes[0];

  return (
    <section id="topologies" className="border-b border-slate-200 bg-slate-50/60 py-14 sm:py-20">
      <div className="container-page">
        <SectionHead kicker={t(tp.kicker)} title={t(tp.title)} lead={t(tp.lead)} />

        <div className="mt-8 grid gap-2 sm:grid-cols-3" role="tablist" aria-label={t(tp.title)}>
          {topologies.map((x) => {
            const on = x.id === topo.id;
            return (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="topology-panel"
                onClick={() => setActive(x.id)}
                className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                  on ? 'border-ink-700 bg-white shadow-sm ring-1 ring-ink-700' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-sm font-bold ${on ? 'bg-ink-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {x.id}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold leading-snug text-ink-900">{t(x.name)}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-slate-500">{t(x.short)}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div id="topology-panel" role="tabpanel" className="mt-4 grid gap-4 xl:grid-cols-[1fr_300px]">
          <div className="panel min-w-0 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="label">{t(tp.flow)}</span>
              <span className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                <Timer size={12} aria-hidden /> {t(tp.budget)}: {topo.budget}
              </span>
            </div>

            <div key={topo.id} className="fade-in mt-5 flex flex-col items-stretch lg:flex-row lg:items-center">
              {topo.nodes.map((n, i) => (
                <Fragment key={n.id}>
                  {i > 0 && <Connector async={n.latency === 'async'} />}
                  <button
                    type="button"
                    onClick={() => setNodeId(n.id)}
                    aria-pressed={n.id === node.id}
                    className={`relative min-w-0 rounded-md border px-3 py-2.5 text-left transition-all lg:w-[124px] lg:shrink-0 ${kindStyle[n.kind]} ${
                      n.id === node.id ? 'ring-2 ring-ink-700 ring-offset-1' : 'hover:shadow-sm'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${kindDot[n.kind]}`} aria-hidden />
                      <span className="font-mono text-[10px] text-slate-500">{String(i + 1).padStart(2, '0')}</span>
                      <span className="ml-auto font-mono text-[10px] text-slate-500 lg:hidden">{n.latency}</span>
                    </span>
                    <span className="mt-1 block text-[12.5px] font-semibold leading-tight text-ink-900">{t(n.label)}</span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-500">{n.tech}</span>
                  </button>
                </Fragment>
              ))}
            </div>

            <div className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1fr_auto]" aria-live="polite">
              <div className="min-w-0">
                <div className="label">{t(tp.node)} · {String(topo.nodes.indexOf(node) + 1).padStart(2, '0')}</div>
                <div className="mt-1 text-[15px] font-semibold text-ink-900">{t(node.label)}</div>
                <dl className="mt-3 grid gap-2 text-[13px]">
                  <div><dt className="inline font-medium text-slate-500">{t(tp.nodeRole)}: </dt><dd className="inline text-slate-800">{t(node.role)}</dd></div>
                  <div><dt className="inline font-medium text-slate-500">{t(tp.nodeControl)}: </dt><dd className="inline text-slate-800">{t(node.control)}</dd></div>
                </dl>
              </div>
              <div className="flex items-start sm:flex-col sm:items-end">
                <span className="label mr-2 sm:mr-0">{t(tp.nodeLatency)}</span>
                <span className="font-mono text-lg font-semibold text-ink-900">{node.latency}</span>
              </div>
            </div>
          </div>

          <aside className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
            <div className="panel p-4">
              <div className="label">{t(tp.profile)}</div>
              <div className="mt-3 space-y-3">
                <LevelBar label={t(tp.latency)} level={topo.profile.latency.level} good="low" value={topo.profile.latency.value} />
                <LevelBar label={t(tp.freshness)} level={topo.profile.freshness.level} good="high" value={t(topo.profile.freshness.value)} />
                <LevelBar label={t(tp.cost)} level={topo.profile.cost} good="low" />
                <LevelBar label={t(tp.complexity)} level={topo.profile.complexity} good="low" />
              </div>
            </div>
            <div className="panel p-4">
              <div className="label">{t(tp.useCases)}</div>
              <ul className="mt-2 space-y-1.5">
                {topo.useCases.map((u, i) => (
                  <li key={i} className="flex gap-2 text-[13px] text-slate-700">
                    <CircleCheck size={15} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden /> {t(u)}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_300px]">
          <div className="panel p-4">
            <div className="label">{t(tp.guidance)}</div>
            <ol className="mt-2 space-y-2">
              {topo.guidance.map((g, i) => (
                <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-slate-700">
                  <span className="font-mono text-[11px] font-semibold text-indigo-700">{String(i + 1).padStart(2, '0')}</span> {t(g)}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-rose-700">
              <OctagonAlert size={14} aria-hidden /> {t(tp.antiPattern)}
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-rose-900">{t(topo.antiPattern)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

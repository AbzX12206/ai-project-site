import { Fragment, useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { topologies, type Level, type TopoNode } from '../data/topologies';
import { useSession } from '../state/session';
import { NextStep, PageHeader } from '../components/Page';
import { Rubric } from '../components/ui';

const kindMark: Record<TopoNode['kind'], string> = {
  io: 'border-ink-3', process: 'border-ink', store: 'border-ink', model: 'border-accent', guard: 'border-amber',
};
const kindTop: Record<TopoNode['kind'], string> = {
  io: 'bg-ink-4', process: 'bg-ink-2', store: 'bg-ink-2', model: 'bg-accent', guard: 'bg-amber',
};

function Connector({ async }: { async: boolean }) {
  const color = async ? 'text-amber' : 'text-ink-2';
  return (
    <>
      <div className={`hidden w-5 shrink-0 items-center xl:flex ${color}`} aria-hidden>
        <div className="flow-h h-[1.5px] flex-1" />
        <svg width="6" height="9" viewBox="0 0 6 9" className="shrink-0"><path d="M0 0l6 4.5L0 9z" fill="currentColor" /></svg>
      </div>
      <div className={`ml-5 flex flex-col items-start xl:hidden ${color}`} aria-hidden>
        <div className="flow-v ml-[3.5px] h-5 w-[1.5px]" />
        <svg width="9" height="6" viewBox="0 0 9 6"><path d="M0 0l4.5 6L9 0z" fill="currentColor" /></svg>
      </div>
    </>
  );
}

const levelScore = (level: Level, good: 'low' | 'high') => (good === 'low' ? { low: 2, medium: 1, high: 0 } : { low: 0, medium: 1, high: 2 })[level];

function ProfileRow({ label, level, good, value }: { label: string; level: Level; good: 'low' | 'high'; value: string }) {
  const s = levelScore(level, good);
  const color = ['bg-crimson', 'bg-amber', 'bg-accent'][s];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-rule py-3 sm:grid-cols-[12rem_minmax(0,1fr)_9rem]">
      <span className="text-[13.5px] text-ink-2">{label}</span>
      <span className="order-last col-span-2 flex gap-1 sm:order-none sm:col-span-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-[5px] flex-1 ${i <= { low: 0, medium: 1, high: 2 }[level] ? color : 'bg-sunk'}`} />
        ))}
      </span>
      <span className="text-right font-mono text-[12px] font-medium text-ink">{value}</span>
    </div>
  );
}

export default function Topologies() {
  const { t } = useI18n();
  const tp = ui.topo;
  const { topology: active, setTopology } = useSession();
  const topo = topologies.find((x) => x.id === active) ?? topologies[0];
  const [nodeId, setNodeId] = useState<string>(topo.nodes[0].id);
  useEffect(() => setNodeId(topo.nodes[0].id), [topo]);
  const node = topo.nodes.find((n) => n.id === nodeId) ?? topo.nodes[0];
  const nodeIdx = topo.nodes.indexOf(node);
  const lv = (l: Level) => t(tp[l]);

  return (
    <>
      <PageHeader route="topologies" lead={t(tp.lead)} />

      <div className="wrap mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Selector + comparison */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <Rubric>{t(tp.choose)}</Rubric>
            <div role="tablist" aria-label={t(tp.choose)}>
              {topologies.map((x) => {
                const on = x.id === topo.id;
                return (
                  <button
                    key={x.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="topology-panel"
                    onClick={() => setTopology(x.id)}
                    className={`grid w-full grid-cols-[2.25rem_1fr] gap-x-3 border-b border-rule py-4 text-left transition-colors ${on ? '' : 'hover:bg-paper'}`}
                  >
                    <span className={`flex h-9 w-9 items-center justify-center font-mono text-[15px] font-bold ${on ? 'bg-accent text-canvas' : 'border border-rule-strong text-ink-3'}`}>{x.id}</span>
                    <span className="min-w-0">
                      <span className={`block text-[15.5px] leading-snug ${on ? 'font-semibold text-ink' : 'font-medium text-ink-2'}`}>{t(x.name)}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-3">{t(x.short)}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-10">
              <Rubric>{t(tp.compare)}</Rubric>
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="text-left font-mono text-[10.5px] uppercase text-ink-4">
                    <th scope="col" className="py-2 font-normal"><span className="sr-only">{t(tp.tradeoffs)}</span></th>
                    {topologies.map((x) => <th key={x.id} scope="col" className={`py-2 text-center font-semibold ${x.id === topo.id ? 'text-accent' : ''}`}>{x.id}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {([
                    [tp.latency, (x: (typeof topologies)[number]) => x.profile.latency.value],
                    [tp.freshness, (x: (typeof topologies)[number]) => lv(x.profile.freshness.level)],
                    [tp.cost, (x: (typeof topologies)[number]) => lv(x.profile.cost)],
                    [tp.complexity, (x: (typeof topologies)[number]) => lv(x.profile.complexity)],
                  ] as const).map(([label, get]) => (
                    <tr key={label.ru} className="border-t border-rule">
                      <th scope="row" className="py-2 pr-2 text-left font-normal text-ink-3">{t(label)}</th>
                      {topologies.map((x) => (
                        <td key={x.id} className={`px-1 py-2 text-center font-mono text-[11px] ${x.id === topo.id ? 'bg-accent-soft font-semibold text-ink' : 'text-ink-2'}`}>{get(x)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </aside>

        {/* Workspace */}
        <div id="topology-panel" role="tabpanel" className="min-w-0 lg:col-span-8">
          <Rubric meta={<>{t(tp.budget)}: <span className="text-ink">{topo.budget}</span></>}>{t(tp.flow)} · {topo.id}</Rubric>

          <div key={topo.id} className="fade-in mt-6 flex flex-col items-stretch xl:flex-row">
            {topo.nodes.map((n, i) => (
              <Fragment key={n.id}>
                {i > 0 && <Connector async={n.latency === 'async'} />}
                <button
                  type="button"
                  onClick={() => setNodeId(n.id)}
                  aria-pressed={n.id === node.id}
                  className={`relative min-w-0 border bg-paper px-3 pb-2.5 pt-3 text-left transition-colors xl:flex-1 ${
                    n.id === node.id ? 'border-ink bg-canvas shadow-[3px_3px_0_0_#111318]' : `${kindMark[n.kind]} hover:bg-canvas`
                  }`}
                >
                  <span className={`absolute inset-x-0 top-0 h-[3px] ${kindTop[n.kind]}`} aria-hidden />
                  <span className="flex items-baseline justify-between gap-2 font-mono text-[10px] text-ink-4">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span className="xl:hidden">{n.latency}</span>
                  </span>
                  <span className="mt-1 block text-[12.5px] font-semibold leading-tight text-ink">{t(n.label)}</span>
                  <span className="mt-1 block truncate font-mono text-[10px] text-ink-3" title={n.tech}>{n.tech}</span>
                </button>
              </Fragment>
            ))}
          </div>

          <div className="mt-8 grid gap-6 border-y border-ink py-6 sm:grid-cols-[minmax(0,1fr)_auto]" aria-live="polite">
            <div className="min-w-0">
              <div className="eyebrow">{t(tp.node)} {String(nodeIdx + 1).padStart(2, '0')} · <span className="normal-case tracking-normal">{node.tech}</span></div>
              <div className="display mt-2 text-[24px] leading-tight">{t(node.label)}</div>
              <dl className="mt-4 grid gap-3 text-[14px] leading-[1.55] sm:grid-cols-2 sm:gap-8">
                <div><dt className="eyebrow">{t(tp.nodeRole)}</dt><dd className="mt-1 text-ink">{t(node.role)}</dd></div>
                <div><dt className="eyebrow">{t(tp.nodeControl)}</dt><dd className="mt-1 text-ink">{t(node.control)}</dd></div>
              </dl>
            </div>
            <div className="sm:border-l sm:border-rule sm:pl-8 sm:text-right">
              <div className="eyebrow">{t(tp.nodeLatency)}</div>
              <div className="num mt-1 font-mono text-[28px] font-semibold leading-none text-ink">{node.latency === 'async' ? '∥' : node.latency}</div>
              {node.latency === 'async' && <div className="mt-1 text-[12px] text-amber">{t(tp.async)}</div>}
            </div>
          </div>

          <section className="mt-12">
            <Rubric>{t(tp.profile)}</Rubric>
            <ProfileRow label={t(tp.latency)} level={topo.profile.latency.level} good="low" value={topo.profile.latency.value} />
            <ProfileRow label={t(tp.freshness)} level={topo.profile.freshness.level} good="high" value={t(topo.profile.freshness.value)} />
            <ProfileRow label={t(tp.cost)} level={topo.profile.cost} good="low" value={lv(topo.profile.cost)} />
            <ProfileRow label={t(tp.complexity)} level={topo.profile.complexity} good="low" value={lv(topo.profile.complexity)} />
          </section>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            <section>
              <Rubric>{t(tp.useCases)}</Rubric>
              <ul>
                {topo.useCases.map((u, i) => (
                  <li key={i} className="flex gap-3 border-b border-rule py-2.5 text-[14px] text-ink"><span className="font-mono text-[11px] text-accent">→</span>{t(u)}</li>
                ))}
              </ul>
            </section>
            <section>
              <Rubric>{t(tp.guidance)}</Rubric>
              <ol>
                {topo.guidance.map((g, i) => (
                  <li key={i} className="flex gap-3 border-b border-rule py-2.5 text-[14px] leading-[1.55] text-ink">
                    <span className="font-mono text-[11px] text-ink-4">{String(i + 1).padStart(2, '0')}</span>{t(g)}
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="callout mt-10 border-crimson">
            <div className="font-mono text-[11px] uppercase tracking-wider text-crimson">{t(tp.antiPattern)}</div>
            <p className="mt-1.5 max-w-2xl text-[14.5px] leading-[1.6] text-ink">{t(topo.antiPattern)}</p>
          </div>
        </div>
      </div>

      <NextStep route="topologies" />
    </>
  );
}

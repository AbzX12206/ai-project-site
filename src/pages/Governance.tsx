import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useI18n, type L } from '../i18n';
import { ui } from '../i18n/ui';
import { auditItems } from '../data/governance';
import { topologies } from '../data/topologies';
import { useSession } from '../state/session';
import { CodeBlock, Rubric, copyText } from '../components/ui';
import { NextStep, PageHeader } from '../components/Page';

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Semi-circular readiness gauge with 50% / 85% threshold ticks. */
function Gauge({ value, color }: { value: number; color: string }) {
  const r = 80;
  const c = Math.PI * r;
  const tick = (p: number, len = 10) => {
    const a = Math.PI * (1 - p / 100);
    return { x1: 100 + (r + 9) * Math.cos(a), y1: 96 - (r + 9) * Math.sin(a), x2: 100 + (r + 9 + len) * Math.cos(a), y2: 96 - (r + 9 + len) * Math.sin(a) };
  };
  return (
    <svg viewBox="0 0 200 110" className="w-full max-w-[260px]" role="img" aria-label={`${value}%`}>
      <path d="M20 96 A80 80 0 0 1 180 96" fill="none" stroke="#E8E5DE" strokeWidth="12" />
      <path d="M20 96 A80 80 0 0 1 180 96" fill="none" stroke={color} strokeWidth="12" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: 'stroke-dashoffset 400ms ease, stroke 300ms' }} />
      {[0, 50, 85, 100].map((p) => <line key={p} {...tick(p, p === 50 || p === 85 ? 9 : 5)} stroke="#111318" strokeWidth="1" />)}
      <text x="100" y="90" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="38" fontWeight="600" fill="#111318">{value}</text>
      <text x="100" y="106" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="10" fill="#6B6E76">/ 100</text>
    </svg>
  );
}

export default function Governance() {
  const { t, lang } = useI18n();
  const g = ui.gov;
  const { checks, setChecks, system, setSystem, owner, setOwner, readiness, topology, etl } = useSession();
  const [format, setFormat] = useState<'md' | 'json'>('md');
  const [flash, setFlash] = useState<string | null>(null);
  const { score, criticalOpen, level } = readiness;
  const meta = {
    blocked: { label: g.levelBlocked, color: '#9F1239', cls: 'border-crimson text-crimson' },
    pilot: { label: g.levelPilot, color: '#B45309', cls: 'border-amber text-amber' },
    ready: { label: g.levelReady, color: '#0F5C4C', cls: 'border-accent text-accent' },
  }[level];
  const topo = topologies.find((x) => x.id === topology) ?? topologies[0];
  const ref = (r: string | L) => (typeof r === 'string' ? r : t(r));
  const done = auditItems.filter((i) => checks[i.id]).length;

  const exportData = useMemo(() => {
    const sys = system.trim() || t(g.systemDefault);
    const own = owner.trim() || t(g.ownerDefault);
    const now = new Date().toISOString();
    const json = {
      schema: 'qazai-ops/audit-summary@1',
      generated_at: now,
      language: lang,
      system: sys,
      owner: own,
      architecture: { topology: topo.id, topology_name: t(topo.name), latency_budget: topo.budget, pipeline: topo.nodes.map((n) => t(n.label)) },
      etl_steps: etl,
      readiness: { score, max: 100, level, label: t(meta.label), critical_open: criticalOpen.map((i) => i.id) },
      checklist: auditItems.map((i) => ({ id: i.id, title: t(i.title), weight: i.weight, critical: i.critical, done: !!checks[i.id], evidence: t(i.evidence), reference: ref(i.ref) })),
    };
    const md = [
      `# ${t(g.title)}`,
      '',
      `- **${t(g.systemName)}:** ${sys}`,
      `- **${t(g.owner)}:** ${own}`,
      `- **${t(g.topology)}:** ${topo.id} — ${t(topo.name)} (${topo.budget})`,
      `- **${t(g.score)}:** ${score}% — ${t(meta.label)}`,
      `- **${t(g.generated)}:** ${now}`,
      '',
      `\`${topo.nodes.map((n) => t(n.label)).join(' → ')}\``,
      '',
      `| # | ${t(g.item)} | ${t(g.weight)} | ${t(g.critical)} | ✓ |`,
      '|---|---|---|---|---|',
      ...auditItems.map((i, n) => `| ${n + 1} | ${t(i.title)} | ${i.weight} | ${i.critical ? '●' : ''} | ${checks[i.id] ? '✅' : '⬜'} |`),
      '',
      ...(criticalOpen.length ? [`## ${t(g.criticalOpen)}`, '', ...criticalOpen.map((i) => `- ${t(i.title)} — ${t(g.evidence)}: ${t(i.evidence)} (${ref(i.ref)})`), ''] : []),
    ].join('\n');
    return { json: JSON.stringify(json, null, 2), md };
  }, [checks, system, owner, topo, lang, score, level, etl, t]);

  const notify = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(null), 1600);
  };

  return (
    <>
      <PageHeader route="governance" lead={t(g.lead)} />

      <div className="wrap mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-8">
          <Rubric meta={<><span className="num text-ink">{done}</span> / {auditItems.length} {t(g.done)}</>}>{t(g.checklist)}</Rubric>
          <ol>
            {auditItems.map((item, n) => {
              const on = !!checks[item.id];
              return (
                <li key={item.id}>
                  <label className="grid cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-5 has-[:focus-visible]:bg-accent-soft sm:grid-cols-[2rem_1.5rem_minmax(0,1fr)]">
                    <span className="hidden pt-0.5 font-mono text-[11px] text-ink-4 sm:block">{String(n + 1).padStart(2, '0')}</span>
                    <input type="checkbox" className="sr-only" checked={on} onChange={(e) => setChecks((c) => ({ ...c, [item.id]: e.target.checked }))} />
                    <span className={`mt-0.5 flex h-[18px] w-[18px] items-center justify-center border ${on ? 'border-accent bg-accent text-canvas' : 'border-ink-3 bg-paper'}`} aria-hidden>
                      {on && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className={`text-[15.5px] font-semibold leading-snug ${on ? 'text-ink' : 'text-ink'}`}>{t(item.title)}</span>
                        {item.critical && <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-crimson">{t(g.critical)}</span>}
                        <span className="num ml-auto font-mono text-[11px] text-ink-4">{t(g.weight)} {item.weight}</span>
                      </span>
                      <span className="mt-1.5 block max-w-2xl text-[13.5px] leading-[1.6] text-ink-2">{t(item.desc)}</span>
                      <span className="mt-2.5 grid gap-1 text-[12px] sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
                        <span className="text-ink-3"><span className="text-ink-2">{t(g.evidence)}:</span> {t(item.evidence)}</span>
                        <span className="font-mono text-[11px] text-accent">{ref(item.ref)}</span>
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-10 lg:sticky lg:top-24">
            <section>
              <Rubric>{t(g.score)}</Rubric>
              <div className="mt-5 flex justify-center"><Gauge value={score} color={meta.color} /></div>
              <p className={`callout mt-4 text-[14px] font-semibold ${meta.cls}`} aria-live="polite">{t(meta.label)}</p>
              {criticalOpen.length > 0 && (
                <div className="mt-5">
                  <div className="eyebrow !text-crimson">{t(g.criticalOpen)} · {criticalOpen.length}</div>
                  <ul className="mt-2 text-[13px] text-ink-2">
                    {criticalOpen.map((i) => <li key={i.id} className="border-b border-rule py-1.5">{t(i.title)}</li>)}
                  </ul>
                </div>
              )}
            </section>

            <section className="space-y-5">
              <Rubric>{t(g.meta)}</Rubric>
              <div>
                <label htmlFor="audit-system" className="eyebrow">{t(g.systemName)}</label>
                <input id="audit-system" value={system} onChange={(e) => setSystem(e.target.value)} placeholder={t(g.systemDefault)} maxLength={80} className="field" />
              </div>
              <div>
                <label htmlFor="audit-owner" className="eyebrow">{t(g.owner)}</label>
                <input id="audit-owner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder={t(g.ownerDefault)} maxLength={80} className="field" />
              </div>
              <div className="text-[13px] text-ink-2"><span className="eyebrow mr-2">{t(g.topology)}</span><span className="font-mono text-ink">{topo.id}</span> · {t(topo.name)}</div>
            </section>

            <section>
              <Rubric>{t(g.exportTitle)}</Rubric>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" className="btn-solid btn-sm" onClick={() => { download(`audit-summary-${lang}.json`, exportData.json, 'application/json'); notify(t(g.downloaded)); }}>{t(g.exportJson)}</button>
                <button type="button" className="btn-solid btn-sm" onClick={() => { download(`audit-summary-${lang}.md`, exportData.md, 'text/markdown'); notify(t(g.downloaded)); }}>{t(g.exportMd)}</button>
                <button type="button" className="btn-line btn-sm" onClick={async () => { if (await copyText(format === 'md' ? exportData.md : exportData.json)) notify(t(ui.wb.copied)); }}>{t(g.copySummary)} · {format === 'md' ? 'MD' : 'JSON'}</button>
                <button type="button" className="btn-line btn-sm" onClick={() => setChecks({})}>{t(g.resetAudit)}</button>
              </div>
              <div className="mt-2 h-4 font-mono text-[11px] text-accent" aria-live="polite">{flash}</div>
            </section>
          </div>
        </aside>
      </div>

      <div className="wrap mt-14">
        <Rubric
          meta={
            <div className="seg">
              {(['md', 'json'] as const).map((f) => (
                <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className={`seg-btn ${format === f ? 'bg-ink text-canvas' : 'text-ink-3 hover:text-ink'}`}>
                  {f === 'md' ? 'Markdown' : 'JSON'}
                </button>
              ))}
            </div>
          }
        >
          {t(g.preview)}
        </Rubric>
        <CodeBlock className="mt-4" title={format === 'md' ? 'audit-summary.md' : 'audit-summary.json'} code={format === 'md' ? exportData.md : exportData.json} maxH="max-h-96" />
      </div>

      <NextStep route="governance" />
    </>
  );
}

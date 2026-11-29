import { useMemo, useState } from 'react';
import { Check, ClipboardCheck, Download, FileCode, FileJson, RotateCcw } from 'lucide-react';
import { useI18n, type L } from '../i18n';
import { ui } from '../i18n/ui';
import { auditItems } from '../data/governance';
import { topologies, type Topology } from '../data/topologies';
import { usePersistentState } from '../hooks/usePersistentState';
import { SectionHead, copyText } from './ui';

type Checks = Record<string, boolean>;
const isChecks = (v: unknown): v is Checks => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');
const isStr = (v: unknown): v is string => typeof v === 'string';

function Gauge({ value, color }: { value: number; color: string }) {
  const r = 52;
  const c = Math.PI * r; // half circle
  return (
    <svg viewBox="0 0 128 74" className="w-full max-w-[220px]" role="img" aria-label={`${value}%`}>
      <path d="M12 66 A52 52 0 0 1 116 66" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M12 66 A52 52 0 0 1 116 66"
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        style={{ transition: 'stroke-dashoffset 400ms ease, stroke 300ms' }}
      />
      {[0, 25, 50, 75, 100].map((tick) => {
        const a = Math.PI * (1 - tick / 100);
        return <line key={tick} x1={64 + 40 * Math.cos(a)} y1={66 - 40 * Math.sin(a)} x2={64 + 36 * Math.cos(a)} y2={66 - 36 * Math.sin(a)} stroke="#94a3b8" strokeWidth="1" />;
      })}
      <text x="64" y="60" textAnchor="middle" className="fill-ink-900 font-mono" fontSize="22" fontWeight="600">{value}%</text>
    </svg>
  );
}

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Governance({ topology }: { topology: Topology['id'] }) {
  const { t, lang } = useI18n();
  const g = ui.gov;
  const [checks, setChecks] = usePersistentState<Checks>('qazai.audit', {}, isChecks);
  const [system, setSystem] = usePersistentState<string>('qazai.audit.system', '', isStr);
  const [owner, setOwner] = usePersistentState<string>('qazai.audit.owner', '', isStr);
  const [format, setFormat] = useState<'json' | 'md'>('md');
  const [flash, setFlash] = useState<string | null>(null);

  const score = auditItems.reduce((s, i) => s + (checks[i.id] ? i.weight : 0), 0);
  const criticalOpen = auditItems.filter((i) => i.critical && !checks[i.id]);
  const level = score < 50 || criticalOpen.length >= 2 ? 'blocked' : criticalOpen.length > 0 || score < 85 ? 'pilot' : 'ready';
  const levelMeta = {
    blocked: { label: g.levelBlocked, color: '#e11d48', cls: 'border-rose-300 bg-rose-50 text-rose-800' },
    pilot: { label: g.levelPilot, color: '#d97706', cls: 'border-amber-300 bg-amber-50 text-amber-800' },
    ready: { label: g.levelReady, color: '#059669', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
  }[level];
  const topo = topologies.find((x) => x.id === topology) ?? topologies[0];
  const ref = (r: string | L) => (typeof r === 'string' ? r : t(r));

  const exportData = useMemo(() => {
    const sys = system.trim() || t(g.systemDefault);
    const own = owner.trim() || t(g.ownerDefault);
    const now = new Date().toISOString();
    let etl: Record<string, boolean> | null = null;
    try {
      etl = JSON.parse(window.localStorage.getItem('qazai.etl') ?? 'null');
    } catch {
      etl = null;
    }
    const json = {
      schema: 'qazai-ops/audit-summary@1',
      generated_at: now,
      language: lang,
      system: sys,
      owner: own,
      architecture: { topology: topo.id, topology_name: t(topo.name), latency_budget: topo.budget, pipeline: topo.nodes.map((n) => t(n.label)) },
      etl_steps: etl,
      readiness: { score, max: 100, level, label: t(levelMeta.label), critical_open: criticalOpen.map((i) => i.id) },
      checklist: auditItems.map((i) => ({ id: i.id, title: t(i.title), weight: i.weight, critical: i.critical, done: !!checks[i.id], evidence: t(i.evidence), reference: ref(i.ref) })),
    };
    const md = [
      `# ${t(g.title)}`,
      '',
      `- **${t(g.systemName)}:** ${sys}`,
      `- **${t(g.owner)}:** ${own}`,
      `- **${t(g.topology)}:** ${topo.id} — ${t(topo.name)} (${topo.budget})`,
      `- **${t(g.score)}:** ${score}% — ${t(levelMeta.label)}`,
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
  }, [checks, system, owner, topo, lang, score, level]);

  const notify = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(null), 1600);
  };

  return (
    <section id="governance" className="py-14 sm:py-20">
      <div className="container-page">
        <SectionHead kicker={t(g.kicker)} title={t(g.title)} lead={t(g.lead)} />

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <ol className="space-y-2">
            {auditItems.map((item, n) => {
              const on = !!checks[item.id];
              return (
                <li key={item.id}>
                  <label className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-600 ${on ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={(e) => setChecks((c) => ({ ...c, [item.id]: e.target.checked }))} />
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-400 bg-white'}`} aria-hidden>
                      {on && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono text-[11px] text-slate-400">{String(n + 1).padStart(2, '0')}</span>
                        <span className="text-[14px] font-semibold leading-snug text-ink-900">{t(item.title)}</span>
                        {item.critical && <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700">{t(g.critical)}</span>}
                        <span className="ml-auto font-mono text-[10.5px] text-slate-400">{t(g.weight)} {item.weight}</span>
                      </span>
                      <span className="mt-1 block text-[13px] leading-relaxed text-slate-600">{t(item.desc)}</span>
                      <span className="mt-2 flex flex-col gap-0.5 text-[11.5px] sm:flex-row sm:gap-3">
                        <span className="text-slate-500"><span className="font-medium text-slate-600">{t(g.evidence)}:</span> {t(item.evidence)}</span>
                        <span className="font-mono text-indigo-700 sm:ml-auto sm:shrink-0">{ref(item.ref)}</span>
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>

          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <div className="panel p-5">
              <div className="label">{t(g.score)}</div>
              <div className="mt-2 flex justify-center">
                <Gauge value={score} color={levelMeta.color} />
              </div>
              <div className={`mt-2 rounded-md border px-3 py-2 text-center text-[13px] font-semibold ${levelMeta.cls}`} aria-live="polite">
                {t(levelMeta.label)}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full transition-all duration-300" style={{ width: `${score}%`, background: levelMeta.color }} />
              </div>
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400"><span>0%</span><span>50%</span><span>85%</span><span>100%</span></div>
              {criticalOpen.length > 0 && (
                <div className="mt-4">
                  <div className="text-[12px] font-medium text-rose-700">{t(g.criticalOpen)}: {criticalOpen.length}</div>
                  <ul className="mt-1 space-y-0.5 text-[12px] text-slate-600">
                    {criticalOpen.map((i) => <li key={i.id}>• {t(i.title)}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div className="panel space-y-3 p-4">
              <div>
                <label htmlFor="audit-system" className="label">{t(g.systemName)}</label>
                <input id="audit-system" value={system} onChange={(e) => setSystem(e.target.value)} placeholder={t(g.systemDefault)} maxLength={80} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] placeholder:text-slate-400" />
              </div>
              <div>
                <label htmlFor="audit-owner" className="label">{t(g.owner)}</label>
                <input id="audit-owner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder={t(g.ownerDefault)} maxLength={80} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] placeholder:text-slate-400" />
              </div>
              <div className="text-[12px] text-slate-600">
                <span className="font-medium">{t(g.topology)}:</span> <span className="font-mono text-ink-900">{topo.id}</span> — {t(topo.name)}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button type="button" className="btn-primary btn-sm" onClick={() => { download(`audit-summary-${lang}.json`, exportData.json, 'application/json'); notify(t(g.downloaded)); }}>
                  <FileJson size={14} aria-hidden /> {t(g.exportJson)}
                </button>
                <button type="button" className="btn-primary btn-sm" onClick={() => { download(`audit-summary-${lang}.md`, exportData.md, 'text/markdown'); notify(t(g.downloaded)); }}>
                  <FileCode size={14} aria-hidden /> {t(g.exportMd)}
                </button>
                <button type="button" className="btn-ghost btn-sm" onClick={async () => { if (await copyText(format === 'md' ? exportData.md : exportData.json)) notify(t(ui.wb.copied)); }}>
                  <ClipboardCheck size={14} aria-hidden /> {t(g.copySummary)}
                </button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => setChecks({})}>
                  <RotateCcw size={14} aria-hidden /> {t(g.resetAudit)}
                </button>
              </div>
              <div className="h-4 text-center text-[11.5px] font-medium text-emerald-700" aria-live="polite">{flash && <><Download size={12} className="mr-1 inline" aria-hidden />{flash}</>}</div>
            </div>
          </aside>
        </div>

        <div className="mt-5 min-w-0">
          <div className="mb-2 flex items-center justify-between">
            <span className="label">{t(g.preview)}</span>
            <div className="seg">
              {(['md', 'json'] as const).map((f) => (
                <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className={`seg-btn font-mono ${format === f ? 'bg-ink-700 text-white' : 'text-slate-600'}`}>
                  {f === 'md' ? 'Markdown' : 'JSON'}
                </button>
              ))}
            </div>
          </div>
          <pre className="code max-h-80"><code>{format === 'md' ? exportData.md : exportData.json}</code></pre>
        </div>
      </div>
    </section>
  );
}

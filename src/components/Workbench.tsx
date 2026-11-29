import { useMemo, useState, type ReactNode } from 'react';
import { CircleCheck, Compass, Grid2x2, Info, TriangleAlert } from 'lucide-react';
import { useI18n } from '../i18n';
import { fmt, ui } from '../i18n/ui';
import { pretty } from '../i18n/resolve';
import { advise, constraints, dataTypes, goals, type Constraint, type DataType, type Goal } from '../data/advisor';
import { CodeBlock, SectionHead, pct } from './ui';
import { usePersistentState } from '../hooks/usePersistentState';

type CM = { tp: number; fp: number; tn: number; fn: number };
const PRESETS: { id: 'balanced' | 'rare' | 'spam'; cm: CM }[] = [
  { id: 'balanced', cm: { tp: 430, fp: 45, tn: 470, fn: 55 } },
  { id: 'rare', cm: { tp: 12, fp: 8, tn: 9940, fn: 40 } },
  { id: 'spam', cm: { tp: 960, fp: 180, tn: 820, fn: 40 } },
];
const MAX = 10000;

const div = (a: number, b: number) => (b === 0 ? null : a / b);

export function computeMetrics({ tp, fp, tn, fn }: CM) {
  const n = tp + fp + tn + fn;
  const accuracy = div(tp + tn, n);
  const precision = div(tp, tp + fp);
  const recall = div(tp, tp + fn);
  const f1 = precision != null && recall != null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : precision === 0 || recall === 0 ? 0 : null;
  const specificity = div(tn, tn + fp);
  const prevalence = div(tp + fn, n);
  const baseline = div(tn + fp, n);
  const mccDen = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
  const mcc = mccDen === 0 ? null : (tp * tn - fp * fn) / mccDen;
  return { n, accuracy, precision, recall, f1, specificity, prevalence, baseline, mcc };
}

type Diag = { level: 'ok' | 'warn' | 'crit'; text: string };

function useDiagnostics(m: ReturnType<typeof computeMetrics>): Diag[] {
  const { t } = useI18n();
  const w = ui.wb;
  if (m.n === 0) return [{ level: 'warn', text: t(w.diagEmpty) }];
  const out: Diag[] = [];
  const p = (v: number | null) => pct(v);
  const imbalanced = m.prevalence != null && (m.prevalence < 0.15 || m.prevalence > 0.85);
  if (imbalanced && (m.accuracy ?? 0) >= 0.85 && (m.recall ?? 0) < 0.7) {
    out.push({ level: 'crit', text: fmt(t(w.diagImbalance), { acc: p(m.accuracy), rec: p(m.recall) }) });
  }
  if (m.baseline != null && m.accuracy != null && m.baseline >= 0.5 && m.accuracy <= m.baseline + 0.005) {
    out.push({ level: 'crit', text: fmt(t(w.diagBaseline), { base: p(m.baseline) }) });
  }
  if (m.precision != null && m.precision < 0.6) out.push({ level: 'warn', text: fmt(t(w.diagLowPrecision), { prec: p(m.precision) }) });
  if (m.recall != null && m.recall < 0.6 && !out.some((d) => d.level === 'crit')) out.push({ level: 'warn', text: fmt(t(w.diagLowRecall), { rec: p(m.recall) }) });
  if (!out.length) out.push({ level: 'ok', text: t(w.diagOk) });
  return out;
}

function NumField({ id, label, value, onChange, tone }: { id: keyof CM; label: string; value: number; onChange: (v: number) => void; tone: string }) {
  const clamp = (v: number) => Math.max(0, Math.min(MAX, Math.round(Number.isFinite(v) ? v : 0)));
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`cm-${id}`} className="flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-slate-700">
          <span className={`h-2 w-2 shrink-0 rounded-sm ${tone}`} aria-hidden />
          <span className="truncate">{label}</span>
        </label>
        <input
          id={`cm-${id}`}
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX}
          value={value}
          onChange={(e) => onChange(clamp(e.target.valueAsNumber))}
          className="w-[84px] shrink-0 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-[13px] text-ink-900"
        />
      </div>
      <input type="range" min={0} max={MAX} step={1} value={value} onChange={(e) => onChange(clamp(e.target.valueAsNumber))} className="mt-1.5 w-full" aria-label={label} />
    </div>
  );
}

function MetricBar({ label, value, formula, emphasize }: { label: string; value: number | null; formula: ReactNode; emphasize?: boolean }) {
  const { t } = useI18n();
  const v = value ?? 0;
  const color = value == null ? 'bg-slate-300' : v >= 0.85 ? 'bg-emerald-500' : v >= 0.6 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className={`rounded-lg border p-3 ${emphasize ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-white'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium text-slate-700">{label}</span>
        <span className="font-mono text-xl font-semibold tabular-nums text-ink-900">{value == null ? '—' : pct(value)}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}>
        <div className={`h-2 rounded-full ${color} transition-all duration-300`} style={{ width: `${v * 100}%` }} />
      </div>
      <div className="mt-2 font-mono text-[11px] text-slate-500">{value == null ? t(ui.wb.undefined) : formula}</div>
    </div>
  );
}

function Frac({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return (
    <span className="inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-slate-400 px-1">{top}</span>
      <span className="px-1">{bottom}</span>
    </span>
  );
}

function ConfusionMatrix() {
  const { t } = useI18n();
  const w = ui.wb;
  const [cm, setCm] = usePersistentState<CM>('qazai.cm', PRESETS[1].cm, (v): v is CM =>
    !!v && typeof v === 'object' && ['tp', 'fp', 'tn', 'fn'].every((k) => typeof (v as Record<string, unknown>)[k] === 'number'),
  );
  const m = useMemo(() => computeMetrics(cm), [cm]);
  const diags = useDiagnostics(m);
  const misleading = diags.some((d) => d.level === 'crit');
  const set = (k: keyof CM) => (v: number) => setCm((p) => ({ ...p, [k]: v }));
  const presetLabel = { balanced: w.presetBalanced, rare: w.presetRare, spam: w.presetSpam };
  const activePreset = PRESETS.find((p) => p.cm.tp === cm.tp && p.cm.fp === cm.fp && p.cm.tn === cm.tn && p.cm.fn === cm.fn)?.id;

  const cell = (k: keyof CM, label: string, cls: string) => (
    <div className={`flex min-w-0 flex-col justify-between rounded-md border p-2.5 sm:p-3 ${cls}`}>
      <span className="font-mono text-[10.5px] font-semibold uppercase">{k.toUpperCase()}</span>
      <span className="mt-1 font-mono text-lg font-semibold tabular-nums sm:text-2xl">{cm[k].toLocaleString('ru-RU')}</span>
      <span className="truncate text-[10.5px] opacity-80">{label}</span>
    </div>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-5">
        <div>
          <div className="label">{t(w.presets)}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCm(p.cm)}
                aria-pressed={activePreset === p.id}
                className={`rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  activePreset === p.id ? 'border-ink-700 bg-ink-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                {t(presetLabel[p.id])}
              </button>
            ))}
          </div>
        </div>

        <div className="panel-muted p-3 sm:p-4">
          <div className="grid grid-cols-[auto_1fr_1fr] gap-1.5 sm:gap-2">
            <div />
            <div className="text-center font-mono text-[10px] uppercase text-slate-500">{t(w.predicted)} · {t(w.positive)}</div>
            <div className="text-center font-mono text-[10px] uppercase text-slate-500">{t(w.predicted)} · {t(w.negative)}</div>
            <div className="flex items-center justify-center font-mono text-[10px] uppercase text-slate-500 [writing-mode:vertical-rl] rotate-180">{t(w.positive)}</div>
            {cell('tp', t(w.tp), 'border-emerald-300 bg-emerald-50 text-emerald-900')}
            {cell('fn', t(w.fn), 'border-rose-300 bg-rose-50 text-rose-900')}
            <div className="flex items-center justify-center font-mono text-[10px] uppercase text-slate-500 [writing-mode:vertical-rl] rotate-180">{t(w.negative)}</div>
            {cell('fp', t(w.fp), 'border-amber-300 bg-amber-50 text-amber-900')}
            {cell('tn', t(w.tn), 'border-sky-300 bg-sky-50 text-sky-900')}
          </div>
          <div className="mt-2 text-center font-mono text-[10px] uppercase text-slate-400">↕ {t(w.actual)}</div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <NumField id="tp" label={t(w.tp)} value={cm.tp} onChange={set('tp')} tone="bg-emerald-500" />
          <NumField id="fn" label={t(w.fn)} value={cm.fn} onChange={set('fn')} tone="bg-rose-500" />
          <NumField id="fp" label={t(w.fp)} value={cm.fp} onChange={set('fp')} tone="bg-amber-500" />
          <NumField id="tn" label={t(w.tn)} value={cm.tn} onChange={set('tn')} tone="bg-sky-500" />
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricBar label={t(w.accuracy)} value={m.accuracy} emphasize={misleading} formula={<>(TP+TN)/N = {cm.tp + cm.tn}/{m.n}</>} />
          <MetricBar label={t(w.precision)} value={m.precision} formula={<>TP/(TP+FP) = {cm.tp}/{cm.tp + cm.fp}</>} />
          <MetricBar label={t(w.recall)} value={m.recall} formula={<>TP/(TP+FN) = {cm.tp}/{cm.tp + cm.fn}</>} />
          <MetricBar label={t(w.f1)} value={m.f1} formula={<>2·P·R/(P+R)</>} />
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-4">
          {[
            [t(w.total), m.n.toLocaleString('ru-RU')],
            [t(w.prevalence), pct(m.prevalence, 2)],
            [t(w.specificity), pct(m.specificity)],
            [t(w.mcc), m.mcc == null ? '—' : m.mcc.toFixed(3)],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse bg-white p-2.5">
              <dt className="mt-0.5 text-[11px] leading-tight text-slate-500">{k}</dt>
              <dd className="font-mono text-[15px] font-semibold tabular-nums text-ink-900">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2" aria-live="polite">
          <div className="label">{t(w.diag)}</div>
          {diags.map((d, i) => (
            <div
              key={i}
              className={`flex gap-2.5 rounded-lg border p-3 text-[13px] leading-relaxed ${
                d.level === 'crit' ? 'border-rose-300 bg-rose-50 text-rose-900' : d.level === 'warn' ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              }`}
            >
              {d.level === 'ok' ? <CircleCheck size={17} className="mt-0.5 shrink-0" aria-hidden /> : <TriangleAlert size={17} className="mt-0.5 shrink-0" aria-hidden />}
              <span>{d.text}</span>
            </div>
          ))}
          <p className="flex gap-2 text-[12px] text-slate-500">
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
            <span>{t(w.baseline)}: <span className="font-mono">{pct(m.baseline)}</span></span>
          </p>
        </div>

        <details className="rounded-lg border border-slate-200 bg-white p-3">
          <summary className="cursor-pointer text-[13px] font-medium text-ink-900">{t(w.formulas)}</summary>
          <div className="mt-3 grid gap-3 font-mono text-[12.5px] text-slate-800 sm:grid-cols-2">
            <div>Accuracy = <Frac top="TP + TN" bottom="TP + TN + FP + FN" /></div>
            <div>Precision = <Frac top="TP" bottom="TP + FP" /></div>
            <div>Recall = <Frac top="TP" bottom="TP + FN" /></div>
            <div>F1 = <Frac top="2 · Precision · Recall" bottom="Precision + Recall" /></div>
          </div>
        </details>
      </div>
    </div>
  );
}

function Choice<T extends string>({ label, options, value, onChange, name }: { label: string; name: string; options: { id: T; label: { kz: string; ru: string } }[]; value: T; onChange: (v: T) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="min-w-0">
      <legend className="label mb-2">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label
            key={o.id}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-600 ${
              value === o.id ? 'border-ink-700 bg-ink-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
            {t(o.label)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Card({ title, children, tone = 'default' }: { title: string; children: ReactNode; tone?: 'default' | 'risk' }) {
  return (
    <div className={`rounded-lg border p-4 ${tone === 'risk' ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'}`}>
      <div className={`label ${tone === 'risk' ? '!text-rose-700' : ''}`}>{title}</div>
      <div className={`mt-1.5 text-[13.5px] leading-relaxed ${tone === 'risk' ? 'text-rose-900' : 'text-slate-800'}`}>{children}</div>
    </div>
  );
}

function Advisor() {
  const { t, lang } = useI18n();
  const w = ui.wb;
  const [d, setD] = useState<DataType>('tabular');
  const [g, setG] = useState<Goal>('classification');
  const [c, setC] = useState<Constraint>('realtime');
  const r = useMemo(() => advise(d, g, c), [d, g, c]);


  return (
    <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="panel-muted space-y-5 p-4 lg:self-start">
        <Choice name="dtype" label={t(w.advDataType)} options={dataTypes} value={d} onChange={setD} />
        <Choice name="goal" label={t(w.advGoal)} options={goals} value={g} onChange={setG} />
        <Choice name="constraint" label={t(w.advConstraint)} options={constraints} value={c} onChange={setC} />
      </div>
      <div key={`${d}-${g}-${c}`} className="fade-in min-w-0 space-y-3">
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-4">
          <div className="label !text-indigo-700">{t(w.advAlgo)}</div>
          <div className="mt-1.5 text-[15px] font-semibold leading-snug text-ink-900">{t(r.algo)}</div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Card title={t(w.advPrep)}>
            <ol className="space-y-1">
              {r.prep.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-[11px] font-semibold text-indigo-700">{i + 1}.</span>
                  <span>{t(s)}</span>
                </li>
              ))}
            </ol>
          </Card>
          <div className="grid content-start gap-3">
            <Card title={t(w.advMetric)}>{t(r.metric)}</Card>
            <Card title={t(w.advDeploy)}>{t(r.deploy)}</Card>
          </div>
        </div>
        <Card title={t(w.advFailure)} tone="risk">{t(r.failure)}</Card>
        <div>
          <div className="label mb-2">{t(w.advApi)} · <span className="normal-case text-ink-900">{r.endpoint}</span></div>
          <div className="grid gap-3 xl:grid-cols-2">
            <CodeBlock title="request.json" code={pretty(r.request, lang)} />
            <CodeBlock title="response.json" code={pretty(r.response, lang)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Workbench() {
  const { t } = useI18n();
  const w = ui.wb;
  const [tab, setTab] = usePersistentState<'cm' | 'advisor'>('qazai.wbTab', 'cm', (v): v is 'cm' | 'advisor' => v === 'cm' || v === 'advisor');
  const tabs = [
    { id: 'cm' as const, label: t(w.tab1), Icon: Grid2x2 },
    { id: 'advisor' as const, label: t(w.tab2), Icon: Compass },
  ];
  return (
    <section id="workbench" className="border-b border-slate-200 py-14 sm:py-20">
      <div className="container-page">
        <SectionHead kicker={t(w.kicker)} title={t(w.title)} lead={t(w.lead)} />
        <div className="mt-8 grid grid-cols-2 gap-1 border-b border-slate-200 sm:flex" role="tablist">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`-mb-px inline-flex min-w-0 items-center gap-2 border-b-2 px-2 py-2.5 text-left text-[13px] leading-tight sm:shrink-0 sm:px-4 sm:text-[13.5px] font-medium transition-colors sm:px-4 ${
                tab === id ? 'border-ink-700 text-ink-900' : 'border-transparent text-slate-500 hover:text-ink-900'
              }`}
            >
              <Icon size={16} className="shrink-0" aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className="mt-6" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'cm' ? <ConfusionMatrix /> : <Advisor />}
        </div>
      </div>
    </section>
  );
}

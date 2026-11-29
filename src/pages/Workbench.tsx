import { useMemo, useState, type ReactNode } from 'react';
import { useI18n, type L } from '../i18n';
import { fmt, ui } from '../i18n/ui';
import { pretty } from '../i18n/resolve';
import { advise, constraints, dataTypes, goals, type Constraint, type DataType, type Goal } from '../data/advisor';
import { usePersistentState } from '../hooks/usePersistentState';
import { CodeBlock, Rubric, pct } from '../components/ui';
import { NextStep, PageHeader } from '../components/Page';

type CM = { tp: number; fp: number; tn: number; fn: number };
const PRESETS: { id: 'balanced' | 'rare' | 'spam'; cm: CM }[] = [
  { id: 'balanced', cm: { tp: 430, fp: 45, tn: 470, fn: 55 } },
  { id: 'rare', cm: { tp: 12, fp: 8, tn: 9940, fn: 40 } },
  { id: 'spam', cm: { tp: 960, fp: 180, tn: 820, fn: 40 } },
];
const MAX = 10000;
const div = (a: number, b: number) => (b === 0 ? null : a / b);
const nf = (n: number) => n.toLocaleString('ru-RU');

export function computeMetrics({ tp, fp, tn, fn }: CM) {
  const n = tp + fp + tn + fn;
  const accuracy = div(tp + tn, n);
  const precision = div(tp, tp + fp);
  const recall = div(tp, tp + fn);
  const f1 = precision != null && recall != null ? (precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0) : null;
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
  const imbalanced = m.prevalence != null && (m.prevalence < 0.15 || m.prevalence > 0.85);
  if (imbalanced && (m.accuracy ?? 0) >= 0.85 && (m.recall ?? 0) < 0.7) out.push({ level: 'crit', text: fmt(t(w.diagImbalance), { acc: pct(m.accuracy), rec: pct(m.recall) }) });
  if (m.baseline != null && m.accuracy != null && m.baseline >= 0.5 && m.accuracy <= m.baseline + 0.005) out.push({ level: 'crit', text: fmt(t(w.diagBaseline), { base: pct(m.baseline) }) });
  if (m.precision != null && m.precision < 0.6) out.push({ level: 'warn', text: fmt(t(w.diagLowPrecision), { prec: pct(m.precision) }) });
  if (m.recall != null && m.recall < 0.6 && !out.some((d) => d.level === 'crit')) out.push({ level: 'warn', text: fmt(t(w.diagLowRecall), { rec: pct(m.recall) }) });
  if (!out.length) out.push({ level: 'ok', text: t(w.diagOk) });
  return out;
}

function NumField({ id, label, value, onChange, tone }: { id: keyof CM; label: string; value: number; onChange: (v: number) => void; tone: string }) {
  const clamp = (v: number) => Math.max(0, Math.min(MAX, Math.round(Number.isFinite(v) ? v : 0)));
  return (
    <div className="min-w-0 border-b border-rule py-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`cm-${id}`} className="flex min-w-0 items-center gap-2 text-[13px] text-ink-2">
          <span className={`h-2.5 w-[3px] shrink-0 ${tone}`} aria-hidden />
          <span className="truncate">{label}</span>
        </label>
        <input
          id={`cm-${id}`} type="number" inputMode="numeric" min={0} max={MAX} value={value}
          onChange={(e) => onChange(clamp(e.target.valueAsNumber))}
          className="num w-[88px] shrink-0 border border-rule-strong bg-paper px-2 py-1 text-right font-mono text-[13px] text-ink focus:border-accent focus:ring-0"
        />
      </div>
      <input type="range" min={0} max={MAX} step={1} value={value} onChange={(e) => onChange(clamp(e.target.valueAsNumber))} className="mt-2 w-full" aria-label={label} />
    </div>
  );
}

function MetricRow({ label, value, formula, flag }: { label: string; value: number | null; formula: ReactNode; flag?: boolean }) {
  const { t } = useI18n();
  const v = value ?? 0;
  const color = value == null ? 'bg-ink-4' : v >= 0.85 ? 'bg-accent' : v >= 0.6 ? 'bg-amber' : 'bg-crimson';
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 border-b border-rule py-4 ${flag ? 'border-l-2 border-l-amber pl-3' : ''}`}>
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-ink">{label}</div>
        <div className="num mt-0.5 font-mono text-[11px] text-ink-3">{value == null ? t(ui.wb.undefined) : formula}</div>
      </div>
      <div className="num font-mono text-[26px] font-semibold leading-none text-ink">{value == null ? '—' : pct(value)}</div>
      <div className="col-span-2 h-[5px] bg-sunk" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}>
        <div className={`h-full ${color} transition-all duration-300`} style={{ width: `${v * 100}%` }} />
      </div>
    </div>
  );
}

function Frac({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return (
    <span className="inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-ink-3 px-1">{top}</span>
      <span className="px-1">{bottom}</span>
    </span>
  );
}

function ConfusionMatrix() {
  const { t } = useI18n();
  const w = ui.wb;
  const [cm, setCm] = usePersistentState<CM>('qazai.cm', PRESETS[1].cm, (v): v is CM =>
    !!v && typeof v === 'object' && ['tp', 'fp', 'tn', 'fn'].every((k) => typeof (v as Record<string, unknown>)[k] === 'number'));
  const m = useMemo(() => computeMetrics(cm), [cm]);
  const diags = useDiagnostics(m);
  const misleading = diags.some((d) => d.level === 'crit');
  const set = (k: keyof CM) => (v: number) => setCm((p) => ({ ...p, [k]: v }));
  const presetLabel = { balanced: w.presetBalanced, rare: w.presetRare, spam: w.presetSpam };
  const activePreset = PRESETS.find((p) => p.cm.tp === cm.tp && p.cm.fp === cm.fp && p.cm.tn === cm.tn && p.cm.fn === cm.fn)?.id;

  const cell = (k: keyof CM, label: string, accent: string) => (
    <div className={`min-w-0 border-t-[3px] bg-paper p-3 ${accent}`}>
      <div className="font-mono text-[11px] font-bold text-ink">{k.toUpperCase()}</div>
      <div className="num mt-1 font-mono text-[22px] font-semibold leading-none text-ink sm:text-[28px]">{nf(cm[k])}</div>
      <div className="mt-1.5 truncate text-[11px] text-ink-3">{label}</div>
    </div>
  );

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-5">
        <Rubric>{t(w.presets)}</Rubric>
        <ul>
          {PRESETS.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => setCm(p.cm)} aria-pressed={activePreset === p.id}
                className={`flex w-full items-baseline justify-between gap-3 border-b border-rule py-2.5 pl-3 text-left text-[13.5px] ${activePreset === p.id ? 'border-l-2 border-l-accent font-semibold text-ink' : 'border-l-2 border-l-transparent text-ink-2 hover:text-ink'}`}>
                <span>{t(presetLabel[p.id])}</span>
                <span className="num shrink-0 font-mono text-[11px] text-ink-4">N={nf(p.cm.tp + p.cm.fp + p.cm.tn + p.cm.fn)}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <div className="grid grid-cols-[1.25rem_1fr_1fr] gap-1.5">
            <div />
            <div className="pb-1 text-center font-mono text-[10px] uppercase tracking-wider text-ink-3">{t(w.predicted)} · {t(w.positive)}</div>
            <div className="pb-1 text-center font-mono text-[10px] uppercase tracking-wider text-ink-3">{t(w.predicted)} · {t(w.negative)}</div>
            <div className="flex rotate-180 items-center justify-center font-mono text-[10px] uppercase tracking-wider text-ink-3 [writing-mode:vertical-rl]">{t(w.positive)}</div>
            {cell('tp', t(w.tp), 'border-accent')}
            {cell('fn', t(w.fn), 'border-crimson')}
            <div className="flex rotate-180 items-center justify-center font-mono text-[10px] uppercase tracking-wider text-ink-3 [writing-mode:vertical-rl]">{t(w.negative)}</div>
            {cell('fp', t(w.fp), 'border-amber')}
            {cell('tn', t(w.tn), 'border-ink-3')}
          </div>
          <div className="mt-2 pl-7 font-mono text-[10px] uppercase tracking-wider text-ink-4">↕ {t(w.actual)}</div>
        </div>

        <div className="mt-8">
          <Rubric>{t(w.inputs)}</Rubric>
          <NumField id="tp" label={t(w.tp)} value={cm.tp} onChange={set('tp')} tone="bg-accent" />
          <NumField id="fn" label={t(w.fn)} value={cm.fn} onChange={set('fn')} tone="bg-crimson" />
          <NumField id="fp" label={t(w.fp)} value={cm.fp} onChange={set('fp')} tone="bg-amber" />
          <NumField id="tn" label={t(w.tn)} value={cm.tn} onChange={set('tn')} tone="bg-ink-3" />
        </div>
      </div>

      <div className="min-w-0 lg:col-span-7">
        <Rubric meta={<>N = <span className="num text-ink">{nf(m.n)}</span></>}>{t(w.core)}</Rubric>
        <MetricRow label={t(w.accuracy)} value={m.accuracy} flag={misleading} formula={<>(TP+TN)/N = {nf(cm.tp + cm.tn)}/{nf(m.n)}</>} />
        <MetricRow label={t(w.precision)} value={m.precision} formula={<>TP/(TP+FP) = {nf(cm.tp)}/{nf(cm.tp + cm.fp)}</>} />
        <MetricRow label={t(w.recall)} value={m.recall} formula={<>TP/(TP+FN) = {nf(cm.tp)}/{nf(cm.tp + cm.fn)}</>} />
        <MetricRow label={t(w.f1)} value={m.f1} formula={<>2·P·R/(P+R)</>} />

        <dl className="mt-6 grid grid-cols-2 border-y border-ink sm:grid-cols-4">
          {[
            [t(w.prevalence), pct(m.prevalence, 2)],
            [t(w.baseline), pct(m.baseline)],
            [t(w.specificity), pct(m.specificity)],
            [t(w.mcc), m.mcc == null ? '—' : m.mcc.toFixed(3)],
          ].map(([k, v], i) => (
            <div key={k} className={`flex flex-col-reverse justify-end py-3 ${i % 2 ? 'border-l border-rule pl-3' : 'pr-3'} ${i >= 2 ? 'border-t border-rule sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l sm:pl-3' : ''}`}>
              <dt className="mt-1 text-[11.5px] leading-tight text-ink-3">{k}</dt>
              <dd className="num font-mono text-[16px] font-semibold text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 space-y-4" aria-live="polite">
          <h3 className="eyebrow">{t(w.diag)}</h3>
          {diags.map((d, i) => (
            <p key={i} className={`callout text-[14px] leading-[1.6] text-ink ${d.level === 'crit' ? 'border-crimson' : d.level === 'warn' ? 'border-amber' : 'border-accent'}`}>
              <span className={`mr-2 font-mono text-[10.5px] font-bold uppercase ${d.level === 'crit' ? 'text-crimson' : d.level === 'warn' ? 'text-amber' : 'text-accent'}`}>{d.level === 'ok' ? 'OK' : d.level === 'warn' ? 'WARN' : 'CRIT'}</span>
              {d.text}
            </p>
          ))}
        </div>

        <details className="mt-8 border-t border-rule pt-3">
          <summary className="cursor-pointer text-[13.5px] font-medium text-ink">{t(w.formulas)}</summary>
          <div className="mt-4 grid gap-4 font-mono text-[12.5px] text-ink-2 sm:grid-cols-2">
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

function Choice<T extends string>({ label, options, value, onChange, name }: { label: string; name: string; options: { id: T; label: L }[]; value: T; onChange: (v: T) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="min-w-0">
      <legend className="eyebrow w-full border-b border-rule pb-2">{label}</legend>
      {options.map((o) => (
        <label key={o.id} className={`flex cursor-pointer items-center gap-3 border-b border-rule py-2.5 pl-3 text-[13.5px] has-[:focus-visible]:bg-accent-soft ${value === o.id ? 'border-l-2 border-l-accent font-semibold text-ink' : 'border-l-2 border-l-transparent text-ink-2 hover:text-ink'}`}>
          <input type="radio" name={name} className="sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
          {t(o.label)}
        </label>
      ))}
    </fieldset>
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
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-8 lg:col-span-4">
        <Choice name="dtype" label={t(w.advDataType)} options={dataTypes} value={d} onChange={setD} />
        <Choice name="goal" label={t(w.advGoal)} options={goals} value={g} onChange={setG} />
        <Choice name="constraint" label={t(w.advConstraint)} options={constraints} value={c} onChange={setC} />
      </div>
      <div key={`${d}-${g}-${c}`} className="fade-in min-w-0 lg:col-span-8">
        <div className="eyebrow-accent">{t(w.advAlgo)}</div>
        <p className="display mt-3 text-[22px] leading-[1.3] sm:text-[26px]">{t(r.algo)}</p>

        <dl className="mt-8 border-t border-ink">
          <div className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="eyebrow pt-0.5">{t(w.advPrep)}</dt>
            <dd>
              <ol className="space-y-1.5 text-[14px] leading-[1.55] text-ink">
                {r.prep.map((s, i) => <li key={i} className="flex gap-3"><span className="font-mono text-[11px] text-ink-4">{i + 1}.</span>{t(s)}</li>)}
              </ol>
            </dd>
          </div>
          <div className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="eyebrow pt-0.5">{t(w.advMetric)}</dt>
            <dd className="text-[14px] leading-[1.55] text-ink">{t(r.metric)}</dd>
          </div>
          <div className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="eyebrow pt-0.5">{t(w.advDeploy)}</dt>
            <dd className="text-[14px] leading-[1.55] text-ink">{t(r.deploy)}</dd>
          </div>
          <div className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="eyebrow pt-0.5 !text-crimson">{t(w.advFailure)}</dt>
            <dd className="text-[14px] leading-[1.55] text-ink">{t(r.failure)}</dd>
          </div>
        </dl>

        <div className="mt-8">
          <Rubric meta={<span className="text-ink">{r.endpoint}</span>}>{t(w.advApi)}</Rubric>
          <div className="mt-3 grid gap-px xl:grid-cols-2">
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
  const tabs = [{ id: 'cm' as const, n: 'A', label: t(w.tab1) }, { id: 'advisor' as const, n: 'B', label: t(w.tab2) }];
  return (
    <>
      <PageHeader route="workbench" lead={t(w.lead)} />
      <div className="wrap mt-8">
        <div className="grid grid-cols-2 border-b border-rule sm:inline-grid sm:grid-cols-[auto_auto] sm:gap-8" role="tablist">
          {tabs.map(({ id, n, label }) => (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
              className={`-mb-px flex min-w-0 items-baseline gap-2 border-b-2 py-3 pr-2 text-left text-[14px] leading-tight transition-colors sm:text-[15px] ${tab === id ? 'border-accent font-semibold text-ink' : 'border-transparent text-ink-3 hover:text-ink'}`}>
              <span className="font-mono text-[11px] text-ink-4">{n}</span>
              <span className="min-w-0 break-words">{label}</span>
            </button>
          ))}
        </div>
        <div className="mt-10" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'cm' ? <ConfusionMatrix /> : <Advisor />}
        </div>
      </div>
      <NextStep route="workbench" />
    </>
  );
}

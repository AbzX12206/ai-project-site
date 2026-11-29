import { useMemo, useState } from 'react';
import { RotateCcw, Wand2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { buildSnippet, runPipeline, type CellState, type Steps, type ViewRow } from '../data/dataset';
import { usePersistentState } from '../hooks/usePersistentState';
import { CodeBlock, SectionHead, pct } from './ui';

const ALL_OFF: Steps = { dedup: false, dates: false, nulls: false, kpi: false };
const ALL_ON: Steps = { dedup: true, dates: true, nulls: true, kpi: true };
const isSteps = (v: unknown): v is Steps => !!v && typeof v === 'object' && ['dedup', 'dates', 'nulls', 'kpi'].every((k) => typeof (v as Record<string, unknown>)[k] === 'boolean');
const nf = (n: number) => n.toLocaleString('ru-RU');

function Toggle({ checked, onChange, label, code }: { checked: boolean; onChange: (v: boolean) => void; label: string; code: string }) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-600 ${checked ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-emerald-600' : 'bg-slate-300'}`} aria-hidden>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium leading-snug text-ink-900">{label}</span>
        <span className="mt-0.5 block font-mono text-[10.5px] text-slate-500">{code}</span>
      </span>
    </label>
  );
}

const cellCls = (s: CellState) =>
  s === 'fixed' ? 'bg-emerald-50 text-emerald-800 font-semibold' : s === 'defect' ? 'bg-rose-50 text-rose-700 font-semibold' : '';

export default function DataQuality() {
  const { t } = useI18n();
  const q = ui.dq;
  const [steps, setSteps] = usePersistentState<Steps>('qazai.etl', ALL_OFF, isSteps);
  const [lang, setLang] = useState<'sql' | 'python'>('sql');
  const p = useMemo(() => runPipeline(steps), [steps]);
  const shown = steps.kpi ? p.kpi : p.rawKpi;
  const anyStep = steps.dedup || steps.dates || steps.nulls;
  const set = (k: keyof Steps) => (v: boolean) => setSteps((s) => ({ ...s, [k]: v }));

  const statusLabel = (r: ViewRow) => {
    if (r.status === 'ok' && r.date.state === 'defect') return { text: t(q.stDate), cls: 'border-amber-300 bg-amber-50 text-amber-800' };
    const map = {
      ok: { text: t(q.stOk), cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
      imputed: { text: t(q.stImputed), cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
      dup: { text: t(q.stDup), cls: 'border-rose-300 bg-rose-50 text-rose-800' },
      null: { text: t(q.stNull), cls: 'border-rose-300 bg-rose-50 text-rose-800' },
      invalid: { text: t(q.stInvalid), cls: 'border-rose-300 bg-rose-50 text-rose-800' },
      outlier: { text: t(q.stOutlier), cls: 'border-amber-300 bg-amber-50 text-amber-800' },
    } as const;
    return map[r.status];
  };

  const issues = p.rows.filter((r) => !r.removed && (r.status !== 'ok' && r.status !== 'imputed' || r.date.state === 'defect')).length;
  const snippet = anyStep || steps.kpi ? buildSnippet(steps, lang).join('\n') : lang === 'sql' ? t(q.noSteps) : t(q.noSteps).replace(/^--/, '#');

  const kpis = [
    { label: t(q.validRows), value: `${shown.validRows} / ${shown.totalRows}`, raw: `${p.rawKpi.validRows} / ${p.rawKpi.totalRows}` },
    { label: t(q.completeness), value: pct(shown.completeness), raw: pct(p.rawKpi.completeness) },
    { label: t(q.totalValue), value: `${nf(shown.totalValue)} ₸`, raw: `${nf(p.rawKpi.totalValue)} ₸` },
  ];

  return (
    <section id="data-quality" className="border-b border-slate-200 bg-slate-50/60 py-14 sm:py-20">
      <div className="container-page">
        <SectionHead
          kicker={t(q.kicker)}
          title={t(q.title)}
          lead={t(q.lead)}
          aside={
            <div className="flex shrink-0 gap-2">
              <button type="button" className="btn-ghost btn-sm" onClick={() => setSteps(ALL_OFF)}>
                <RotateCcw size={14} aria-hidden /> {t(q.reset)}
              </button>
              <button type="button" className="btn-primary btn-sm" onClick={() => setSteps(ALL_ON)}>
                <Wand2 size={14} aria-hidden /> {t(q.applyAll)}
              </button>
            </div>
          }
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Toggle checked={steps.dedup} onChange={set('dedup')} label={t(q.dedup)} code="DISTINCT ON (order_id)" />
          <Toggle checked={steps.dates} onChange={set('dates')} label={t(q.dates)} code="to_date(…, 'DD.MM.YYYY')" />
          <Toggle checked={steps.nulls} onChange={set('nulls')} label={t(q.nulls)} code="COALESCE · WHERE qty > 0" />
          <Toggle checked={steps.kpi} onChange={set('kpi')} label={t(q.kpi)} code="SUM(qty * price)" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {kpis.map((k) => (
            <div key={k.label} className="panel p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12.5px] font-medium text-slate-600">{k.label}</span>
                {!steps.kpi && anyStep && <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-amber-800">{t(q.stale)}</span>}
              </div>
              <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${!steps.kpi && anyStep ? 'text-slate-400' : 'text-ink-900'}`}>{k.value}</div>
              {steps.kpi && k.raw !== k.value && <div className="mt-0.5 font-mono text-[11px] text-slate-400 line-through">{k.raw}</div>}
            </div>
          ))}
        </div>

        <div className="mt-4 panel min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5">
            <span className="font-mono text-[11.5px] text-slate-600">
              raw.orders · {p.rows.filter((r) => !r.removed).length} {t(q.rows)} · {t(q.issues)}: <span className={issues ? 'font-semibold text-rose-700' : 'font-semibold text-emerald-700'}>{issues}</span>
            </span>
            <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-rose-300 bg-rose-100" />{t(q.legendDefect)}</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-emerald-300 bg-emerald-100" />{t(q.legendFixed)}</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-slate-100" />{t(q.legendRemoved)}</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-[12.5px]">
              <thead className="bg-slate-50 font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
                <tr>
                  {[q.colId, q.colDate, q.colCustomer, q.colSku, q.colQty, q.colPrice, q.colTotal, q.colStatus].map((c, i) => (
                    <th key={i} scope="col" className={`border-b border-slate-200 px-3 py-2 font-medium ${i >= 4 && i <= 6 ? 'text-right' : ''}`}>{t(c)}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono">
                {p.rows.map((r) => {
                  const st = statusLabel(r);
                  return (
                    <tr key={r.key} className={`border-b border-slate-100 transition-opacity ${r.removed ? 'bg-slate-50 text-slate-400 line-through opacity-60' : 'text-slate-800'}`}>
                      <td className="whitespace-nowrap px-3 py-2">{r.order_id}</td>
                      <td className={`whitespace-nowrap px-3 py-2 ${r.removed ? '' : cellCls(r.date.state)}`}>{r.date.value}</td>
                      <td className={`whitespace-nowrap px-3 py-2 font-sans ${r.removed ? '' : cellCls(r.customer.state)}`}>{r.customer.value ?? 'NULL'}</td>
                      <td className="whitespace-nowrap px-3 py-2">{r.sku}</td>
                      <td className={`whitespace-nowrap px-3 py-2 text-right ${r.removed ? '' : cellCls(r.qty.state)}`}>{r.qty.value ?? 'NULL'}</td>
                      <td className={`whitespace-nowrap px-3 py-2 text-right ${r.removed ? '' : cellCls(r.price.state)}`}>{r.price.value == null ? 'NULL' : nf(r.price.value)}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-right">{r.total == null ? '—' : nf(r.total)}</td>
                      <td className="whitespace-nowrap px-3 py-2 font-sans no-underline">
                        <span className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${st.cls}`}>{st.text}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="label">{t(q.snippet)}</span>
              <div className="seg">
                {(['sql', 'python'] as const).map((l) => (
                  <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`seg-btn font-mono ${lang === l ? 'bg-ink-700 text-white' : 'text-slate-600'}`}>
                    {l === 'sql' ? 'SQL' : 'Python'}
                  </button>
                ))}
              </div>
            </div>
            <CodeBlock title={lang === 'sql' ? 'transform_orders.sql' : 'transform_orders.py'} code={snippet} />
          </div>
          <div className="panel p-4 lg:mt-8 lg:self-start">
            <div className="label">{t(q.pipelineLog)}</div>
            <ul className="mt-2 space-y-1.5 font-mono text-[12px]">
              {[
                [steps.dedup, p.log.dup, t(q.removedDup)],
                [steps.dates, p.log.dates, t(q.normalizedDates)],
                [steps.nulls, p.log.imputed, t(q.imputed)],
                [steps.nulls, p.log.filtered, t(q.filtered)],
              ].map(([on, n, text], i) => (
                <li key={i} className={`flex gap-2 ${on ? 'text-slate-800' : 'text-slate-400'}`}>
                  <span className={on ? 'text-emerald-600' : ''}>{on ? '✓' : '○'}</span>
                  <span><span className="font-semibold">{on ? String(n) : '–'}</span> {String(text)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

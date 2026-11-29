import { useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { buildSnippet, runPipeline, type CellState, type Steps, type ViewRow } from '../data/dataset';
import { ETL_OFF, ETL_ON, useSession } from '../state/session';
import { CodeBlock, Rubric, pct } from '../components/ui';
import { NextStep, PageHeader } from '../components/Page';

const nf = (n: number) => n.toLocaleString('ru-RU');

function Toggle({ n, checked, onChange, label, code }: { n: string; checked: boolean; onChange: (v: boolean) => void; label: string; code: string }) {
  return (
    <label className="grid cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_auto] items-start gap-x-3 border-b border-rule py-4 has-[:focus-visible]:bg-accent-soft">
      <span className="pt-0.5 font-mono text-[11px] text-ink-4">{n}</span>
      <span className="min-w-0">
        <span className={`block text-[14px] leading-snug ${checked ? 'font-semibold text-ink' : 'text-ink-2'}`}>{label}</span>
        <span className="mt-1 block font-mono text-[10.5px] text-ink-3">{code}</span>
      </span>
      <input type="checkbox" role="switch" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={`relative mt-0.5 inline-flex h-[18px] w-[34px] shrink-0 border transition-colors ${checked ? 'border-accent bg-accent' : 'border-rule-strong bg-paper'}`} aria-hidden>
        <span className={`absolute top-[2px] h-3 w-3 transition-transform ${checked ? 'translate-x-[18px] bg-canvas' : 'translate-x-[2px] bg-ink-3'}`} />
      </span>
    </label>
  );
}

const cellCls = (s: CellState, removed: boolean) =>
  removed ? '' : s === 'fixed' ? 'bg-accent-soft text-accent-deep font-semibold' : s === 'defect' ? 'bg-crimson-soft text-crimson font-semibold' : '';

export default function DataEtl() {
  const { t } = useI18n();
  const q = ui.dq;
  const { etl: steps, setEtl: setSteps } = useSession();
  const [lang, setLang] = useState<'sql' | 'python'>('sql');
  const p = useMemo(() => runPipeline(steps), [steps]);
  const shown = steps.kpi ? p.kpi : p.rawKpi;
  const anyStep = steps.dedup || steps.dates || steps.nulls;
  const stale = !steps.kpi && anyStep;
  const set = (k: keyof Steps) => (v: boolean) => setSteps((s) => ({ ...s, [k]: v }));

  const statusOf = (r: ViewRow) => {
    if (r.status === 'ok' && r.date.state === 'defect') return { text: t(q.stDate), cls: 'text-amber' };
    return {
      ok: { text: t(q.stOk), cls: 'text-accent' },
      imputed: { text: t(q.stImputed), cls: 'text-accent' },
      dup: { text: t(q.stDup), cls: 'text-crimson' },
      null: { text: t(q.stNull), cls: 'text-crimson' },
      invalid: { text: t(q.stInvalid), cls: 'text-crimson' },
      outlier: { text: t(q.stOutlier), cls: 'text-amber' },
    }[r.status];
  };

  const kept = p.rows.filter((r) => !r.removed);
  const issues = kept.filter((r) => (r.status !== 'ok' && r.status !== 'imputed') || r.date.state === 'defect').length;
  const snippet = anyStep || steps.kpi ? buildSnippet(steps, lang).join('\n') : lang === 'sql' ? t(q.noSteps) : t(q.noSteps).replace(/^--/, '#');

  const kpis = [
    { label: t(q.validRows), value: `${shown.validRows}/${shown.totalRows}`, raw: `${p.rawKpi.validRows}/${p.rawKpi.totalRows}` },
    { label: t(q.completeness), value: pct(shown.completeness), raw: pct(p.rawKpi.completeness) },
    { label: t(q.totalValue), value: `${nf(shown.totalValue)} ₸`, raw: `${nf(p.rawKpi.totalValue)} ₸` },
  ];

  return (
    <>
      <PageHeader
        route="data"
        lead={t(q.lead)}
        aside={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-solid btn-sm" onClick={() => setSteps(ETL_ON)}>{t(q.applyAll)}</button>
            <button type="button" className="btn-line btn-sm" onClick={() => setSteps(ETL_OFF)}>{t(q.reset)}</button>
          </div>
        }
      />

      <div className="wrap mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Rubric>{t(q.steps)}</Rubric>
          <Toggle n="01" checked={steps.dedup} onChange={set('dedup')} label={t(q.dedup)} code="DISTINCT ON (order_id, sku, qty)" />
          <Toggle n="02" checked={steps.dates} onChange={set('dates')} label={t(q.dates)} code="to_date(order_date, 'DD.MM.YYYY')" />
          <Toggle n="03" checked={steps.nulls} onChange={set('nulls')} label={t(q.nulls)} code="COALESCE(price, median) · qty BETWEEN 1 AND 500" />
          <Toggle n="04" checked={steps.kpi} onChange={set('kpi')} label={t(q.kpi)} code="SUM(qty * price)" />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <dl className="grid border-y-2 border-ink sm:grid-cols-3">
            {kpis.map((k, i) => (
              <div key={k.label} className={`py-5 ${i ? 'border-t border-rule sm:border-l sm:border-t-0 sm:pl-5' : ''} sm:pr-4`}>
                <dt className="text-[12.5px] text-ink-3">{k.label}</dt>
                <dd className={`num mt-2 font-mono text-[26px] font-semibold leading-none ${stale ? 'text-ink-4' : 'text-ink'}`}>{k.value}</dd>
                <dd className="mt-2 h-4 font-mono text-[11px]">
                  {stale ? <span className="text-amber">{t(q.stale)}</span> : steps.kpi && k.raw !== k.value ? <span className="text-ink-4 line-through">{k.raw}</span> : null}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <Rubric>{t(q.pipelineLog)}</Rubric>
            <ul className="font-mono text-[12.5px]">
              {([
                [steps.dedup, p.log.dup, t(q.removedDup)],
                [steps.dates, p.log.dates, t(q.normalizedDates)],
                [steps.nulls, p.log.imputed, t(q.imputed)],
                [steps.nulls, p.log.filtered, t(q.filtered)],
              ] as const).map(([on, n, text], i) => (
                <li key={i} className={`grid grid-cols-[1.5rem_2rem_1fr] border-b border-rule py-2 ${on ? 'text-ink' : 'text-ink-4'}`}>
                  <span className={on ? 'text-accent' : ''}>{on ? '✓' : '·'}</span>
                  <span className="num font-semibold">{on ? n : '–'}</span>
                  <span className="font-sans text-[13px]">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full-width dataset */}
      <section className="mt-14 border-y border-ink bg-paper">
        <div className="wrap flex flex-wrap items-baseline justify-between gap-3 border-b border-rule py-3">
          <span className="font-mono text-[11.5px] text-ink-2">
            raw.orders · <span className="num">{kept.length}</span> {t(q.rows)} · <span className={`num font-semibold ${issues ? 'text-crimson' : 'text-accent'}`}>{issues}</span> {t(q.issues)}
          </span>
          <div className="flex flex-wrap gap-4 text-[11.5px] text-ink-2">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-crimson-soft ring-1 ring-crimson/40" />{t(q.legendDefect)}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-accent-soft ring-1 ring-accent/40" />{t(q.legendFixed)}</span>
            <span className="flex items-center gap-1.5"><span className="h-px w-3 bg-ink-3" />{t(q.legendRemoved)}</span>
          </div>
        </div>
        <div className="wrap overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="font-mono text-[10.5px] uppercase tracking-wider text-ink-3">
                {[q.colId, q.colDate, q.colCustomer, q.colSku, q.colQty, q.colPrice, q.colTotal, q.colStatus].map((c, i) => (
                  <th key={i} scope="col" className={`border-b border-rule-strong px-3 py-3 font-medium first:pl-0 ${i >= 4 && i <= 6 ? 'text-right' : ''}`}>{t(c)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono">
              {p.rows.map((r) => {
                const st = statusOf(r);
                return (
                  <tr key={r.key} className={`border-b border-rule transition-opacity ${r.removed ? 'text-ink-4 line-through decoration-ink-3' : 'text-ink'}`}>
                    <td className="whitespace-nowrap py-2.5 pr-3">{r.order_id}</td>
                    <td className={`whitespace-nowrap px-3 py-2.5 ${cellCls(r.date.state, r.removed)}`}>{r.date.value}</td>
                    <td className={`whitespace-nowrap px-3 py-2.5 font-sans ${cellCls(r.customer.state, r.removed)}`}>{r.customer.value ?? 'NULL'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-ink-2">{r.sku}</td>
                    <td className={`num whitespace-nowrap px-3 py-2.5 text-right ${cellCls(r.qty.state, r.removed)}`}>{r.qty.value ?? 'NULL'}</td>
                    <td className={`num whitespace-nowrap px-3 py-2.5 text-right ${cellCls(r.price.state, r.removed)}`}>{r.price.value == null ? 'NULL' : nf(r.price.value)}</td>
                    <td className="num whitespace-nowrap px-3 py-2.5 text-right">{r.total == null ? '—' : nf(r.total)}</td>
                    <td className={`whitespace-nowrap px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-wider ${r.removed ? '' : st.cls}`}>{st.text}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="wrap mt-14">
        <Rubric
          meta={
            <div className="seg">
              {(['sql', 'python'] as const).map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`seg-btn ${lang === l ? 'bg-ink text-canvas' : 'text-ink-3 hover:text-ink'}`}>
                  {l === 'sql' ? 'SQL' : 'pandas'}
                </button>
              ))}
            </div>
          }
        >
          {t(q.snippet)}
        </Rubric>
        <CodeBlock className="mt-4" title={lang === 'sql' ? 'transform_orders.sql' : 'transform_orders.py'} code={snippet} />
      </div>

      <NextStep route="data" />
    </>
  );
}

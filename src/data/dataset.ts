/**
 * Sample order records with deliberate, realistic defects.
 * Defects: duplicate (#1003 twice), DD.MM.YYYY / DD/MM/YYYY dates, null price, null customer,
 * negative quantity, outlier quantity.
 */
export type RawRow = {
  key: string;
  order_id: string;
  date: string;
  customer: string | null;
  sku: string;
  qty: number | null;
  price: number | null;
};

export const rawRows: RawRow[] = [
  { key: 'r1', order_id: 'ORD-1001', date: '2026-10-18', customer: 'Altyn Trade LLP', sku: 'SKU-1042', qty: 12, price: 4500 },
  { key: 'r2', order_id: 'ORD-1002', date: '18.10.2026', customer: 'Nomad Retail', sku: 'SKU-2210', qty: 5, price: 12800 },
  { key: 'r3', order_id: 'ORD-1003', date: '2026-10-19', customer: 'Steppe Foods', sku: 'SKU-1042', qty: 8, price: 4500 },
  { key: 'r4', order_id: 'ORD-1003', date: '2026-10-19', customer: 'Steppe Foods', sku: 'SKU-1042', qty: 8, price: 4500 },
  { key: 'r5', order_id: 'ORD-1004', date: '19/10/2026', customer: 'Kaspi Market', sku: 'SKU-3301', qty: 3, price: null },
  { key: 'r6', order_id: 'ORD-1005', date: '2026-10-20', customer: null, sku: 'SKU-2210', qty: 2, price: 12800 },
  { key: 'r7', order_id: 'ORD-1006', date: '20.10.2026', customer: 'Altyn Trade LLP', sku: 'SKU-3301', qty: -4, price: 7200 },
  { key: 'r8', order_id: 'ORD-1007', date: '2026-10-21', customer: 'Baiterek Supply', sku: 'SKU-1042', qty: 9999, price: 4500 },
  { key: 'r9', order_id: 'ORD-1008', date: '21.10.2026', customer: 'Nomad Retail', sku: 'SKU-3301', qty: 6, price: 7200 },
  { key: 'r10', order_id: 'ORD-1009', date: '2026-10-22', customer: 'Steppe Foods', sku: 'SKU-2210', qty: 4, price: 12800 },
];

/** Plausible upper bound for a single order line (IQR-derived business rule). */
export const QTY_MAX = 500;

export type CellState = 'ok' | 'defect' | 'fixed';
export type RowStatus = 'ok' | 'dup' | 'null' | 'invalid' | 'outlier' | 'imputed';

export type ViewRow = {
  key: string;
  order_id: string;
  date: { value: string; state: CellState };
  customer: { value: string | null; state: CellState };
  sku: string;
  qty: { value: number | null; state: CellState };
  price: { value: number | null; state: CellState };
  total: number | null;
  status: RowStatus;
  /** row will be dropped by an active step (shown struck-through) */
  removed: boolean;
};

export type Steps = { dedup: boolean; dates: boolean; nulls: boolean; kpi: boolean };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function toIso(d: string): string {
  if (ISO.test(d)) return d;
  const m = d.match(/^(\d{2})[./](\d{2})[./](\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : d;
}

function median(nums: number[]) {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

/** Median price per SKU from complete rows — used for imputation. */
export function skuMedians(rows: RawRow[]) {
  const by: Record<string, number[]> = {};
  rows.forEach((r) => {
    if (r.price != null) (by[r.sku] ??= []).push(r.price);
  });
  return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, median(v)]));
}

export type Pipeline = {
  rows: ViewRow[];
  log: { dup: number; dates: number; imputed: number; filtered: number };
  kpi: { validRows: number; totalRows: number; completeness: number; totalValue: number };
  rawKpi: { validRows: number; totalRows: number; completeness: number; totalValue: number };
};

function isValidRaw(r: { customer: string | null; qty: number | null; price: number | null; date: string }) {
  return r.customer != null && r.qty != null && r.qty > 0 && r.qty <= QTY_MAX && r.price != null && ISO.test(r.date);
}

function completenessOf(rows: { customer: unknown; qty: unknown; price: unknown; date: unknown }[]) {
  if (!rows.length) return 0;
  const fields = rows.length * 4;
  const filled = rows.reduce((n, r) => n + [r.customer, r.qty, r.price, r.date].filter((v) => v != null).length, 0);
  return filled / fields;
}

export function runPipeline(steps: Steps): Pipeline {
  const medians = skuMedians(rawRows);
  const seen = new Set<string>();
  let dup = 0, dates = 0, imputed = 0, filtered = 0;

  const rows: ViewRow[] = rawRows.map((r) => {
    const sig = `${r.order_id}|${r.date}|${r.sku}|${r.qty}`;
    const isDup = seen.has(sig);
    seen.add(sig);

    const dateFixed = steps.dates && !ISO.test(r.date);
    const date = { value: steps.dates ? toIso(r.date) : r.date, state: (dateFixed ? 'fixed' : ISO.test(r.date) ? 'ok' : 'defect') as CellState };

    const priceImputed = steps.nulls && r.price == null;
    const price = { value: priceImputed ? medians[r.sku] ?? null : r.price, state: (priceImputed ? 'fixed' : r.price == null ? 'defect' : 'ok') as CellState };

    const qtyBad = r.qty == null || r.qty <= 0 || r.qty > QTY_MAX;
    const qty = { value: r.qty, state: (qtyBad ? 'defect' : 'ok') as CellState };
    const customer = { value: r.customer, state: (r.customer == null ? 'defect' : 'ok') as CellState };

    let status: RowStatus = 'ok';
    if (isDup) status = 'dup';
    else if (r.customer == null || (r.price == null && !priceImputed)) status = 'null';
    else if (r.qty != null && r.qty > QTY_MAX) status = 'outlier';
    else if (qtyBad) status = 'invalid';
    else if (priceImputed) status = 'imputed';

    let removed = false;
    if (isDup && steps.dedup) { removed = true; dup++; }
    else if (steps.nulls && (r.customer == null || qtyBad)) { removed = true; filtered++; }
    if (dateFixed && !removed) dates++;
    if (priceImputed && !removed) imputed++;

    const total = qty.value != null && price.value != null ? qty.value * price.value : null;
    return { key: r.key, order_id: r.order_id, sku: r.sku, date, customer, qty, price, total, status, removed };
  });

  const kept = rows.filter((r) => !r.removed);
  const kpiOf = (rs: { customer: string | null; qty: number | null; price: number | null; date: string; total: number | null }[]) => ({
    validRows: rs.filter(isValidRaw).length,
    totalRows: rs.length,
    completeness: completenessOf(rs),
    // Naive aggregate: SUM over every non-null total, as a careless report would compute it.
    totalValue: rs.reduce((s, r) => s + (r.total ?? 0), 0),
  });

  const rawKpi = kpiOf(rawRows.map((r) => ({ ...r, total: r.qty != null && r.price != null ? r.qty * r.price : null })));
  const kpi = kpiOf(kept.map((r) => ({ customer: r.customer.value, qty: r.qty.value, price: r.price.value, date: r.date.value, total: r.total })));

  return { rows, log: { dup, dates, imputed, filtered }, kpi, rawKpi };
}

export function buildSnippet(steps: Steps, lang: 'sql' | 'python'): string[] {
  const out: string[] = [];
  if (lang === 'sql') {
    out.push('WITH src AS (', '  SELECT * FROM raw.orders', ')');
    if (steps.dedup)
      out.push(', dedup AS (', '  SELECT DISTINCT ON (order_id, sku, qty) *', '  FROM src', '  ORDER BY order_id, sku, qty, loaded_at DESC', ')');
    const prev = steps.dedup ? 'dedup' : 'src';
    const dateExpr = steps.dates
      ? "CASE\n           WHEN order_date ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN order_date::date\n           ELSE to_date(replace(order_date, '/', '.'), 'DD.MM.YYYY')\n         END"
      : 'order_date';
    const priceExpr = steps.nulls
      ? 'COALESCE(price, percentile_cont(0.5) WITHIN GROUP (ORDER BY price)\n                         OVER (PARTITION BY sku))'
      : 'price';
    out.push(', clean AS (', '  SELECT order_id,', `         ${dateExpr} AS order_date,`, '         customer, sku, qty,', `         ${priceExpr} AS price`, `  FROM ${prev}`);
    if (steps.nulls) out.push(`  WHERE customer IS NOT NULL`, `    AND qty > 0 AND qty <= ${QTY_MAX}`);
    out.push(')');
    if (steps.kpi)
      out.push('SELECT COUNT(*)                AS valid_rows,', '       SUM(qty * price)        AS total_value_kzt', 'FROM clean;');
    else out.push('SELECT * FROM clean;');
  } else {
    out.push('import pandas as pd', '', "df = pd.read_csv('orders.csv')");
    if (steps.dedup) out.push("df = df.drop_duplicates(subset=['order_id', 'sku', 'qty'], keep='last')");
    if (steps.dates)
      out.push(
        "iso = pd.to_datetime(df['order_date'], format='%Y-%m-%d', errors='coerce')",
        "dmy = pd.to_datetime(df['order_date'].str.replace('/', '.'), format='%d.%m.%Y', errors='coerce')",
        "df['order_date'] = iso.fillna(dmy).dt.strftime('%Y-%m-%d')",
      );
    if (steps.nulls)
      out.push(
        "df['price'] = df['price'].fillna(df.groupby('sku')['price'].transform('median'))",
        `df = df[df['customer'].notna() & df['qty'].between(1, ${QTY_MAX})]`,
      );
    if (steps.kpi)
      out.push('', "kpi = {", "    'valid_rows': len(df),", "    'total_value_kzt': float((df['qty'] * df['price']).sum()),", '}');
  }
  return out;
}

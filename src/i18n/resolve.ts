import type { Lang } from './index';

function isL(v: unknown): v is { kz: string; ru: string } {
  return !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 2 && 'kz' in v && 'ru' in v;
}

/** Deep-resolve bilingual leaves ({kz, ru}) inside a sample JSON payload. */
export function resolveL(value: unknown, lang: Lang): unknown {
  if (isL(value)) return value[lang];
  if (Array.isArray(value)) return value.map((v) => resolveL(v, lang));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveL(v, lang)]));
  }
  return value;
}

export const pretty = (v: unknown, lang: Lang) => JSON.stringify(resolveL(v, lang), null, 2);

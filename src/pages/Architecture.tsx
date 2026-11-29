import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { pretty } from '../i18n/resolve';
import { allModules, layers } from '../data/modules';
import { CodeBlock } from '../components/ui';
import { NextStep, PageHeader } from '../components/Page';

type Mod = (typeof allModules)[number];

const QUICK = ['RAG', 'PSI', 'Pydantic', 'ONNX', 'SHAP', 'CDC', 'NER', 'MAE'];

function haystack(m: Mod) {
  return [
    m.code, m.title.kz, m.title.ru, m.summary.kz, m.summary.ru, ...m.tags,
    ...m.tools.flatMap((x) => [x.name, x.note.kz, x.note.ru]),
    ...m.metrics.flatMap((x) => [x.name, x.note.kz, x.note.ru]),
  ].join(' ').toLowerCase();
}

function ModuleDrawer({ mod, onClose, onNav }: { mod: Mod; onClose: () => void; onNav: (dir: 1 | -1) => void }) {
  const { t, lang } = useI18n();
  const a = ui.arch;
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);
  useEffect(() => {
    panelRef.current?.focus();
    panelRef.current?.scrollTo({ top: 0 });
  }, [mod.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNav]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="module-title">
      <button type="button" className="fade-in absolute inset-0 cursor-default bg-ink/45" onClick={onClose} aria-label={t(a.close)} tabIndex={-1} />
      <div ref={panelRef} tabIndex={-1} className="drawer-in relative flex h-full w-full max-w-[720px] flex-col overflow-y-auto border-l border-ink bg-canvas outline-none">
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-ink bg-canvas px-5 py-3 sm:px-8">
          <span className="shrink-0 whitespace-nowrap font-mono text-[12px] font-semibold text-accent">{mod.code}</span>
          <span className="truncate font-mono text-[11px] uppercase tracking-wider text-ink-3">{t(a.layer)} {mod.layer.index} · {t(mod.layer.title)}</span>
          <div className="ml-auto flex items-center">
            <button type="button" className="p-1.5 text-ink-3 hover:text-ink" onClick={() => onNav(-1)} aria-label={t(a.prev)}><ChevronLeft size={18} /></button>
            <button type="button" className="p-1.5 text-ink-3 hover:text-ink" onClick={() => onNav(1)} aria-label={t(a.next)}><ChevronRight size={18} /></button>
            <button type="button" className="ml-2 border-l border-rule p-1.5 pl-3 text-ink-3 hover:text-ink" onClick={onClose} aria-label={t(a.close)}><X size={18} /></button>
          </div>
        </div>

        <div key={mod.id} className="fade-in px-5 pb-12 pt-8 sm:px-8">
          <h2 id="module-title" className="display text-[28px] leading-tight sm:text-[34px]">{t(mod.title)}</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.6] text-ink-2">{t(mod.summary)}</p>

          <section className="mt-10">
            <h3 className="eyebrow border-b border-rule pb-2">{t(a.contract)}</h3>
            <div className="mt-4 grid gap-px">
              <CodeBlock title={`→ ${t(a.input)}`} code={pretty(mod.input, lang)} />
              <CodeBlock title={`← ${t(a.output)}`} code={pretty(mod.output, lang)} />
            </div>
          </section>

          <section className="mt-10">
            <h3 className="eyebrow border-b border-rule pb-2">{t(a.tools)}</h3>
            <dl>
              {mod.tools.map((tool) => (
                <div key={tool.name} className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-6">
                  <dt className="font-mono text-[12.5px] font-semibold text-ink">{tool.name}</dt>
                  <dd className="text-[13.5px] text-ink-2">{t(tool.note)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-10">
            <h3 className="eyebrow border-b border-rule pb-2">{t(a.metrics)}</h3>
            <dl className="grid sm:grid-cols-3">
              {mod.metrics.map((mt, i) => (
                <div key={mt.name} className={`border-b border-rule py-3 sm:border-b-0 sm:py-4 ${i ? 'sm:border-l sm:pl-4' : ''} sm:pr-4`}>
                  <dt className="font-mono text-[12.5px] font-semibold text-accent">{mt.name}</dt>
                  <dd className="mt-1 text-[12.5px] leading-snug text-ink-2">{t(mt.note)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-10 grid gap-6 border-t border-ink pt-6 sm:grid-cols-2">
            <div className="callout border-amber">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-amber">{t(a.risk)}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-ink">{t(mod.risk)}</p>
            </div>
            <div className="callout border-accent">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-accent">{t(a.mitigation)}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-ink">{t(mod.mitigation)}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function Architecture() {
  const { t } = useI18n();
  const a = ui.arch;
  const [params, setParams] = useSearchParams();
  const layer = params.get('layer') ?? 'all';
  const q = params.get('q') ?? '';
  const openId = params.get('m');

  const update = useCallback(
    (patch: Record<string, string | null>, replace = true) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        return next;
      }, { replace });
    },
    [setParams],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return allModules.filter((m) => (layer === 'all' || m.layer.id === layer) && (!needle || haystack(m).includes(needle)));
  }, [layer, q]);

  const open = allModules.find((m) => m.id === openId) ?? null;
  const nav = useCallback(
    (dir: 1 | -1) => {
      const list = filtered.length ? filtered : allModules;
      const i = list.findIndex((m) => m.id === openId);
      const next = list[(i + dir + list.length) % list.length];
      update({ m: next.id });
    },
    [filtered, openId, update],
  );
  const close = useCallback(() => update({ m: null }), [update]);

  const grouped = layers.map((l) => ({ layer: l, mods: filtered.filter((m) => m.layer.id === l.id) })).filter((g) => g.mods.length);

  return (
    <>
      <PageHeader route="architecture" lead={t(a.lead)} />

      <div className="wrap mt-10 grid gap-10 lg:grid-cols-12">
        {/* Filter column */}
        <aside className="lg:col-span-3">
          <div className="space-y-8 lg:sticky lg:top-24">
            <div>
              <label htmlFor="mod-search" className="eyebrow">{t(a.searchLabel)}</label>
              <div className="relative mt-2">
                <Search size={15} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
                <input id="mod-search" type="search" value={q} onChange={(e) => update({ q: e.target.value || null })} placeholder={t(a.search)} className="field pl-6 text-[13.5px]" />
              </div>
            </div>

            <fieldset>
              <legend className="eyebrow">{t(a.layer)}</legend>
              <ul className="mt-2 border-t border-rule">
                {[{ id: 'all', index: '—', title: a.allLayers, count: allModules.length }, ...layers.map((l) => ({ id: l.id, index: l.index, title: l.title, count: l.modules.length }))].map((l) => {
                  const on = layer === l.id;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => update({ layer: l.id === 'all' ? null : l.id })}
                        className={`flex w-full items-baseline gap-3 border-b border-rule py-2.5 pl-3 text-left text-[13.5px] transition-colors ${on ? 'border-l-2 border-l-accent font-semibold text-ink' : 'border-l-2 border-l-transparent text-ink-2 hover:text-ink'}`}
                      >
                        <span className="w-5 font-mono text-[11px] text-ink-4">{l.index}</span>
                        <span className="flex-1">{t(l.title)}</span>
                        <span className="num font-mono text-[11px] text-ink-4">{l.count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>

            <div>
              <div className="eyebrow">{t(a.quick)}</div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
                {QUICK.map((k) => (
                  <button key={k} type="button" onClick={() => update({ q: q === k ? null : k })} aria-pressed={q === k} className={`font-mono text-[12px] ${q === k ? 'text-accent underline underline-offset-4' : 'text-ink-2 hover:text-accent'}`}>
                    #{k}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Roster */}
        <div className="min-w-0 lg:col-span-9">
          <div className="flex items-baseline justify-between border-b border-ink pb-2 font-mono text-[11px] text-ink-3">
            <span><span className="num text-ink">{filtered.length}</span> / {allModules.length} {t(a.shown)}</span>
            {(q || layer !== 'all') && <button type="button" onClick={() => update({ q: null, layer: null })} className="link-u">{t(a.clear)}</button>}
          </div>

          {grouped.length === 0 && <p className="callout mt-8 border-amber text-[14px] text-ink-2">{t(a.noResults)}</p>}

          {grouped.map(({ layer: l, mods }) => (
            <section key={l.id} className="mt-10 first:mt-6" aria-labelledby={`layer-${l.id}`}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-[12px] text-accent">L{l.index}</span>
                <h2 id={`layer-${l.id}`} className="display text-[20px] sm:text-[22px]">{t(l.title)}</h2>
                <span className="text-[13px] text-ink-3">{t(l.subtitle)}</span>
              </div>
              <ul className="mt-3 border-t border-rule-strong">
                {mods.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => update({ m: m.id }, false)}
                      className="group grid w-full grid-cols-[3.75rem_minmax(0,1fr)_auto] items-start gap-x-4 border-b border-rule py-5 text-left transition-colors hover:bg-paper md:grid-cols-[4.5rem_minmax(0,1.3fr)_minmax(0,1fr)_auto] md:gap-x-6"
                    >
                      <span className="pt-1 font-mono text-[11.5px] text-ink-3 group-hover:text-accent">{m.code}</span>
                      <span className="min-w-0">
                        <span className="block text-[16px] font-semibold leading-snug text-ink group-hover:text-accent">{t(m.title)}</span>
                        <span className="mt-1 block text-[13.5px] leading-[1.55] text-ink-2">{t(m.summary)}</span>
                      </span>
                      <span className="order-last col-start-2 mt-2 font-mono text-[11.5px] leading-relaxed text-ink-3 md:order-none md:col-start-auto md:mt-1">
                        {m.tools.map((x) => x.name).join(' · ')}
                      </span>
                      <ArrowRight size={18} strokeWidth={1.5} className="mt-1 text-ink-4 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-label={t(a.open)} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <NextStep route="architecture" />
      {open && <ModuleDrawer mod={open} onClose={close} onNav={nav} />}
    </>
  );
}

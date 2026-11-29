import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldAlert, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { pretty } from '../i18n/resolve';
import { allModules, layers } from '../data/modules';
import { CodeBlock, SectionHead, icons } from './ui';

function ModuleDrawer({ index, onClose, onNav }: { index: number; onClose: () => void; onNav: (i: number) => void }) {
  const { t, lang } = useI18n();
  const m = allModules[index];
  const Icon = icons[m.icon];
  const panelRef = useRef<HTMLDivElement>(null);
  const a = ui.arch;

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav((index + 1) % allModules.length);
      if (e.key === 'ArrowLeft') onNav((index - 1 + allModules.length) % allModules.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onClose, onNav]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [index]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="module-title">
      <button type="button" className="fade-in absolute inset-0 cursor-default bg-ink-900/40" onClick={onClose} aria-label={t(a.close)} tabIndex={-1} />
      <div ref={panelRef} tabIndex={-1} className="drawer-in relative flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl outline-none">
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <span className="chip">{m.code}</span>
          <span className="truncate font-mono text-[11px] uppercase tracking-wider text-slate-500">
            {t(a.layer)} {m.layer.index} · {t(m.layer.title)}
          </span>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink-900" onClick={() => onNav((index - 1 + allModules.length) % allModules.length)} aria-label={t(a.prev)}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink-900" onClick={() => onNav((index + 1) % allModules.length)} aria-label={t(a.next)}>
              <ChevronRight size={18} />
            </button>
            <button type="button" className="ml-1 rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink-900" onClick={onClose} aria-label={t(a.close)}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-7 px-4 py-6 sm:px-6">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-ink-700">
              <Icon size={22} aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 id="module-title" className="text-xl font-semibold tracking-tight text-ink-900">{t(m.title)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(m.summary)}</p>
            </div>
          </div>

          <section>
            <h4 className="label mb-2">{t(a.contract)}</h4>
            <div className="grid gap-3">
              <CodeBlock title={t(a.input)} code={pretty(m.input, lang)} />
              <CodeBlock title={t(a.output)} code={pretty(m.output, lang)} />
            </div>
          </section>

          <section>
            <h4 className="label mb-2">{t(a.tools)}</h4>
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {m.tools.map((tool) => (
                <li key={tool.name} className="flex flex-col gap-0.5 px-3 py-2.5 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="font-mono text-[12.5px] font-medium text-ink-900 sm:w-56 sm:shrink-0">{tool.name}</span>
                  <span className="text-[13px] text-slate-600">{t(tool.note)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="label mb-2">{t(a.metrics)}</h4>
            <div className="grid gap-2 sm:grid-cols-3">
              {m.metrics.map((mt) => (
                <div key={mt.name} className="panel-muted p-3">
                  <div className="font-mono text-[12.5px] font-semibold text-indigo-800">{mt.name}</div>
                  <div className="mt-1 text-[12.5px] leading-snug text-slate-600">{t(mt.note)}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <ShieldAlert size={16} aria-hidden /> {t(a.risk)}
            </h4>
            <p className="mt-2 text-[13.5px] leading-relaxed text-amber-900/90">{t(m.risk)}</p>
            <div className="mt-3 border-t border-amber-200 pt-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-800">{t(a.mitigation)}</span>
              <p className="mt-1 text-[13.5px] leading-relaxed text-slate-800">{t(m.mitigation)}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function Architecture() {
  const { t } = useI18n();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const a = ui.arch;

  return (
    <section id="architecture" className="border-b border-slate-200 py-14 sm:py-20">
      <div className="container-page">
        <SectionHead kicker={t(a.kicker)} title={t(a.title)} lead={t(a.lead)} />

        <div className="mt-8 space-y-6">
          {layers.map((layer, li) => (
            <div key={layer.id} className="grid gap-3 lg:grid-cols-[220px_1fr] lg:gap-6">
              <div className="flex items-baseline gap-3 lg:block lg:border-r lg:border-slate-200 lg:pr-6 lg:pt-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  {t(a.layer)} <span className="text-indigo-700">{layer.index}</span>
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-ink-900 lg:mt-1">{t(layer.title)}</div>
                  <div className="hidden text-[12.5px] text-slate-500 sm:block">{t(layer.subtitle)}</div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {layer.modules.map((m, mi) => {
                  const Icon = icons[m.icon];
                  const idx = li * 3 + mi;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setOpenIdx(idx)}
                      className="group flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-ink-700 group-hover:border-indigo-200 group-hover:bg-indigo-50">
                          <Icon size={18} aria-hidden />
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">{m.code}</span>
                      </div>
                      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-ink-900">{t(m.title)}</h3>
                      <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-600">{t(m.summary)}</p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {m.tags.map((tag) => (
                          <span key={tag} className="chip">{tag}</span>
                        ))}
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-indigo-700">
                        {t(a.open)} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      {openIdx != null && <ModuleDrawer index={openIdx} onClose={() => setOpenIdx(null)} onNav={setOpenIdx} />}
    </section>
  );
}

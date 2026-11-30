import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regionById } from '../data/regions';
import { gallery, type Theme } from '../data/gallery';
import { photos } from '../data/photos';
import Img from '../components/Img';
import { Stagger, StaggerItem } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

const THEMES: Theme[] = ['steppe', 'lakes', 'architecture', 'traditions'];

function Lightbox({ items, index, onClose, onNav }: { items: typeof gallery; index: number; onClose: () => void; onNav: (i: number) => void }) {
  const { t } = useI18n();
  const g = ui.gallery;
  const item = items[index];
  const p = photos[item.photo];
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const prev = useCallback(() => onNav((index - 1 + items.length) % items.length), [index, items.length, onNav]);
  const next = useCallback(() => onNav((index + 1) % items.length), [index, items.length, onNav]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.body.style.overflow = ''; prevFocus?.focus?.(); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose, prev, next]);

  return (
    <div ref={ref} tabIndex={-1} className="fixed inset-0 z-50 flex flex-col bg-[#0B0D11] text-white outline-none" role="dialog" aria-modal="true" aria-label={t(item.caption)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) (dx > 0 ? prev() : next()); touch.current = null; }}>
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <span className="text-[13px] tabular-nums text-white/70">{index + 1} {t(g.of)} {items.length}</span>
        <button type="button" onClick={onClose} aria-label={t(ui.close)} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"><X size={20} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        <Img key={item.photo} id={item.photo} alt={t(item.caption)} className="fade-in max-h-full w-auto max-w-full !bg-transparent !object-contain" sizes="100vw" priority />
        <button type="button" onClick={prev} aria-label={t(g.prev)} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:flex"><ChevronLeft size={24} /></button>
        <button type="button" onClick={next} aria-label={t(g.next)} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:flex"><ChevronRight size={24} /></button>
      </div>
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="font-serif text-[20px] leading-snug">{t(item.caption)}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[12.5px] text-white/60">
            <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden />{t(regionById(item.region).name)}</span>
            <span>{t(ui.gallery[item.theme])}</span>
            {p && <a href={p.page} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{t(ui.photoCredit)}: {p.author} · {p.license}</a>}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={prev} aria-label={t(g.prev)} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 sm:hidden"><ChevronLeft size={20} /></button>
          <button type="button" onClick={next} aria-label={t(g.next)} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 sm:hidden"><ChevronRight size={20} /></button>
          <Link to={`/tours?region=${item.region}`} className="btn-ochre btn-sm">{t(g.viewRegionTours)}</Link>
        </div>
      </div>
    </div>
  );
}

export default function Gallery() {
  const { t } = useI18n();
  const g = ui.gallery;
  const [params, setParams] = useSearchParams();
  const theme = (params.get('theme') ?? '') as Theme | '';
  const [open, setOpen] = useState<number | null>(null);
  const items = gallery.filter((x) => photos[x.photo] && (!theme || x.theme === theme));

  return (
    <>
      <PageHead title={ui.pageTitle.gallery} lead={t(g.lead)} />
      <div className="wrap mt-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t(ui.category)}>
          <button type="button" onClick={() => setParams({}, { replace: true })} aria-pressed={!theme} className={`chip ${!theme ? 'chip-on' : 'chip-off'}`}>{t(ui.all)}</button>
          {THEMES.map((th) => (
            <button key={th} type="button" onClick={() => setParams({ theme: th }, { replace: true })} aria-pressed={theme === th} className={`chip ${theme === th ? 'chip-on' : 'chip-off'}`}>{t(g[th])}</button>
          ))}
        </div>
        <Stagger as="ul" key={theme} amount={0.02} className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
          {items.map((it, i) => (
            <StaggerItem as="li" key={it.photo} className="break-inside-avoid">
              <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-2xl border border-line bg-sand-3 text-left transition-[border-color,box-shadow] duration-300 hover:border-teal/40 hover:shadow-glow">
                <Img id={it.photo} alt={t(it.caption)} className="w-full group-hover:scale-[1.06]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 to-transparent p-4 pt-10 text-white opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                  <span className="block font-serif text-[17px] leading-snug">{t(it.caption)}</span>
                  <span className="mt-0.5 block text-[12px] text-white/75">{t(regionById(it.region).name)} · {t(g[it.theme])}</span>
                </span>
              </button>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
      <CrossLinks links={[
        { to: '/destinations', eyebrow: ui.nav.destinations, title: ui.pageTitle.destinations },
        { to: '/tours', eyebrow: ui.nav.tours, title: ui.pageTitle.tours },
      ]} />
      {open != null && items[open] && <Lightbox items={items} index={open} onClose={() => setOpen(null)} onNav={setOpen} />}
    </>
  );
}

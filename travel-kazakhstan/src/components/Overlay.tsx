import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';

function useModalBehaviour(onClose: () => void, ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose, ref]);
}

/** Right-hand slide-over drawer. */
export function Drawer({ onClose, label, children }: { onClose: () => void; label: string; children: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useModalBehaviour(onClose, ref);
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" tabIndex={-1} aria-label={t(ui.close)} onClick={onClose} className="fade-in absolute inset-0 cursor-default bg-ink/50" />
      <div ref={ref} tabIndex={-1} className="drawer-in relative h-full w-full max-w-[640px] overflow-y-auto bg-sand outline-none">
        <button type="button" onClick={onClose} aria-label={t(ui.close)} className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

/** Centered modal dialog. */
export function Modal({ onClose, label, children, wide = false }: { onClose: () => void; label: string; children: ReactNode; wide?: boolean }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useModalBehaviour(onClose, ref);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" tabIndex={-1} aria-label={t(ui.close)} onClick={onClose} className="fade-in absolute inset-0 cursor-default bg-ink/50" />
      <div ref={ref} tabIndex={-1} className={`fade-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-sand outline-none sm:rounded-3xl ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}>
        <button type="button" onClick={onClose} aria-label={t(ui.close)} className="sticky right-4 top-4 z-10 float-right mr-4 mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-sm hover:bg-sand-2">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

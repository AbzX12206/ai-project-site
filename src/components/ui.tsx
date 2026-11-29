import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ text }: { text: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1400);
        }
      }}
      className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[#9C9A94] hover:text-white"
    >
      {done ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
      {done ? t(ui.wb.copied) : t(ui.wb.copy)}
    </button>
  );
}

export function CodeBlock({ code, title, className = '', maxH }: { code: string; title?: string; className?: string; maxH?: string }) {
  return (
    <div className={`min-w-0 bg-code ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <span className="truncate font-mono text-[10.5px] uppercase tracking-wider text-[#9C9A94]">{title}</span>
        <CopyButton text={code} />
      </div>
      <pre className={`code ${maxH ?? ''}`}><code>{code}</code></pre>
    </div>
  );
}

/** Hairline section label with optional right-side meta. */
export function Rubric({ children, meta, className = '' }: { children: React.ReactNode; meta?: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-rule pb-2 ${className}`}>
      <h2 className="eyebrow">{children}</h2>
      {meta && <div className="font-mono text-[11px] text-ink-3">{meta}</div>}
    </div>
  );
}

export const pct = (v: number | null, digits = 1) => (v == null || Number.isNaN(v) ? '—' : `${(v * 100).toFixed(digits)}%`);

import { useState, type ReactNode } from 'react';
import {
  Activity, BookOpen, Check, Copy, Database, FileText, GitBranch, Package, ScanEye, Server, ShieldCheck, Table,
  TrendingUp, UserCheck, type LucideIcon,
} from 'lucide-react';
import type { IconName } from '../data/modules';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';

export const icons: Record<IconName, LucideIcon> = {
  'shield-check': ShieldCheck, 'git-branch': GitBranch, database: Database, table: Table,
  'trending-up': TrendingUp, activity: Activity, 'file-text': FileText, 'scan-eye': ScanEye,
  'book-open': BookOpen, server: Server, package: Package, 'user-check': UserCheck,
};

export function SectionHead({ kicker, title, lead, aside }: { kicker: string; title: string; lead: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="kicker">{kicker}</p>
        <h2 className="h2">{title}</h2>
        <p className="lead">{lead}</p>
      </div>
      {aside}
    </div>
  );
}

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

export function CopyButton({ text, className = '' }: { text: string; className?: string }) {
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
      className={`inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10.5px] text-slate-300 hover:text-white ${className}`}
    >
      {done ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
      {done ? t(ui.wb.copied) : t(ui.wb.copy)}
    </button>
  );
}

export function CodeBlock({ code, title, className = '' }: { code: string; title?: string; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="flex items-center justify-between rounded-t-md border border-b-0 border-slate-800 bg-slate-900 px-3 py-1.5">
        <span className="truncate font-mono text-[10.5px] uppercase tracking-wider text-slate-400">{title}</span>
        <CopyButton text={code} />
      </div>
      <pre className="code rounded-t-none"><code>{code}</code></pre>
    </div>
  );
}

export const pct = (v: number | null, digits = 1) => (v == null || Number.isNaN(v) ? '—' : `${(v * 100).toFixed(digits)}%`);

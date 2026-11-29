import { ArrowUp, CircleCheck } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { Logo, StatusBadge, sections } from './Header';

export default function Footer() {
  const { t } = useI18n();
  const f = ui.footer;
  return (
    <footer className="border-t border-slate-200 bg-ink-900 text-slate-300">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-mono text-[15px] font-bold text-white">QAZAI OPS</span>
          </div>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-slate-400">{t(f.about)}</p>
          <StatusBadge className="mt-4 !border-emerald-800 !bg-emerald-950/40 !text-emerald-300" />
        </div>
        <nav aria-label={t(f.sections)}>
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{t(f.sections)}</div>
          <ul className="mt-3 space-y-2 text-[13px]">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-white">
                  <span className="mr-2 font-mono text-[11px] text-slate-500">0{i + 1}</span>
                  {t(s.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{t(f.principles)}</div>
          <ul className="mt-3 space-y-2 text-[13px]">
            {[f.p1, f.p2, f.p3].map((p, i) => (
              <li key={i} className="flex items-center gap-2"><CircleCheck size={14} className="text-emerald-400" aria-hidden />{t(p)}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-[12px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 QAZAI OPS · AI SYSTEM HUB · {t(f.rights)}</span>
          <a href="#top" className="inline-flex items-center gap-1 hover:text-white"><ArrowUp size={14} aria-hidden />{t(f.toTop)}</a>
        </div>
      </div>
    </footer>
  );
}

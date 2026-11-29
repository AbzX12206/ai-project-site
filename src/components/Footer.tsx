import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { pages } from '../routes';
import { Mark, StatusDot } from './Header';

export default function Footer() {
  const { t } = useI18n();
  const f = ui.footer;
  return (
    <footer className="mt-auto bg-ink text-[#C9C7C1]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 text-canvas">
            <Mark />
            <span className="font-mono text-[14px] font-bold">QAZAI OPS</span>
          </div>
          <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-[#A3A19B]">{t(f.about)}</p>
          <StatusDot className="mt-5 !text-[#A3A19B]" />
        </div>
        <nav className="md:col-span-4" aria-label={t(f.sections)}>
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7D7B75]">{t(f.sections)}</div>
          <ul className="mt-4 space-y-2.5 text-[13.5px]">
            <li><Link to="/" className="hover:text-canvas"><span className="mr-3 font-mono text-[11px] text-[#7D7B75]">00</span>{t(ui.nav.overview)}</Link></li>
            {pages.map((p) => (
              <li key={p.key}>
                <Link to={p.path} className="hover:text-canvas"><span className="mr-3 font-mono text-[11px] text-[#7D7B75]">{p.index}</span>{t(p.name)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7D7B75]">{t(f.principles)}</div>
          <ul className="mt-4 space-y-2.5 text-[13.5px]">
            {[f.p1, f.p2, f.p3].map((p, i) => (
              <li key={i} className="flex gap-3"><span className="font-mono text-[11px] text-[#5FA592]">—</span>{t(p)}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-5 text-[12px] text-[#7D7B75]">© 2026 QAZAI OPS · AI SYSTEM HUB · {t(f.rights)}</div>
      </div>
    </footer>
  );
}

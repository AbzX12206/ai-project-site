import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { nav } from '../routes';
import { Lockup } from './Brand';

export default function Footer() {
  const { t } = useI18n();
  const f = ui.footer;
  const [explore, company] = [nav.slice(1, 6), nav.slice(6)];
  return (
    <footer className="mt-auto border-t border-line bg-night text-[#C9C5BD]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Lockup tone="dark" />
          <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-[#A9A49B]">{t(f.about)}</p>
        </div>
        <nav className="md:col-span-2" aria-label={t(f.explore)}>
          <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#E0A458]">{t(f.explore)}</h2>
          <ul className="mt-4 space-y-2.5 text-[14px]">{explore.map((n) => <li key={n.path}><Link to={n.path} className="hover:text-white">{t(n.label)}</Link></li>)}</ul>
        </nav>
        <nav className="md:col-span-2" aria-label={t(f.company)}>
          <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#E0A458]">{t(f.company)}</h2>
          <ul className="mt-4 space-y-2.5 text-[14px]">{company.map((n) => <li key={n.path}><Link to={n.path} className="hover:text-white">{t(n.label)}</Link></li>)}</ul>
        </nav>
        <div className="md:col-span-3">
          <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#E0A458]">{t(f.contact)}</h2>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li>+7 7172 000 101</li>
            <li>hello@travel-kazakhstan.example</li>
            <li>{t(ui.contact.hours)}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-[12px] text-[#8E897F] md:flex-row md:justify-between">
          <span>© 2026 TRAVEL KAZAKHSTAN</span>
          <span className="max-w-2xl md:text-right">{t(f.demo)} <Link to="/about#credits" className="underline underline-offset-2 hover:text-white">{t(f.credits)}</Link></span>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { useTitle } from '../components/Page';

export default function NotFound() {
  const { t } = useI18n();
  useTitle(t(ui.notFoundTitle));
  return (
    <div className="wrap py-28">
      <div className="font-mono text-[12px] text-accent">404 /</div>
      <h1 className="display mt-3 text-[40px] sm:text-[56px]">{t(ui.notFoundTitle)}</h1>
      <p className="mt-5 max-w-lg text-[15px] text-ink-2">{t(ui.notFoundLead)}</p>
      <Link to="/" className="btn-solid mt-8">{t(ui.backHome)}</Link>
    </div>
  );
}

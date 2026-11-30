import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { useTitle } from '../components/Page';

export default function NotFound() {
  const { t } = useI18n();
  useTitle(t(ui.notFoundTitle));
  return (
    <div className="wrap py-28 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-3 text-[44px] sm:text-[60px]">{t(ui.notFoundTitle)}</h1>
      <p className="mx-auto mt-4 max-w-md text-ink-2">{t(ui.notFoundLead)}</p>
      <Link to="/" className="btn-teal mt-8">{t(ui.homeLink)}</Link>
    </div>
  );
}

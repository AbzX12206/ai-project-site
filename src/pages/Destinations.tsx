import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regions, type RegionId } from '../data/regions';
import { categories, destinations, destById, type Category } from '../data/destinations';
import { DestinationCard } from '../components/Cards';
import DestinationDrawer from '../components/DestinationDrawer';
import { Stagger, StaggerItem } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

export default function Destinations() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const region = (params.get('region') ?? '') as RegionId | '';
  const cat = (params.get('cat') ?? '') as Category | '';
  const open = params.get('d');
  const set = (k: string, v: string | null, replace = true) =>
    setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace });

  const list = destinations.filter((d) => (!region || d.region === region) && (!cat || d.category === cat));
  const usedRegions = regions.filter((r) => destinations.some((d) => d.region === r.id));
  const openDest = open ? destById(open) : null;

  return (
    <>
      <PageHead title={ui.pageTitle.destinations} lead={t(ui.dest.lead)} />
      <div className="wrap mt-8">
        <div className="glass space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
            <span className="w-24 shrink-0 pt-1.5 text-[12px] font-semibold uppercase tracking-wider text-ink-3">{t(ui.category)}</span>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => set('cat', null)} aria-pressed={!cat} className={`chip ${!cat ? 'chip-on' : 'chip-off'}`}>{t(ui.all)}</button>
              {categories.map((c) => (
                <button key={c.id} type="button" onClick={() => set('cat', c.id)} aria-pressed={cat === c.id} className={`chip ${cat === c.id ? 'chip-on' : 'chip-off'}`}>{t(c.label)}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-start sm:gap-4">
            <span className="w-24 shrink-0 pt-1.5 text-[12px] font-semibold uppercase tracking-wider text-ink-3">{t(ui.region)}</span>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => set('region', null)} aria-pressed={!region} className={`chip ${!region ? 'chip-on' : 'chip-off'}`}>{t(ui.all)}</button>
              {usedRegions.map((r) => (
                <button key={r.id} type="button" onClick={() => set('region', r.id)} aria-pressed={region === r.id} className={`chip ${region === r.id ? 'chip-on' : 'chip-off'}`}>{t(r.name)}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-[13px] text-ink-3" aria-live="polite">
          <span><strong className="text-ink">{list.length}</strong> / {destinations.length} {t(ui.found)}</span>
          {(region || cat) && <button type="button" onClick={() => setParams({}, { replace: true })} className="link">{t(ui.reset)}</button>}
        </div>

        {list.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-line-strong p-10 text-center text-ink-3">{t(ui.nothing)}</p>
        ) : (
          <Stagger key={`${region}-${cat}`} amount={0.02} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((d) => <StaggerItem key={d.id}><DestinationCard d={d} onOpen={() => set('d', d.id, false)} /></StaggerItem>)}
          </Stagger>
        )}
      </div>

      <CrossLinks links={[
        { to: '/tours', eyebrow: ui.nav.tours, title: ui.pageTitle.tours },
        { to: '/regions', eyebrow: ui.nav.regions, title: ui.pageTitle.regions },
      ]} />
      {openDest && <DestinationDrawer d={openDest} onClose={() => set('d', null)} />}
    </>
  );
}

import { useSearchParams, Link } from 'react-router-dom';
import { Clock, Plane, Sun, Mountain } from 'lucide-react';
import { kzt, useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regions, regionById, type RegionId } from '../data/regions';
import { destinations, destById } from '../data/destinations';
import { tours } from '../data/tours';
import { hotels } from '../data/hotels';
import { motion } from 'framer-motion';
import KazMap from '../components/KazMap';
import Img from '../components/Img';
import DestinationDrawer from '../components/DestinationDrawer';
import { TourMini } from '../components/Cards';
import { CrossLinks, PageHead } from '../components/Page';

const isRegion = (v: string | null): v is RegionId => !!v && regions.some((r) => r.id === v);

export default function Regions() {
  const { t } = useI18n();
  const g = ui.reg;
  const [params, setParams] = useSearchParams();
  const rp = params.get('r');
  const sel: RegionId = isRegion(rp) ? rp : 'almaty';
  const r = regionById(sel);
  const openId = params.get('d');
  const set = (patch: Record<string, string | null>, replace = true) =>
    setParams((p) => { const n = new URLSearchParams(p); Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); return n; }, { replace });

  const dests = destinations.filter((d) => d.region === sel);
  const regionTours = tours.filter((x) => x.region === sel || x.destinations.some((id) => destById(id)?.region === sel));
  const regionHotels = hotels.filter((h) => h.region === sel);
  const openDest = openId ? destById(openId) : null;

  return (
    <>
      <PageHead title={ui.pageTitle.regions} lead={t(g.lead)} />
      <div className="wrap mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <KazMap selected={sel} onSelect={(id) => set({ r: id, d: null })} showDestinations onPin={(id) => set({ d: id }, false)} />
            <h2 className="eyebrow-muted mt-6">{t(g.list)}</h2>
            <ul className="mt-2 grid grid-cols-2 gap-x-4">
              {regions.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => set({ r: x.id, d: null })} aria-pressed={x.id === sel}
                    className={`flex w-full items-center justify-between border-b border-line py-2 text-left text-[14px] ${x.id === sel ? 'font-semibold text-teal' : 'text-ink-2 hover:text-ink'}`}>
                    {t(x.name)}
                    <span className="text-[11.5px] text-ink-4">{destinations.filter((d) => d.region === x.id).length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <motion.article key={sel} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 28 }} className="min-w-0 lg:col-span-7" aria-live="polite">
          <p className="eyebrow">{t(r.tagline)}</p>
          <h2 className="display mt-2 text-[40px] leading-tight sm:text-[52px]">{t(r.name)}</h2>
          {dests[0] && <Img id={dests[0].photo} alt={t(r.name)} className="mt-6 aspect-[16/9] w-full rounded-2xl border border-line" sizes="(min-width: 1024px) 55vw, 100vw" />}

          <h3 className="eyebrow-muted mt-8">{t(g.overview)}</h3>
          <p className="mt-2 text-[16px] leading-[1.7] text-ink-2">{t(r.overview)}</p>

          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line backdrop-blur-xl sm:grid-cols-2">
            {([[Plane, g.access, r.access], [Clock, g.duration, r.duration], [Sun, ui.season, r.season], [Mountain, ui.home.climate, r.terrain]] as const).map(([Icon, k, v], i) => (
              <div key={i} className="bg-surface p-5">
                <dt className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-ink-3"><Icon size={14} className="text-teal" aria-hidden />{t(k)}</dt>
                <dd className="mt-1.5 text-[14px] font-medium leading-snug text-ink">{t(v)}</dd>
              </div>
            ))}
          </dl>

          <h3 className="eyebrow-muted mt-10">{t(ui.home.landmarks)}</h3>
          {dests.length ? (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {dests.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => set({ d: d.id }, false)} className="group flex w-full items-center gap-4 py-3 text-left">
                    <Img id={d.photo} alt={t(d.name)} className="h-14 w-20 shrink-0 rounded-lg" sizes="100px" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink group-hover:text-teal">{t(d.name)}</span>
                      <span className="block truncate text-[13px] text-ink-3">{t(d.tagline)}</span>
                    </span>
                    <span className="text-[12.5px] font-semibold text-teal">{t(ui.details)} →</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-[14px] text-ink-3">{t(g.none)}</p>}

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <section>
              <h3 className="eyebrow-muted">{t(g.toursHere)} · {regionTours.length}</h3>
              <div className="mt-3 space-y-2.5">
                {regionTours.length ? regionTours.map((x) => <TourMini key={x.id} tour={x} />) : <p className="text-[14px] text-ink-3">{t(g.none)} <Link to="/contact" className="link">{t(ui.requestCustom)}</Link></p>}
              </div>
            </section>
            <section>
              <h3 className="eyebrow-muted">{t(g.hotelsHere)} · {regionHotels.length}</h3>
              <ul className="mt-3 space-y-2.5">
                {regionHotels.length ? regionHotels.map((h) => (
                  <li key={h.id}>
                    <Link to={`/hotels?region=${h.region}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 hover:border-teal">
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-semibold">{t(h.name)}</span>
                        <span className="block truncate text-[12.5px] text-ink-3">{t(h.place)}</span>
                      </span>
                      <span className="shrink-0 text-right text-[13px] font-semibold text-teal">{kzt(h.price)}<span className="block text-[11px] font-normal text-ink-3">{t(ui.perNight)}</span></span>
                    </Link>
                  </li>
                )) : <li className="text-[14px] text-ink-3">{t(g.none)}</li>}
              </ul>
            </section>
          </div>
        </motion.article>
      </div>

      <CrossLinks links={[
        { to: `/tours?region=${sel}`, eyebrow: ui.nav.tours, title: g.toursHere },
        { to: '/booking', eyebrow: ui.nav.booking, title: ui.pageTitle.booking },
      ]} />
      {openDest && <DestinationDrawer d={openDest} onClose={() => set({ d: null })} />}
    </>
  );
}

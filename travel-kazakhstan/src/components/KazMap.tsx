import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '../i18n';
import { MAP_OUTLINE, MAP_VIEWBOX, project, zonePaths } from '../data/map';
import { regions, type RegionId } from '../data/regions';
import { destinations } from '../data/destinations';

type Pin = { id: string; lat: number; lon: number; label: string; region: RegionId };

type Props = {
  selected: RegionId | null;
  onSelect: (id: RegionId) => void;
  onHover?: (id: RegionId | null) => void;
  onPin?: (destId: string) => void;
  activePin?: string | null;
  extraPins?: Pin[];
  showDestinations?: boolean;
  showRoutes?: boolean;
  className?: string;
};

const ORDER: RegionId[] = ['west', 'mangystau', 'kyzylorda', 'turkistan', 'zhambyl', 'almaty', 'zhetysu', 'east', 'central', 'akmola', 'astana'];

/** Air hubs joined by animated flight arcs. */
const HUBS = {
  astana: { lat: 51.13, lon: 71.43, label: { kz: 'Астана', ru: 'Астана' } },
  almaty: { lat: 43.24, lon: 76.95, label: { kz: 'Алматы', ru: 'Алматы' } },
  aktau: { lat: 43.65, lon: 51.17, label: { kz: 'Ақтау', ru: 'Актау' } },
  turkistan: { lat: 43.3, lon: 68.27, label: { kz: 'Түркістан', ru: 'Туркестан' } },
} as const;
const ROUTES: [keyof typeof HUBS, keyof typeof HUBS][] = [['astana', 'almaty'], ['astana', 'aktau'], ['almaty', 'turkistan'], ['turkistan', 'aktau']];

function arc(a: keyof typeof HUBS, b: keyof typeof HUBS) {
  const [x1, y1] = project(HUBS[a].lat, HUBS[a].lon);
  const [x2, y2] = project(HUBS[b].lat, HUBS[b].lon);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const lift = Math.min(70, len * 0.22);
  // control point offset perpendicular to the chord, always bowing "up" on screen
  let nx = -dy / len, ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${(mx + nx * lift).toFixed(1)},${(my + ny * lift).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/** Nudge region labels that would collide with hub labels. */
const LABEL_SHIFT: Partial<Record<RegionId, [number, number]>> = { mangystau: [6, 26], turkistan: [8, 24], };

const FILL = { idle: '#161E2A', hover: '#1C3A3B', selected: '#14B8A6' };

export default function KazMap({ selected, onSelect, onHover, onPin, activePin, extraPins, showDestinations = true, showRoutes = true, className = '' }: Props) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<RegionId | null>(null);
  const hi = (id: RegionId | null) => { setHover(id); onHover?.(id); };
  const pins: Pin[] = [
    ...(showDestinations ? destinations.map((d) => ({ id: d.id, lat: d.coords[0], lon: d.coords[1], label: t(d.name), region: d.region })) : []),
    ...(extraPins ?? []),
  ];

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={MAP_VIEWBOX} className="h-auto w-full touch-manipulation select-none overflow-visible" role="group" aria-label={lang === 'kz' ? 'Қазақстан картасы' : 'Карта Казахстана'}>
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#0B0F14" strokeWidth="1.2" opacity=".25" />
          </pattern>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="pinGlow"><stop offset="0%" stopColor="#F59E0B" stopOpacity=".55" /><stop offset="100%" stopColor="#F59E0B" stopOpacity="0" /></radialGradient>
        </defs>

        <path d={MAP_OUTLINE} fill="#0E141C" stroke="rgba(20,184,166,0.18)" strokeWidth="6" strokeLinejoin="round" />

        {ORDER.map((id) => {
          const r = regions.find((x) => x.id === id)!;
          const isSel = selected === id;
          const isHov = hover === id;
          return (
            <motion.path
              key={id}
              d={zonePaths[id].d}
              role="button"
              tabIndex={0}
              aria-label={t(r.name)}
              aria-pressed={isSel}
              onMouseEnter={() => hi(id)}
              onMouseLeave={() => hi(null)}
              onFocus={() => hi(id)}
              onBlur={() => hi(null)}
              onClick={() => onSelect(id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); } }}
              initial={false}
              animate={{ fill: isSel ? FILL.selected : isHov ? FILL.hover : FILL.idle, stroke: isSel ? '#5EEAD4' : isHov ? 'rgba(94,234,212,0.55)' : 'rgba(255,255,255,0.12)' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              strokeWidth={id === 'astana' ? 0.6 : 1}
              strokeLinejoin="round"
              filter={isSel ? 'url(#glow)' : undefined}
              className="cursor-pointer outline-none"
            />
          );
        })}
        {selected && selected !== 'astana' && <path d={zonePaths[selected].d} fill="url(#hatch)" pointerEvents="none" />}

        {/* Region labels */}
        {ORDER.filter((id) => id !== 'astana' && !(showRoutes && id === 'almaty')).map((id) => {
          const [lx, ly] = zonePaths[id].label;
          const [sx, sy] = LABEL_SHIFT[id] ?? [0, 0];
          const x = lx + sx, y = ly + sy;
          const r = regions.find((x) => x.id === id)!;
          return (
            <text key={id} x={x} y={y} textAnchor="middle" pointerEvents="none"
              className="hidden font-sans text-[8.5px] font-semibold uppercase tracking-[0.08em] transition-[fill] duration-300 sm:block"
              fill={selected === id ? '#0B0F14' : '#64748B'}>
              {t(r.name)}
            </text>
          );
        })}

        {/* Flight arcs between air hubs */}
        {showRoutes && (
          <g pointerEvents="none">
            {ROUTES.map(([a, b], i) => {
              const d = arc(a, b);
              return (
                <g key={`${a}-${b}`}>
                  <motion.path d={d} fill="none" stroke="rgba(245,158,11,0.35)" strokeWidth="1.2"
                    initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }}
                    transition={{ duration: 1.4, delay: 0.3 + i * 0.2, ease: [0.22, 0.8, 0.2, 1] }} />
                  {!reduce && (
                    <>
                      <path d={d} fill="none" stroke="#F59E0B" strokeWidth="1.2" className="arc-dash" opacity=".7" />
                      <circle r="2.2" fill="#FBBF24">
                        <animateMotion dur={`${5 + i * 1.3}s`} repeatCount="indefinite" path={d} rotate="auto" />
                      </circle>
                    </>
                  )}
                </g>
              );
            })}
            {Object.values(HUBS).map((h) => {
              const [x, y] = project(h.lat, h.lon);
              return (
                <g key={h.label.ru} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                  <rect x="-3" y="-3" width="6" height="6" rx="1.5" transform="rotate(45)" fill="#0B0F14" stroke="#F59E0B" strokeWidth="1.4" />
                  <text y="-8" textAnchor="middle" className="font-sans text-[8px] font-bold" fill="#FBBF24" stroke="#0B0F14" strokeWidth="3" paintOrder="stroke">{t(h.label)}</text>
                </g>
              );
            })}
          </g>
        )}

        {/* Destination / office pins */}
        {pins.map((p) => {
          const [x, y] = project(p.lat, p.lon);
          const active = activePin === p.id;
          const on = active || (selected === p.region && !activePin);
          return (
            <g key={p.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              className={onPin ? 'cursor-pointer' : ''}
              onClick={(e) => { e.stopPropagation(); onSelect(p.region); onPin?.(p.id); }}
              onMouseEnter={() => hi(p.region)} onMouseLeave={() => hi(null)}>
              <title>{p.label}</title>
              {active && !reduce && [0, 0.6, 1.2].map((delay) => (
                <motion.circle key={delay} r={4} fill="none" stroke="#F59E0B" strokeWidth="1.3"
                  initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 4.2, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, delay, ease: 'easeOut' }} />
              ))}
              {active && <circle r="14" fill="url(#pinGlow)" />}
              <circle r="9" fill="transparent" />
              <motion.circle initial={false} animate={{ r: active ? 4.8 : on ? 3.8 : 3, fill: on ? '#F59E0B' : '#E2E8F0' }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                stroke="#0B0F14" strokeWidth="1.4" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

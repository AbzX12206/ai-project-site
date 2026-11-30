import { useState } from 'react';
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
  className?: string;
};

const ORDER: RegionId[] = ['west', 'mangystau', 'kyzylorda', 'turkistan', 'zhambyl', 'almaty', 'zhetysu', 'east', 'central', 'akmola', 'astana'];

export default function KazMap({ selected, onSelect, onHover, onPin, activePin, extraPins, showDestinations = true, className = '' }: Props) {
  const { t } = useI18n();
  const [hover, setHover] = useState<RegionId | null>(null);
  const hi = (id: RegionId | null) => {
    setHover(id);
    onHover?.(id);
  };
  const pins: Pin[] = [
    ...(showDestinations ? destinations.map((d) => ({ id: d.id, lat: d.coords[0], lon: d.coords[1], label: t(d.name), region: d.region })) : []),
    ...(extraPins ?? []),
  ];

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={MAP_VIEWBOX} className="h-auto w-full touch-manipulation select-none" role="group" aria-label="Kazakhstan">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#0E5A58" strokeWidth="1.2" opacity=".25" />
          </pattern>
        </defs>
        <path d={MAP_OUTLINE} fill="#ECE6DC" stroke="#CFC7BA" strokeWidth="5" strokeLinejoin="round" />
        {ORDER.map((id) => {
          const z = zonePaths[id];
          const r = regions.find((x) => x.id === id)!;
          const isSel = selected === id;
          const isHov = hover === id;
          return (
            <path
              key={id}
              d={z.d}
              role="button"
              tabIndex={0}
              aria-label={t(r.name)}
              aria-pressed={isSel}
              onMouseEnter={() => hi(id)}
              onMouseLeave={() => hi(null)}
              onFocus={() => hi(id)}
              onBlur={() => hi(null)}
              onClick={() => onSelect(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); }
              }}
              fill={isSel ? '#0E5A58' : isHov ? '#BFD6D3' : '#F6F2EB'}
              stroke={isSel ? '#0A4442' : '#B9AE9C'}
              strokeWidth={id === 'astana' ? 0.6 : 1}
              strokeLinejoin="round"
              className="cursor-pointer outline-none transition-[fill] duration-200 focus-visible:fill-[#BFD6D3]"
            />
          );
        })}
        {selected && selected !== 'astana' && <path d={zonePaths[selected].d} fill="url(#hatch)" pointerEvents="none" />}

        {/* Region labels */}
        {ORDER.filter((id) => id !== 'astana').map((id) => {
          const [x, y] = zonePaths[id].label;
          const r = regions.find((x) => x.id === id)!;
          return (
            <text key={id} x={x} y={y} textAnchor="middle" pointerEvents="none"
              className="hidden font-sans text-[8.5px] font-semibold uppercase tracking-[0.08em] sm:block"
              fill={selected === id ? '#FAF8F5' : '#6B7280'}>
              {t(r.name)}
            </text>
          );
        })}

        {/* Pins */}
        {pins.map((p) => {
          const [x, y] = project(p.lat, p.lon);
          const on = activePin === p.id || (selected === p.region && !activePin);
          return (
            <g key={p.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              className={onPin ? 'cursor-pointer' : ''}
              onClick={(e) => { e.stopPropagation(); onSelect(p.region); onPin?.(p.id); }}
              onMouseEnter={() => hi(p.region)} onMouseLeave={() => hi(null)}>
              <title>{p.label}</title>
              {activePin === p.id && <circle r="4" fill="none" stroke="#C67D28" strokeWidth="1.5" className="pin-pulse" />}
              <circle r="9" fill="transparent" />
              <circle r={activePin === p.id ? 4.6 : 3.4} fill={on ? '#C67D28' : '#14181F'} stroke="#FAF8F5" strokeWidth="1.4" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

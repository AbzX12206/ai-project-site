type Tone = 'light' | 'dark';
const pal: Record<Tone, { ink: string; teal: string; ochre: string }> = {
  light: { ink: '#14181F', teal: '#0E5A58', ochre: '#C67D28' },
  dark: { ink: '#FAF8F5', teal: '#6FB7B2', ochre: '#E0A458' },
};

/** Compass rose over a two-peak mountain ridge, sun disc in steppe gold. */
export function Mark({ tone = 'light', className = 'h-9 w-9' }: { tone?: Tone; className?: string }) {
  const c = pal[tone];
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden focusable="false">
      <circle cx="20" cy="20" r="18.5" fill="none" stroke={c.ink} strokeWidth="1.5" />
      <circle cx="27" cy="12.5" r="3.2" fill={c.ochre} />
      <path d="M5.5 27 L14 15.5 L19 22 L24.5 14 L34.5 27 Z" fill={c.teal} />
      <path d="M14 15.5 L16.3 18.6 L14 18 L11.9 18.4 Z M24.5 14 L27.2 18 L24.5 17.3 L22.2 17.6 Z" fill={tone === 'light' ? '#FAF8F5' : '#14181F'} opacity=".9" />
      <path d="M20 1.5 V5 M20 35 V38.5 M1.5 20 H5 M35 20 H38.5" stroke={c.ink} strokeWidth="1.5" />
      <path d="M20 29 L18.2 33.5 H21.8 Z" fill={c.ink} />
    </svg>
  );
}

export function Wordmark({ tone = 'light', compact = false }: { tone?: Tone; compact?: boolean }) {
  const c = pal[tone];
  return (
    <span className="flex flex-col leading-none sm:flex-row sm:items-baseline" aria-label="TRAVEL KAZAKHSTAN">
      <span aria-hidden className="text-[10.5px] font-semibold tracking-[0.32em] sm:text-[12.5px] sm:tracking-[0.28em]" style={{ color: c.ink }}>TRAVEL</span>
      <span aria-hidden className={`mt-1 whitespace-nowrap font-bold tracking-[0.06em] sm:ml-[0.45em] sm:mt-0 ${compact ? 'text-[14px] sm:text-[15px]' : 'text-[15px] sm:text-[17px]'}`} style={{ color: c.teal }}>KAZAKHSTAN</span>
    </span>
  );
}

export function Lockup({ tone = 'light', compact = false }: { tone?: Tone; compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark tone={tone} className={compact ? 'h-8 w-8' : 'h-9 w-9'} />
      <Wordmark tone={tone} compact={compact} />
    </span>
  );
}

/**
 * QazAI Ops brand lockup.
 * Mark: a "Q" whose tail crosses the ring and ends in an accent circuit node (Qazaq + AI).
 * Wordmark: QAZ (ink) · AI (accent) · OPS (muted, tracked).
 */
type Tone = 'light' | 'dark';

const palette: Record<Tone, { ink: string; accent: string; muted: string }> = {
  light: { ink: '#111318', accent: '#0F5C4C', muted: '#525866' },
  dark: { ink: '#F1EFEA', accent: '#5FA592', muted: '#A3A19B' },
};

export function Mark({ tone = 'light', className = 'h-7 w-7' }: { tone?: Tone; className?: string }) {
  const c = palette[tone];
  return (
    <svg viewBox="0 0 28 28" className={`shrink-0 ${className}`} aria-hidden focusable="false">
      <rect x="0.75" y="0.75" width="26.5" height="26.5" fill="none" stroke={c.ink} strokeWidth="1.5" />
      <circle cx="12.25" cy="12.25" r="6.5" fill="none" stroke={c.ink} strokeWidth="2.5" />
      <path d="M13.4 13.4 L20.4 20.4" stroke={c.accent} strokeWidth="2.6" strokeLinecap="square" />
      <rect x="19.4" y="19.4" width="4.8" height="4.8" fill={c.accent} />
    </svg>
  );
}

export function Wordmark({ tone = 'light', className = '' }: { tone?: Tone; className?: string }) {
  const c = palette[tone];
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap leading-none ${className}`} aria-label="QazAI Ops">
      <span aria-hidden className="text-[16px] font-bold tracking-[-0.02em]" style={{ color: c.ink }}>QAZ</span>
      <span aria-hidden className="text-[16px] font-bold tracking-[-0.02em]" style={{ color: c.accent }}>AI</span>
      <span aria-hidden className="ml-[7px] text-[11.5px] font-medium tracking-[0.16em]" style={{ color: c.muted }}>OPS</span>
    </span>
  );
}

export function BrandLockup({ tone = 'light' }: { tone?: Tone }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark tone={tone} />
      <Wordmark tone={tone} />
    </span>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, type Variants } from 'framer-motion';

export const EASE = [0.22, 0.8, 0.2, 1] as const;

/** Fade/slide a block into view once, when ~15% of it is visible. */
type RevealProps = { children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'section' | 'li'; id?: string; 'aria-label'?: string; 'aria-labelledby'?: string };
export function ScrollReveal({ children, className = '', delay = 0, y = 24, as = 'div', ...rest }: RevealProps) {
  const M = motion[as];
  return (
    <M {...rest} className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.6, ease: EASE, delay }}>
      {children}
    </M>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } };
export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

/** Grid/list wrapper whose StaggerItem children cascade into view. */
export function Stagger({ children, className = '', as = 'div', amount = 0.1 }: { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'ol'; amount?: number }) {
  const M = motion[as];
  return (
    <M className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </M>
  );
}

export function StaggerItem({ children, className = '', as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' }) {
  const M = motion[as];
  return <M className={className} variants={itemVariants}>{children}</M>;
}

/** Number that counts up once it scrolls into view. Keeps the final text for non-numeric suffixes (e.g. "60+", "4.8"). */
export function CountUp({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const m = value.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  const target = m ? parseFloat(m[1].replace(',', '.')) : 0;
  const decimals = m && /[.,]/.test(m[1]) ? m[1].split(/[.,]/)[1].length : 0;
  const [shown, setShown] = useState(m && !reduce ? (0).toFixed(decimals) : m ? m[1] : value);
  useEffect(() => {
    if (!m || !inView || reduce) { if (m) setShown(target.toFixed(decimals)); return; }
    const c = animate(0, target, { duration: 1.4, ease: EASE, onUpdate: (v) => setShown(v.toFixed(decimals)) });
    return () => c.stop();
  }, [inView]);
  return <span ref={ref} className={className}>{m ? `${shown}${m[2]}` : value}</span>;
}

/** 2px accent bar pinned to the top of the viewport showing scroll depth. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-teal via-teal-bright to-ochre" style={{ scaleX }} />;
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: EASE }}>
      {children}
    </motion.div>
  );
}

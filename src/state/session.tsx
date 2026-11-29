import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import type { Topology } from '../data/topologies';
import type { Steps } from '../data/dataset';
import { auditItems } from '../data/governance';

export type Checks = Record<string, boolean>;
const isTopo = (v: unknown): v is Topology['id'] => v === 'A' || v === 'B' || v === 'C';
const isChecks = (v: unknown): v is Checks => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');
const isSteps = (v: unknown): v is Steps => !!v && typeof v === 'object' && ['dedup', 'dates', 'nulls', 'kpi'].every((k) => typeof (v as Record<string, unknown>)[k] === 'boolean');
const isStr = (v: unknown): v is string => typeof v === 'string';

export const ETL_OFF: Steps = { dedup: false, dates: false, nulls: false, kpi: false };
export const ETL_ON: Steps = { dedup: true, dates: true, nulls: true, kpi: true };

export type Readiness = 'blocked' | 'pilot' | 'ready';

export function readinessOf(checks: Checks) {
  const score = auditItems.reduce((s, i) => s + (checks[i.id] ? i.weight : 0), 0);
  const criticalOpen = auditItems.filter((i) => i.critical && !checks[i.id]);
  const level: Readiness = score < 50 || criticalOpen.length >= 2 ? 'blocked' : criticalOpen.length > 0 || score < 85 ? 'pilot' : 'ready';
  return { score, criticalOpen, level };
}

function useSessionValue() {
  const [topology, setTopology] = usePersistentState<Topology['id']>('qazai.topology', 'A', isTopo);
  const [checks, setChecks] = usePersistentState<Checks>('qazai.audit', {}, isChecks);
  const [etl, setEtl] = usePersistentState<Steps>('qazai.etl', ETL_OFF, isSteps);
  const [system, setSystem] = usePersistentState<string>('qazai.audit.system', '', isStr);
  const [owner, setOwner] = usePersistentState<string>('qazai.audit.owner', '', isStr);
  const readiness = useMemo(() => readinessOf(checks), [checks]);
  return { topology, setTopology, checks, setChecks, etl, setEtl, system, setSystem, owner, setOwner, readiness };
}

type Session = ReturnType<typeof useSessionValue>;
const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const value = useSessionValue();
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

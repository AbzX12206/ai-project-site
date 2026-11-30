import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

export type Booking = {
  ref: string;
  createdAt: string;
  kind: 'tour' | 'hotel';
  itemId: string;
  date: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  addons: { guide: boolean; transfer: boolean; insurance: boolean };
  total: number;
  name: string;
  phone: string;
  email: string;
  requests: string;
};

const isIds = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isBookings = (v: unknown): v is Booking[] => Array.isArray(v) && v.every((b) => b && typeof b === 'object' && typeof (b as Booking).ref === 'string');

export const COMPARE_MAX = 3;

function useValue() {
  const [compare, setCompare] = usePersistentState<string[]>('tk.compare', [], isIds);
  const [bookings, setBookings] = usePersistentState<Booking[]>('tk.bookings', [], isBookings);

  const toggleCompare = useCallback(
    (id: string) => {
      if (!compare.includes(id) && compare.length >= COMPARE_MAX) return false;
      setCompare((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= COMPARE_MAX ? prev : [...prev, id]));
      return true;
    },
    [compare, setCompare],
  );
  const addBooking = useCallback((b: Booking) => setBookings((p) => [b, ...p]), [setBookings]);
  const removeBooking = useCallback((ref: string) => setBookings((p) => p.filter((b) => b.ref !== ref)), [setBookings]);

  return useMemo(
    () => ({ compare, setCompare, toggleCompare, bookings, addBooking, removeBooking }),
    [compare, setCompare, toggleCompare, bookings, addBooking, removeBooking],
  );
}

type Session = ReturnType<typeof useValue>;
const Ctx = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useValue()}>{children}</Ctx.Provider>;
}
export function useSession() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSession outside provider');
  return c;
}

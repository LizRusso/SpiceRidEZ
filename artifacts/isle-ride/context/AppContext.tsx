import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Lang, TKey, translate } from '@/lib/i18n';
import { estimateFare, Place, RideType } from '@/lib/places';

export type TripStatus = 'requested' | 'accepted' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';

export interface Trip {
  id: string;
  pickup: Place;
  destination: Place;
  rideType: RideType;
  fareLow: number;
  fareHigh: number;
  payment: 'cash';
  status: TripStatus;
  riderName: string;
  driverName?: string;
  vehicleLabel?: string;
  history: { status: TripStatus; at: number }[];
  createdAt: number;
}

export interface Vehicle { make: string; model: string; color: string; plate: string }

interface Persisted {
  version: 1;
  language: Lang;
  riderName: string;
  driverName: string;
  vehicle: Vehicle;
  driverAvailable: boolean;
  trips: Trip[];
  seenIntro: boolean;
}

const KEY = 'isle-ride/state/v1';
const DEFAULTS: Persisted = {
  version: 1, language: 'en', riderName: '', driverName: '',
  vehicle: { make: '', model: '', color: '', plate: '' },
  driverAvailable: false, trips: [], seenIntro: false,
};

export const ACTIVE: TripStatus[] = ['requested', 'accepted', 'arrived', 'in_progress'];
const NEXT: Partial<Record<TripStatus, TripStatus>> = {
  requested: 'accepted', accepted: 'arrived', arrived: 'in_progress', in_progress: 'completed',
};

type Phase = 'loading' | 'ready' | 'error';

interface Ctx extends Persisted {
  phase: Phase;
  loadError: string | null;
  saveError: string | null;
  t: (k: TKey, v?: Record<string, string | number>) => string;
  draft: { pickup: Place | null; destination: Place | null };
  setDraft: (field: 'pickup' | 'destination', p: Place | null) => void;
  swapDraft: () => void;
  activeTrip: Trip | undefined;
  update: (patch: Partial<Omit<Persisted, 'version' | 'trips'>>) => void;
  requestTrip: (rideType: RideType) => { ok: true; id: string } | { ok: false; error: TKey };
  cancelTrip: (id: string) => boolean;
  advanceTrip: (id: string) => boolean;
  retryLoad: () => void;
  retrySave: () => void;
  resetAll: () => void;
}

const AppContext = createContext<Ctx | null>(null);

function isValid(x: unknown): x is Persisted {
  const o = x as Persisted;
  return !!o && o.version === 1 && Array.isArray(o.trips) && typeof o.language === 'string';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(DEFAULTS);
  const [phase, setPhase] = useState<Phase>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraftState] = useState<{ pickup: Place | null; destination: Place | null }>({ pickup: null, destination: null });
  const [saveTick, setSaveTick] = useState(0);
  const loaded = useRef(false);

  const load = useCallback(async () => {
    setPhase('loading');
    setLoadError(null);
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!isValid(parsed)) throw new Error('Saved data has an unexpected format.');
        setState({ ...DEFAULTS, ...parsed, vehicle: { ...DEFAULTS.vehicle, ...parsed.vehicle } });
      }
      loaded.current = true;
      setPhase('ready');
    } catch (e) {
      loaded.current = false;
      setLoadError(e instanceof Error ? e.message : String(e));
      setPhase('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Save only after a successful load — never sync the initial empty state.
  useEffect(() => {
    if (!loaded.current || phase !== 'ready') return;
    AsyncStorage.setItem(KEY, JSON.stringify(state))
      .then(() => setSaveError(null))
      .catch((e) => setSaveError(e instanceof Error ? e.message : String(e)));
  }, [state, phase, saveTick]);

  const t = useCallback((k: TKey, v?: Record<string, string | number>) => translate(state.language, k, v), [state.language]);
  const activeTrip = state.trips.find((x) => ACTIVE.includes(x.status));

  const update: Ctx['update'] = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);

  const setDraft = useCallback((field: 'pickup' | 'destination', p: Place | null) =>
    setDraftState((d) => ({ ...d, [field]: p })), []);
  const swapDraft = useCallback(() => setDraftState((d) => ({ pickup: d.destination, destination: d.pickup })), []);

  const requestTrip: Ctx['requestTrip'] = (rideType) => {
    if (phase !== 'ready') return { ok: false, error: 'loading' };
    if (activeTrip) return { ok: false, error: 'oneActiveOnly' };
    const { pickup, destination } = draft;
    if (!pickup || !destination) return { ok: false, error: 'chooseDestination' };
    if (pickup.id === destination.id) return { ok: false, error: 'samePlaces' };
    const fare = estimateFare(pickup, destination, rideType);
    const now = Date.now();
    const id = `${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    const trip: Trip = {
      id, pickup, destination, rideType, fareLow: fare.low, fareHigh: fare.high, payment: 'cash',
      status: 'requested', riderName: state.riderName.trim(), history: [{ status: 'requested', at: now }], createdAt: now,
    };
    setState((s) => ({ ...s, trips: [trip, ...s.trips] }));
    setDraftState({ pickup: null, destination: null });
    return { ok: true, id };
  };

  const cancelTrip = (id: string) => {
    const trip = state.trips.find((x) => x.id === id);
    if (!trip || !['requested', 'accepted', 'arrived'].includes(trip.status)) return false;
    setState((s) => ({
      ...s,
      trips: s.trips.map((x) => x.id === id ? { ...x, status: 'cancelled', history: [...x.history, { status: 'cancelled', at: Date.now() }] } : x),
    }));
    return true;
  };

  const advanceTrip = (id: string) => {
    const trip = state.trips.find((x) => x.id === id);
    if (!trip) return false;
    const next = NEXT[trip.status];
    if (!next) return false;
    if (next === 'accepted' && !state.driverAvailable) return false;
    const v = state.vehicle;
    const vehicleLabel = [v.color, v.make, v.model].filter(Boolean).join(' ') + (v.plate ? ` · ${v.plate}` : '');
    setState((s) => ({
      ...s,
      trips: s.trips.map((x) => x.id === id && x.status === trip.status ? {
        ...x, status: next,
        ...(next === 'accepted' ? { driverName: s.driverName.trim(), vehicleLabel: vehicleLabel.trim() } : {}),
        history: [...x.history, { status: next, at: Date.now() }],
      } : x),
    }));
    return true;
  };

  const resetAll = useCallback(() => {
    AsyncStorage.removeItem(KEY).catch(() => undefined);
    setState((s) => ({ ...DEFAULTS, language: s.language, seenIntro: true }));
    setDraftState({ pickup: null, destination: null });
    loaded.current = true;
    setLoadError(null);
    setPhase('ready');
  }, []);

  const value: Ctx = {
    ...state, phase, loadError, saveError, t, draft, setDraft, swapDraft, activeTrip, update,
    requestTrip, cancelTrip, advanceTrip, retryLoad: load, retrySave: () => setSaveTick((n) => n + 1), resetAll,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp must be used within AppProvider');
  return c;
}

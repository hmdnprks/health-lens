"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  STORAGE_KEY,
  loadMeasurements,
  saveMeasurements,
  sortNewestFirst,
  type Measurement,
} from "@/lib/health";

// A tiny module-level store backed by localStorage. Using
// useSyncExternalStore keeps snapshots stable, avoids hydration
// mismatches, and syncs across browser tabs — without calling
// setState inside an effect.

const EMPTY: Measurement[] = [];
let cache: Measurement[] | null = null;
const listeners = new Set<() => void>();

function ensureLoaded(): Measurement[] {
  if (cache === null) cache = loadMeasurements();
  return cache;
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null; // force reload on next snapshot
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Measurement[] {
  return ensureLoaded();
}

function getServerSnapshot(): Measurement[] {
  return EMPTY;
}

function writeMeasurements(next: Measurement[]) {
  cache = next;
  saveMeasurements(next);
  emit();
}

// Call after mutating localStorage outside this store (e.g. restoring a
// backup) so all subscribers re-read the fresh data.
export function reloadMeasurements() {
  cache = null;
  emit();
}

export function useMeasurements() {
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // `ready` is false during SSR/hydration and true once on the client,
  // so pages can avoid flashing an empty state before data loads.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const measurements = useMemo(() => sortNewestFirst(stored), [stored]);

  const addMeasurement = useCallback((m: Measurement) => {
    writeMeasurements([m, ...ensureLoaded()]);
  }, []);

  const removeMeasurement = useCallback((id: string) => {
    writeMeasurements(ensureLoaded().filter((m) => m.id !== id));
  }, []);

  return { measurements, ready, addMeasurement, removeMeasurement };
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'symptoms:v1';

export const SEVERITIES = ['Mild', 'Moderate', 'Severe'] as const;
export type Severity = (typeof SEVERITIES)[number];

export type SymptomEntry = {
  id: string;
  /** Local calendar day, YYYY-MM-DD */
  date: string;
  /** ISO timestamp of when it was logged, used for ordering within a day */
  loggedAt: string;
  name: string;
  severity: Severity;
  notes?: string;
};

type SymptomsContextValue = {
  entries: SymptomEntry[];
  isLoaded: boolean;
  addEntry: (entry: Omit<SymptomEntry, 'id' | 'loggedAt'>) => void;
  deleteEntry: (id: string) => void;
};

const SymptomsContext = createContext<SymptomsContextValue | null>(null);

export function SymptomsProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<SymptomEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setEntries(JSON.parse(raw));
      })
      .catch((e) => console.warn('Failed to load symptoms', e))
      .finally(() => setIsLoaded(true));
  }, []);

  // Persist after every change, but never overwrite storage before the first load finishes
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries)).catch((e) =>
      console.warn('Failed to save symptoms', e)
    );
  }, [entries, isLoaded]);

  const addEntry = useCallback((entry: Omit<SymptomEntry, 'id' | 'loggedAt'>) => {
    const now = new Date();
    setEntries((prev) => [
      ...prev,
      { ...entry, id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, loggedAt: now.toISOString() },
    ]);
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const value = useMemo(
    () => ({ entries, isLoaded, addEntry, deleteEntry }),
    [entries, isLoaded, addEntry, deleteEntry]
  );

  return <SymptomsContext.Provider value={value}>{children}</SymptomsContext.Provider>;
}

export function useSymptoms() {
  const context = useContext(SymptomsContext);
  if (!context) throw new Error('useSymptoms must be used within a SymptomsProvider');
  return context;
}

/** Formats a Date as a local YYYY-MM-DD key (not UTC, so late-night entries stay on the right day) */
export function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type DateContextValue = {
  selectedDate: string;
  setSelectedDate: (value: string) => void;
};

const DateContext = createContext<DateContextValue | undefined>(undefined);

export function SelectedDateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedDate, setSelectedDateState] = useState<string>(() => {
    if (typeof window === "undefined") {
      return new Date().toISOString().slice(0, 10);
    }
    const stored = localStorage.getItem("health-selected-date");
    if (stored && /^\d{4}-\d{2}-\d{2}$/.test(stored)) {
      return stored;
    }
    return new Date().toISOString().slice(0, 10);
  });

  const setSelectedDate = useCallback((value: string) => {
    setSelectedDateState(value);
    try {
      localStorage.setItem("health-selected-date", value);
    } catch {
      // ignore storage failures
    }
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "health-selected-date" && event.newValue) {
        setSelectedDateState(event.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const value = useMemo<DateContextValue>(
    () => ({ selectedDate, setSelectedDate }),
    [selectedDate, setSelectedDate],
  );

  return (
    <DateContext.Provider value={value}>{children}</DateContext.Provider>
  );
}

export function useSelectedDate(): DateContextValue {
  const ctx = useContext(DateContext);
  if (!ctx) {
    throw new Error("useSelectedDate must be used within a SelectedDateProvider");
  }
  return ctx;
}

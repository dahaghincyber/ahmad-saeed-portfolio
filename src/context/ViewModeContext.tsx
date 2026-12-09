"use client";

import { createContext, useContext, useMemo, useState } from "react";

export type ViewMode = "list" | "slider";

type ViewModeContextValue = {
  view: ViewMode;
  setView: (view: ViewMode) => void;
};

const ViewModeContext = createContext<ViewModeContextValue | null>(null);

export function ViewModeProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<ViewMode>("list");

  const value = useMemo<ViewModeContextValue>(() => ({ view, setView }), [view]);

  return <ViewModeContext.Provider value={value}>{children}</ViewModeContext.Provider>;
}

export function useViewMode() {
  const context = useContext(ViewModeContext);
  if (!context) {
    throw new Error("useViewMode must be used inside ViewModeProvider");
  }
  return context;
}

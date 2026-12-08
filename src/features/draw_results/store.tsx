import { createContext, useContext, type ReactNode } from "react";
import { useReveal } from "./hooks/use-reveal";

const Context = createContext<ReturnType<typeof useReveal> | null>(null);

export function ResultsProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useReveal()}>{children}</Context.Provider>;
}

export function useResults() {
  const value = useContext(Context);
  if (!value) throw new Error("ResultsProvider is required.");
  return value;
}

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useParticipantEntryController } from "./hooks/use-participant-entry";

const ParticipantEntryContext = createContext<ReturnType<typeof useParticipantEntryController> | null>(null);

export function ParticipantEntryProvider({ children }: { children: ReactNode }) {
  const value = useParticipantEntryController();
  return (
    <ParticipantEntryContext.Provider value={value}>
      {children}
    </ParticipantEntryContext.Provider>
  );
}

export function useParticipantEntry() {
  const context = useContext(ParticipantEntryContext);
  if (!context) throw new Error("Participant entry requires its provider");
  return context;
}

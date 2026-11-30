import { createContext, useContext } from "react";

export const LedgerContext = createContext(null);

export function useLedgerContext() {
  const context = useContext(LedgerContext);
  if (!context) {
    throw new Error("useLedgerContext must be used inside <LedgerProvider>.");
  }
  return context;
}

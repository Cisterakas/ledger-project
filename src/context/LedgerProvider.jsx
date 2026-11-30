import { useLedger } from "../hooks/useLedger";
import { LedgerContext } from "./ledgerContext";

/**
 * Provides live Laravel + MySQL ledger state to all routed pages
 * without prop-drilling through App.jsx or MainLayout.jsx.
 */
export function LedgerProvider({ children }) {
  const ledger = useLedger();

  return (
    <LedgerContext.Provider value={ledger}>{children}</LedgerContext.Provider>
  );
}

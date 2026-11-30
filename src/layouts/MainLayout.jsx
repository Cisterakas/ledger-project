import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Toast from "../components/Toast";
import { useLedgerContext } from "../context/ledgerContext";

/**
 * Shared application shell rendered around every routed page.
 * React Router swaps the active page into <Outlet />.
 */
export default function MainLayout() {
  const {
    health,
    categories,
    transactions,
    loading,
    connectionError,
    toast,
    dismissToast,
    refreshAll,
  } = useLedgerContext();

  return (
    <div className="app-shell">
      <Header
        health={health}
        categoriesCount={categories.length}
        transactionsCount={transactions.length}
        onRefresh={refreshAll}
        loading={loading}
      />

      <main className="container main-content">
        {connectionError && (
          <section className="alert alert-error connection-banner" role="alert">
            <div>
              <strong>Backend Connection Required</strong>
              <p>{connectionError}</p>
              <ol className="checklist-inline">
                <li>
                  Open <strong>Laragon</strong> and click{" "}
                  <strong>Start All</strong> (MySQL on Port 3306).
                </li>
                <li>
                  In <code>backend/</code>, run{" "}
                  <code>php artisan migrate --seed</code> then{" "}
                  <code>php artisan serve</code>.
                </li>
                <li>
                  Click <strong>Sync Data</strong> above to verify live MySQL
                  persistence.
                </li>
              </ol>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={refreshAll}
            >
              Retry Connection
            </button>
          </section>
        )}

        <Outlet />
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>
            CC013.23 Full-Stack Reference · Decoupled React + Laravel API +
            MySQL
          </span>
          <span>
            Inspect live rows anytime in <strong>MySQL Workbench</strong>{" "}
            (<code>webdev2_app</code>)
          </span>
        </div>
      </footer>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

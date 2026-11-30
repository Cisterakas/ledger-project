import { NavLink } from "react-router-dom";
import { API_BASE_URL } from "../services/apiClient";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/categories", label: "Categories", badgeKey: "categories" },
  { to: "/transactions", label: "Transactions", badgeKey: "transactions" },
];

export default function Header({
  health,
  categoriesCount,
  transactionsCount,
  onRefresh,
  loading,
}) {
  const isOnline = health?.status === "ok";
  const isChecking = health?.status === "checking";

  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand-block">
          <div className="brand-kicker">
            CC013.23 Web Applications Development 2
          </div>
          <h1 className="brand-title">LedgerFlow Full-Stack Reference</h1>
          <p className="brand-subtitle">
            React + Vite (Port 5173) &harr; Laravel REST API (Port 8000) &harr;
            Laragon MySQL (Port 3306)
          </p>
        </div>

        <div className="status-panel">
          <div
            className={`status-pill ${
              isChecking
                ? "status-checking"
                : isOnline
                  ? "status-online"
                  : "status-offline"
            }`}
            title={`API Base URL: ${API_BASE_URL}`}
          >
            <span className="status-dot" aria-hidden="true" />
            <span>
              {isChecking
                ? "Checking Laravel API..."
                : isOnline
                  ? `API Online · DB: ${health.database}`
                  : "API / MySQL Offline"}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onRefresh}
            disabled={loading}
          >
            {loading ? "Syncing..." : "Sync Data"}
          </button>
        </div>
      </div>

      <nav className="container tab-nav" aria-label="Ledger pages">
        {NAV_ITEMS.map((item) => {
          const badge =
            item.badgeKey === "categories"
              ? categoriesCount
              : item.badgeKey === "transactions"
                ? transactionsCount
                : null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `tab-btn ${isActive ? "tab-btn-active" : ""}`
              }
            >
              <span>{item.label}</span>
              {badge !== null && <span className="tab-badge">{badge}</span>}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
}

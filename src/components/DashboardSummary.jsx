import { formatCurrency, formatDate } from "../utils/formatters";

export default function DashboardSummary({
  dashboard,
  onNavigate,
}) {
  if (!dashboard) {
    return (
      <section className="card empty-state">
        <p>No live dashboard summary yet. Confirm Laravel and MySQL are running.</p>
      </section>
    );
  }

  const maxCategoryTotal = Math.max(
    1,
    ...(dashboard.category_breakdown || []).map((item) => item.total_amount),
  );

  return (
    <div className="stack-lg">
      <section className="kpi-grid" aria-label="Financial summary">
        <article className="kpi-card kpi-income">
          <span className="kpi-label">Total Income</span>
          <strong className="kpi-value">
            {formatCurrency(dashboard.total_income)}
          </strong>
          <span className="kpi-meta">Aggregated from MySQL income entries</span>
        </article>

        <article className="kpi-card kpi-expense">
          <span className="kpi-label">Total Expenses</span>
          <strong className="kpi-value">
            {formatCurrency(dashboard.total_expenses)}
          </strong>
          <span className="kpi-meta">Aggregated from MySQL expense entries</span>
        </article>

        <article className="kpi-card kpi-net">
          <span className="kpi-label">Net Balance</span>
          <strong className="kpi-value">
            {formatCurrency(dashboard.net_balance)}
          </strong>
          <span className="kpi-meta">
            {dashboard.transactions_count} recorded transaction(s)
          </span>
        </article>

        <article className="kpi-card kpi-neutral">
          <span className="kpi-label">Active Categories</span>
          <strong className="kpi-value">
            {dashboard.active_categories_count} / {dashboard.categories_count}
          </strong>
          <span className="kpi-meta">Managed in `categories` table</span>
        </article>
      </section>

      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Category Breakdown</h2>
              <p className="muted-text">
                Computed via Laravel Eloquent <code>withCount()</code> &amp; <code>withSum()</code>
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate("categories")}
            >
              Manage Categories
            </button>
          </div>

          {dashboard.category_breakdown.length === 0 ? (
            <p className="muted-text">No categories available yet.</p>
          ) : (
            <ul className="breakdown-list">
              {dashboard.category_breakdown.map((item) => {
                const widthPercent = Math.round(
                  (item.total_amount / maxCategoryTotal) * 100,
                );

                return (
                  <li key={item.id} className="breakdown-item">
                    <div className="breakdown-top">
                      <div className="breakdown-name">
                        <span
                          className="color-dot"
                          style={{ backgroundColor: item.color }}
                        />
                        <strong>{item.name}</strong>
                        <span className={`pill pill-${item.type}`}>
                          {item.type}
                        </span>
                      </div>
                      <span className="breakdown-amount">
                        {formatCurrency(item.total_amount)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${widthPercent}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                    <span className="breakdown-sub">
                      {item.transactions_count} transaction(s)
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Recent Transactions</h2>
              <p className="muted-text">
                Latest 5 entries from <code>GET /api/dashboard</code>
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate("transactions")}
            >
              + Record Entry
            </button>
          </div>

          {dashboard.recent_transactions.length === 0 ? (
            <p className="muted-text">
              No transactions recorded yet. Add your first entry in the Transactions tab.
            </p>
          ) : (
            <ul className="recent-list">
              {dashboard.recent_transactions.map((tx) => {
                const isExpense = tx.category?.type === "expense";
                return (
                  <li key={tx.id} className="recent-item">
                    <div>
                      <strong className="recent-title">{tx.title}</strong>
                      <div className="recent-meta">
                        <span
                          className="color-dot"
                          style={{
                            backgroundColor: tx.category?.color || "#1769aa",
                          }}
                        />
                        <span>{tx.category?.name || "Uncategorized"}</span>
                        <span>&middot;</span>
                        <span>{formatDate(tx.transaction_date)}</span>
                      </div>
                    </div>
                    <strong
                      className={`amount-text ${isExpense ? "amount-expense" : "amount-income"}`}
                    >
                      {isExpense ? "-" : "+"}
                      {formatCurrency(tx.amount)}
                    </strong>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

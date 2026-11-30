import { useMemo, useState } from "react";
import { formatCurrency, formatDate } from "../utils/formatters";

export default function TransactionTable({
  transactions,
  categories,
  loading,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const filteredTransactions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return transactions.filter((tx) => {
      const matchesType =
        typeFilter === "all" || tx.category?.type === typeFilter;
      const matchesCategory =
        categoryFilter === "all" ||
        String(tx.category_id) === String(categoryFilter);
      const matchesKeyword =
        !keyword ||
        tx.title.toLowerCase().includes(keyword) ||
        (tx.notes || "").toLowerCase().includes(keyword) ||
        (tx.category?.name || "").toLowerCase().includes(keyword);

      return matchesType && matchesCategory && matchesKeyword;
    });
  }, [transactions, search, typeFilter, categoryFilter]);

  async function confirmDelete(tx) {
    setBusyId(tx.id);
    try {
      await onDeleteTransaction(tx);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>Ledger Transactions</h2>
          <p className="muted-text">
            Showing {filteredTransactions.length} of {transactions.length}{" "}
            MySQL records (eager-loaded with category details)
          </p>
        </div>

        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, notes, category..."
            aria-label="Search transactions"
          />

          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="filter-group" role="group" aria-label="Filter by type">
            {["all", "income", "expense"].map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${typeFilter === type ? "filter-pill-active" : ""}`}
                onClick={() => setTypeFilter(type)}
              >
                {type === "all"
                  ? "All"
                  : type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && transactions.length === 0 ? (
        <p className="muted-text">Loading transactions from Laravel API...</p>
      ) : filteredTransactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions match your current filter.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Entry</th>
                <th scope="col">Category</th>
                <th scope="col">Amount</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => {
                const isExpense = tx.category?.type === "expense";
                const isBusy = busyId === tx.id;
                const isConfirming = confirmDeleteId === tx.id;

                return (
                  <tr key={tx.id}>
                    <td className="nowrap">
                      {formatDate(tx.transaction_date)}
                    </td>
                    <td>
                      <strong>{tx.title}</strong>
                      {tx.notes && <div className="muted-small">{tx.notes}</div>}
                    </td>
                    <td>
                      <div className="cell-title">
                        <span
                          className="color-dot"
                          style={{
                            backgroundColor: tx.category?.color || "#1769aa",
                          }}
                        />
                        <span>{tx.category?.name || "Unknown"}</span>
                        {tx.category?.type && (
                          <span className={`pill pill-${tx.category.type}`}>
                            {tx.category.type}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="nowrap">
                      <strong
                        className={`amount-text ${isExpense ? "amount-expense" : "amount-income"}`}
                      >
                        {isExpense ? "-" : "+"}
                        {formatCurrency(tx.amount)}
                      </strong>
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => onEditTransaction(tx)}
                          disabled={isBusy}
                        >
                          Edit
                        </button>
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-xs"
                              onClick={() => confirmDelete(tx)}
                              disabled={isBusy}
                            >
                              {isBusy ? "..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-xs"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isBusy}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-xs"
                            onClick={() => setConfirmDeleteId(tx.id)}
                            disabled={isBusy}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

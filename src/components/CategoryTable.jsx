import { useMemo, useState } from "react";
import { formatCurrency } from "../utils/formatters";

export default function CategoryTable({
  categories,
  loading,
  onEditCategory,
  onToggleActive,
  onDeleteCategory,
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesType =
        typeFilter === "all" || category.type === typeFilter;
      const matchesKeyword =
        !keyword ||
        category.name.toLowerCase().includes(keyword) ||
        category.description.toLowerCase().includes(keyword);

      return matchesType && matchesKeyword;
    });
  }, [categories, search, typeFilter]);

  async function confirmDelete(category) {
    setBusyId(category.id);
    try {
      await onDeleteCategory(category);
      setConfirmDeleteId(null);
    } catch {
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggle(category) {
    setBusyId(category.id);
    try {
      await onToggleActive(category);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>Ledger Categories</h2>
          <p className="muted-text">
            Showing {filteredCategories.length} of {categories.length} MySQL
            categories
          </p>
        </div>

        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or description..."
            aria-label="Search categories"
          />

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

      {loading && categories.length === 0 ? (
        <p className="muted-text">Loading categories from Laravel API...</p>
      ) : filteredCategories.length === 0 ? (
        <div className="empty-state">
          <p>No categories match your current filter.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Type</th>
                <th scope="col">Description</th>
                <th scope="col">Usage</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => {
                const isBusy = busyId === category.id;
                const isConfirming = confirmDeleteId === category.id;

                return (
                  <tr
                    key={category.id}
                    className={!category.is_active ? "row-muted" : ""}
                  >
                    <td>
                      <div className="cell-title">
                        <span
                          className="color-dot"
                          style={{ backgroundColor: category.color }}
                        />
                        <strong>{category.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className={`pill pill-${category.type}`}>
                        {category.type}
                      </span>
                    </td>
                    <td>{category.description}</td>
                    <td>
                      <div className="usage-cell">
                        <strong>
                          {formatCurrency(category.transactions_total)}
                        </strong>
                        <span className="muted-small">
                          {category.transactions_count} tx
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`pill ${category.is_active ? "pill-active" : "pill-inactive"}`}
                      >
                        {category.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => onEditCategory(category)}
                          disabled={isBusy}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleToggle(category)}
                          disabled={isBusy}
                        >
                          {category.is_active ? "Deactivate" : "Activate"}
                        </button>
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-xs"
                              onClick={() => confirmDelete(category)}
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
                            onClick={() => setConfirmDeleteId(category.id)}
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

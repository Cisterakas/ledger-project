import { useMemo, useState } from "react";
import { getTodayIsoDate } from "../utils/formatters";

function createInitialState(editingTransaction, fallbackCategoryId) {
  if (editingTransaction) {
    return {
      category_id: String(editingTransaction.category_id),
      title: editingTransaction.title || "",
      amount: String(editingTransaction.amount ?? ""),
      transaction_date:
        editingTransaction.transaction_date || getTodayIsoDate(),
      notes: editingTransaction.notes || "",
    };
  }

  return {
    category_id: fallbackCategoryId,
    title: "",
    amount: "",
    transaction_date: getTodayIsoDate(),
    notes: "",
  };
}

export default function TransactionForm({
  categories,
  editingTransaction,
  onSave,
  onCancelEdit,
}) {
  const selectableCategories = useMemo(
    () =>
      categories.filter(
        (cat) =>
          cat.is_active ||
          (editingTransaction && cat.id === editingTransaction.category_id),
      ),
    [categories, editingTransaction],
  );

  const fallbackCategoryId = selectableCategories[0]
    ? String(selectableCategories[0].id)
    : "";

  const incomeCategories = selectableCategories.filter(
    (cat) => cat.type === "income",
  );
  const expenseCategories = selectableCategories.filter(
    (cat) => cat.type === "expense",
  );

  const [form, setForm] = useState(() =>
    createInitialState(editingTransaction, fallbackCategoryId),
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const effectiveCategoryId = form.category_id || fallbackCategoryId;

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setFieldErrors({});

    try {
      await onSave(
        {
          category_id: effectiveCategoryId ? Number(effectiveCategoryId) : null,
          title: form.title.trim(),
          amount: form.amount === "" ? "" : Number(form.amount),
          transaction_date: form.transaction_date,
          notes: form.notes.trim() || null,
        },
        editingTransaction?.id ?? null,
      );

      if (!editingTransaction) {
        setForm((prev) => ({
          ...prev,
          category_id: effectiveCategoryId,
          title: "",
          amount: "",
          notes: "",
        }));
      } else {
        onCancelEdit();
      }
    } catch (error) {
      setFormError(error.message || "Could not save transaction.");
      if (error.errors) {
        setFieldErrors(error.errors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card form-card" noValidate>
      <div className="card-header">
        <div>
          <h2>
            {editingTransaction ? "Edit Transaction" : "Record New Transaction"}
          </h2>
          <p className="muted-text">
            {editingTransaction
              ? `Updating ledger entry #${editingTransaction.id}`
              : "Demonstrates foreign-key relational data (transactions.category_id -> categories.id)"}
          </p>
        </div>
        {editingTransaction && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onCancelEdit}
            disabled={submitting}
          >
            Cancel Edit
          </button>
        )}
      </div>

      {formError && (
        <div className="alert alert-error" role="alert">
          {formError}
        </div>
      )}

      {selectableCategories.length === 0 ? (
        <div className="alert alert-warning">
          Create and activate at least one category before recording a
          transaction.
        </div>
      ) : (
        <>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                value={effectiveCategoryId}
                onChange={(event) =>
                  handleChange("category_id", event.target.value)
                }
                aria-invalid={Boolean(fieldErrors.category_id)}
                disabled={submitting}
              >
                <option value="">-- Select category --</option>
                {incomeCategories.length > 0 && (
                  <optgroup label="Income Categories">
                    {incomeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {expenseCategories.length > 0 && (
                  <optgroup label="Expense Categories">
                    {expenseCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              {fieldErrors.category_id?.[0] && (
                <span className="field-error">
                  {fieldErrors.category_id[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tx-date">Transaction Date</label>
              <input
                id="tx-date"
                type="date"
                value={form.transaction_date}
                onChange={(event) =>
                  handleChange("transaction_date", event.target.value)
                }
                aria-invalid={Boolean(fieldErrors.transaction_date)}
                disabled={submitting}
              />
              {fieldErrors.transaction_date?.[0] && (
                <span className="field-error">
                  {fieldErrors.transaction_date[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tx-title">Title</label>
              <input
                id="tx-title"
                type="text"
                value={form.title}
                onChange={(event) => handleChange("title", event.target.value)}
                placeholder="e.g., Sprint 2 Client Invoice"
                aria-invalid={Boolean(fieldErrors.title)}
                disabled={submitting}
              />
              {fieldErrors.title?.[0] && (
                <span className="field-error">{fieldErrors.title[0]}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="tx-amount">Amount (PHP)</label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={(event) => handleChange("amount", event.target.value)}
                placeholder="e.g., 15000.00"
                aria-invalid={Boolean(fieldErrors.amount)}
                disabled={submitting}
              />
              {fieldErrors.amount?.[0] && (
                <span className="field-error">{fieldErrors.amount[0]}</span>
              )}
            </div>

            <div className="field field-full">
              <label htmlFor="tx-notes">Notes (Optional)</label>
              <input
                id="tx-notes"
                type="text"
                value={form.notes}
                onChange={(event) => handleChange("notes", event.target.value)}
                placeholder="Reference number, invoice link, or remarks"
                disabled={submitting}
              />
              {fieldErrors.notes?.[0] && (
                <span className="field-error">{fieldErrors.notes[0]}</span>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving to MySQL..."
                : editingTransaction
                  ? "Update Transaction"
                  : "Record Transaction"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

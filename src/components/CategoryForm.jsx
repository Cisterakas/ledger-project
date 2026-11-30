import { useState } from "react";

const COLOR_PRESETS = [
  "#1769aa",
  "#0f766e",
  "#4f46e5",
  "#7c3aed",
  "#c2410c",
  "#b91c1c",
  "#0369a1",
  "#475569",
];

function createInitialState(editingCategory) {
  if (editingCategory) {
    return {
      name: editingCategory.name || "",
      description: editingCategory.description || "",
      type: editingCategory.type || "income",
      color: editingCategory.color || "#1769aa",
      is_active: Boolean(editingCategory.is_active),
    };
  }

  return {
    name: "",
    description: "",
    type: "income",
    color: "#1769aa",
    is_active: true,
  };
}

export default function CategoryForm({
  editingCategory,
  onSave,
  onCancelEdit,
}) {
  // React 19 best practice: reset form cleanly via `key={editingCategory?.id ?? "new"}`
  // from the parent instead of calling setState inside useEffect.
  const [form, setForm] = useState(() => createInitialState(editingCategory));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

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
          name: form.name.trim(),
          description: form.description.trim(),
          type: form.type,
          color: form.color,
          is_active: form.is_active,
        },
        editingCategory?.id ?? null,
      );

      if (!editingCategory) {
        setForm(createInitialState(null));
      } else {
        onCancelEdit();
      }
    } catch (error) {
      setFormError(error.message || "Could not save category.");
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
          <h2>{editingCategory ? "Edit Category" : "Create New Category"}</h2>
          <p className="muted-text">
            {editingCategory
              ? `Updating MySQL record #${editingCategory.id} via PUT /api/categories/${editingCategory.id}`
              : "Sends validated JSON payload via POST /api/categories"}
          </p>
        </div>
        {editingCategory && (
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

      <div className="form-grid">
        <div className="field">
          <label htmlFor="category-name">Category Name</label>
          <input
            id="category-name"
            type="text"
            value={form.name}
            onChange={(event) => handleChange("name", event.target.value)}
            placeholder="e.g., Freelance Web Dev"
            aria-invalid={Boolean(fieldErrors.name)}
            disabled={submitting}
          />
          {fieldErrors.name?.[0] && (
            <span className="field-error">{fieldErrors.name[0]}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="category-type">Category Type</label>
          <select
            id="category-type"
            value={form.type}
            onChange={(event) => handleChange("type", event.target.value)}
            aria-invalid={Boolean(fieldErrors.type)}
            disabled={submitting}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          {fieldErrors.type?.[0] && (
            <span className="field-error">{fieldErrors.type[0]}</span>
          )}
        </div>

        <div className="field field-full">
          <label htmlFor="category-description">Description</label>
          <input
            id="category-description"
            type="text"
            value={form.description}
            onChange={(event) =>
              handleChange("description", event.target.value)
            }
            placeholder="e.g., Client project milestones and retainers"
            aria-invalid={Boolean(fieldErrors.description)}
            disabled={submitting}
          />
          {fieldErrors.description?.[0] && (
            <span className="field-error">{fieldErrors.description[0]}</span>
          )}
        </div>

        <div className="field">
          <span className="field-label">Badge Color</span>
          <div className="swatch-row">
            {COLOR_PRESETS.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`swatch-btn ${form.color === hex ? "swatch-selected" : ""}`}
                style={{ backgroundColor: hex }}
                onClick={() => handleChange("color", hex)}
                aria-label={`Select color ${hex}`}
                disabled={submitting}
              />
            ))}
          </div>
          {fieldErrors.color?.[0] && (
            <span className="field-error">{fieldErrors.color[0]}</span>
          )}
        </div>

        <div className="field checkbox-field">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                handleChange("is_active", event.target.checked)
              }
              disabled={submitting}
            />
            <span>Active category (available for new transactions)</span>
          </label>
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
            : editingCategory
              ? "Save Changes"
              : "Add Category"}
        </button>
      </div>
    </form>
  );
}

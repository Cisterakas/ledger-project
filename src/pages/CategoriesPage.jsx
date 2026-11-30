import { useState } from "react";
import CategoryForm from "../components/CategoryForm";
import CategoryTable from "../components/CategoryTable";
import { useLedgerContext } from "../context/ledgerContext";

export default function CategoriesPage() {
  const [editingCategory, setEditingCategory] = useState(null);
  const {
    categories,
    loading,
    handleSaveCategory,
    handleToggleCategoryActive,
    handleDeleteCategory,
  } = useLedgerContext();

  function handleSelectForEdit(category) {
    setEditingCategory(category);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="stack-lg">
      <CategoryForm
        key={editingCategory?.id ?? "new-category"}
        editingCategory={editingCategory}
        onSave={handleSaveCategory}
        onCancelEdit={() => setEditingCategory(null)}
      />
      <CategoryTable
        categories={categories}
        loading={loading}
        onEditCategory={handleSelectForEdit}
        onToggleActive={handleToggleCategoryActive}
        onDeleteCategory={handleDeleteCategory}
      />
    </div>
  );
}

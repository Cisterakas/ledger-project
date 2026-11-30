import { useCallback, useEffect, useState } from "react";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../services/categoryService";
import {
  checkApiHealth,
  getDashboardSummary,
} from "../services/dashboardService";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from "../services/transactionService";

async function fetchLedgerSnapshot() {
  const [health, dashboard, categories, transactions] = await Promise.all([
    checkApiHealth(),
    getDashboardSummary(),
    getCategories(),
    getTransactions(),
  ]);

  return { health, dashboard, categories, transactions };
}

/**
 * Custom hook that replaces Web Dev 1's hardcoded local useState() mock data
 * with real asynchronous REST API synchronization against Laravel + MySQL.
 */
export function useLedger() {
  const [health, setHealth] = useState({ status: "checking", database: "" });
  const [dashboard, setDashboard] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, variant = "success") => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const applySnapshot = useCallback((snapshot) => {
    setHealth(snapshot.health);
    setDashboard(snapshot.dashboard);
    setCategories(snapshot.categories);
    setTransactions(snapshot.transactions);
    setConnectionError("");
  }, []);

  const applyError = useCallback((error) => {
    const message =
      error?.message || "Unable to connect to the Laravel backend API.";
    setHealth({
      status: "offline",
      database: "unreachable",
      message,
    });
    setConnectionError(message);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await fetchLedgerSnapshot();
      applySnapshot(snapshot);
    } catch (error) {
      applyError(error);
    } finally {
      setLoading(false);
    }
  }, [applyError, applySnapshot]);

  useEffect(() => {
    let active = true;

    fetchLedgerSnapshot()
      .then((snapshot) => {
        if (!active) return;
        applySnapshot(snapshot);
      })
      .catch((error) => {
        if (!active) return;
        applyError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyError, applySnapshot]);

  const handleSaveCategory = useCallback(
    async (payload, editingId = null) => {
      const result = editingId
        ? await updateCategory(editingId, payload)
        : await createCategory(payload);

      await refreshAll();
      showToast(
        result.message ||
          (editingId
            ? "Category updated in MySQL."
            : "Category saved to MySQL."),
        "success",
      );
      return result.data;
    },
    [refreshAll, showToast],
  );

  const handleToggleCategoryActive = useCallback(
    async (category) => {
      const result = await updateCategory(category.id, {
        is_active: !category.is_active,
      });
      await refreshAll();
      showToast(
        `"${category.name}" marked as ${category.is_active ? "inactive" : "active"}.`,
        "success",
      );
      return result.data;
    },
    [refreshAll, showToast],
  );

  const handleDeleteCategory = useCallback(
    async (category) => {
      try {
        const result = await deleteCategory(category.id);
        await refreshAll();
        showToast(result.message || "Category deleted from MySQL.", "success");
      } catch (error) {
        showToast(error.message || "Failed to delete category.", "error");
        throw error;
      }
    },
    [refreshAll, showToast],
  );

  const handleSaveTransaction = useCallback(
    async (payload, editingId = null) => {
      const result = editingId
        ? await updateTransaction(editingId, payload)
        : await createTransaction(payload);

      await refreshAll();
      showToast(
        result.message ||
          (editingId
            ? "Transaction updated in MySQL."
            : "Transaction recorded in MySQL."),
        "success",
      );
      return result.data;
    },
    [refreshAll, showToast],
  );

  const handleDeleteTransaction = useCallback(
    async (transaction) => {
      try {
        const result = await deleteTransaction(transaction.id);
        await refreshAll();
        showToast(result.message || "Transaction deleted.", "success");
      } catch (error) {
        showToast(error.message || "Failed to delete transaction.", "error");
        throw error;
      }
    },
    [refreshAll, showToast],
  );

  return {
    health,
    dashboard,
    categories,
    transactions,
    loading,
    connectionError,
    toast,
    dismissToast,
    refreshAll,
    handleSaveCategory,
    handleToggleCategoryActive,
    handleDeleteCategory,
    handleSaveTransaction,
    handleDeleteTransaction,
  };
}

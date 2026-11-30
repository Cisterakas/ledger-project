import { useState } from "react";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import { useLedgerContext } from "../context/ledgerContext";

export default function TransactionsPage() {
  const [editingTransaction, setEditingTransaction] = useState(null);
  const {
    categories,
    transactions,
    loading,
    handleSaveTransaction,
    handleDeleteTransaction,
  } = useLedgerContext();

  function handleSelectForEdit(transaction) {
    setEditingTransaction(transaction);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="stack-lg">
      <TransactionForm
        key={editingTransaction?.id ?? "new-transaction"}
        categories={categories}
        editingTransaction={editingTransaction}
        onSave={handleSaveTransaction}
        onCancelEdit={() => setEditingTransaction(null)}
      />
      <TransactionTable
        transactions={transactions}
        categories={categories}
        loading={loading}
        onEditTransaction={handleSelectForEdit}
        onDeleteTransaction={handleDeleteTransaction}
      />
    </div>
  );
}

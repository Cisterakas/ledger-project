import { useNavigate } from "react-router-dom";
import DashboardSummary from "../components/DashboardSummary";
import { useLedgerContext } from "../context/ledgerContext";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { dashboard } = useLedgerContext();

  function handleNavigate(section) {
    if (section === "categories") {
      navigate("/categories");
    } else if (section === "transactions") {
      navigate("/transactions");
    }
  }

  return (
    <DashboardSummary dashboard={dashboard} onNavigate={handleNavigate} />
  );
}

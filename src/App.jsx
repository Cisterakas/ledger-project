import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LedgerProvider } from "./context/LedgerProvider";
import MainLayout from "./layouts/MainLayout";
import CategoriesPage from "./pages/CategoriesPage";
import DashboardPage from "./pages/DashboardPage";
import NotFoundPage from "./pages/NotFoundPage";
import TransactionsPage from "./pages/TransactionsPage";

/**
 * Root application entry defining client-side routes via React Router.
 * Each page in src/pages/ owns its own route and UI coordination, while
 * MainLayout provides the shared header, connection banner, footer, and toast.
 */
export default function App() {
  return (
    <BrowserRouter>
      <LedgerProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </LedgerProvider>
    </BrowserRouter>
  );
}

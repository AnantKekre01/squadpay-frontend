import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import GradientBackground from "./components/ui/GradientBackground";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import GroupPage from "./pages/GroupPage";
import ExpenseDetail from "./pages/ExpenseDetail";
import WalletPage from "./pages/WalletPage";
import InsightsPage from "./pages/InsightsPage";
import MySplitsPage from "./pages/MySplitsPage";
import NotFound from "./pages/NotFound";

function GuestOnlyRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const location = useLocation();

  return (
    <>
      <GradientBackground />
      <Toaster position="top-center" />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <AuthPage />
              </GuestOnlyRoute>
            }
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/groups/:groupId" element={<GroupPage />} />
            <Route path="/expenses/:expenseId" element={<ExpenseDetail />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/my-splits" element={<MySplitsPage />} />
            <Route path="/groups/:groupId/insights" element={<InsightsPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

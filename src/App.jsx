
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Lazy-loaded pages
const LandingPage = lazy(() => import("./pages/LandingPage"));

const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));

const DashboardOverview = lazy(
  () => import("./pages/Dashboard/DashboardOverview")
);
const ProfilePage = lazy(() => import("./pages/Dashboard/ProfilePage"));

const TransactionsPage = lazy(
  () => import("./pages/Transaction/TransactionsPage")
);
const CategoriesPage = lazy(
  () => import("./pages/Categories/CategoriesPage")
);
const BudgetsPage = lazy(
  () => import("./pages/Budgets/BudgetsPage")
);
const SavingsGoalsPage = lazy(
  () => import("./pages/savings/SavingsGoalsPage")
);
const ReportsPage = lazy(
  () => import("./pages/Reports/ReportsPage")
);

// Loading Screen
const LoadingScreen = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#080b18]">
    <div className="text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
      <p className="mt-4 text-sm text-gray-400">
        Loading MoneyMap...
      </p>
    </div>
  </div>
);

// 404 Page
const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#080b18] px-6 text-center text-white">
    <div>
      <h1 className="text-6xl font-bold text-violet-400">404</h1>
      <p className="mt-3 text-gray-400">Page not found.</p>

      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500"
      >
        Back to Home
      </Link>
    </div>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardOverview />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/savings-goals" element={<SavingsGoalsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;


import { useEffect, useState } from "react";
import {
  Plus,
  Wallet,
  TrendingUp,
  CircleDollarSign,
  Pencil,
  Trash2,
  CalendarDays,
  X,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { budgetApi, categoryApi, getApiError, transactionApi } from "../../lib/api";
import { formatCurrency, getPreferredCurrency } from "../../lib/currency";

const formatInputDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDefaultDates = (period = "monthly") => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = period === "monthly"
    ? new Date(now.getFullYear(), now.getMonth() + 1, 0)
    : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 6);
  if (period === "weekly") {
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    end.setDate(start.getDate() + 6);
  }
  return { startDate: formatInputDate(start), endDate: formatInputDate(end) };
};

const initialForm = {
  categoryId: "",
  budget: "",
  period: "monthly",
  ...getDefaultDates(),
};

const BudgetsPage = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [filter, setFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      const [budgetResponse, categoryResponse, transactionResponse] = await Promise.all([
        budgetApi.list(),
        categoryApi.list(),
        transactionApi.list(),
      ]);
      const loadedCategories = categoryResponse.data.data.map((category) => ({
        ...category,
        id: category._id,
      }));
      setCategories(loadedCategories);
      setTransactions(transactionResponse.data.data);
      setBudgets(budgetResponse.data.data.map((budget) => ({
        ...budget,
        id: budget._id,
        categoryId: budget.categoryId?._id || budget.categoryId,
        name: budget.categoryId?.name || "Category",
        icon: budget.categoryId?.icon || "📁",
        budget: Number(budget.amount),
        color: "bg-violet-500",
        startDate: new Date(budget.startDate).toISOString().slice(0, 10),
        endDate: new Date(budget.endDate).toISOString().slice(0, 10),
      })));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to load budgets."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getSpent = (budget) => transactions
    .filter((transaction) => {
      const categoryId = transaction.categoryId?._id || transaction.categoryId;
      const transactionDate = new Date(transaction.date).toISOString().slice(0, 10);
      return transaction.type === "expense" &&
        categoryId === budget.categoryId &&
        transactionDate >= budget.startDate &&
        transactionDate <= budget.endDate;
    })
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  // Summary calculations
  const totalBudget = budgets.reduce(
    (total, item) => total + item.budget,
    0
  );

  const totalSpent = budgets.reduce(
    (total, item) => total + getSpent(item),
    0
  );

  const remaining = totalBudget - totalSpent;

  const usagePercentage =
    totalBudget > 0
      ? Math.round((totalSpent / totalBudget) * 100)
      : 0;

  // Filter budgets
  const filteredBudgets = budgets.filter(
    (item) => filter === "all" || item.period === filter
  );

  // Open add modal
  const handleAdd = () => {
    setEditingId(null);
    setForm({ ...initialForm, ...getDefaultDates() });
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      categoryId: item.categoryId,
      budget: String(item.budget),
      period: item.period,
      startDate: item.startDate,
      endDate: item.endDate,
    });

    setShowModal(true);
  };

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add or update budget
  const handleSubmit = async (e) => {
    e.preventDefault();

    const budgetAmount = Number(form.budget);

    if (!form.categoryId || !Number.isFinite(budgetAmount) || budgetAmount <= 0) {
      setErrorMessage("Select a category and enter a budget amount greater than zero.");
      return;
    }

    // Prevent duplicate category budgets for the same period
    const duplicate = budgets.some(
      (item) =>
        item.categoryId === form.categoryId &&
        item.period === form.period &&
        item.id !== editingId
    );

    if (duplicate) {
      setErrorMessage("A budget for this category and period already exists.");
      return;
    }

    const payload = {
      categoryId: form.categoryId,
      amount: budgetAmount,
      period: form.period,
      startDate: form.startDate,
      endDate: form.endDate,
    };

    setSaving(true);
    setErrorMessage("");
    try {
      if (editingId !== null) {
        await budgetApi.update(editingId, payload);
      } else {
        await budgetApi.create(payload);
      }
      await loadData();
      handleClose();
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to save this budget."));
    } finally {
      setSaving(false);
    }
  };

  // Delete budget
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${name} budget?`
    );

    if (!confirmed) return;

    setErrorMessage("");
    try {
      await budgetApi.remove(id);
      setBudgets((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to delete this budget."));
    }
  };

  // Close modal
  const handleClose = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {errorMessage && !showModal && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Budgets
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Set Moneying limits and stay in control of your finances.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Create Budget
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Budget</p>
              <Wallet className="text-violet-600" size={23} />
            </div>

            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(totalBudget)}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Across all budget categories
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Amount Spent</p>
              <TrendingUp className="text-orange-500" size={23} />
            </div>

            <h2 className="mt-4 text-2xl font-bold text-orange-600">
              {formatCurrency(totalSpent)}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Total Moneying against budgets
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Remaining Balance</p>
              <CircleDollarSign className="text-emerald-600" size={23} />
            </div>

            <h2 className={`mt-4 text-2xl font-bold ${
              remaining < 0 ? "text-red-600" : "text-emerald-600"
            }`}>
              {formatCurrency(remaining)}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Available budget balance
            </p>
          </div>

        </section>

        {/* Overall Budget Progress */}
        <section className="rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-violet-100">
                Overall Budget Usage
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {usagePercentage}%
              </h2>

              <p className="mt-2 text-sm text-violet-100">
                You've used {formatCurrency(totalSpent)} out of{" "}
                {formatCurrency(totalBudget)}
              </p>
            </div>

            <div className="rounded-xl bg-white/15 p-4">
              <CalendarDays size={32} />
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{
                width: `${Math.min(usagePercentage, 100)}%`,
              }}
            />
          </div>
        </section>

        {/* Budget List */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Your Budgets
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Monitor your Moneying category by category.
              </p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-violet-500"
            >
              <option value="all">All Budgets</option>
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {loading && (
              <p className="col-span-full py-10 text-center text-sm text-gray-400">
                Loading budgets...
              </p>
            )}

            {filteredBudgets.map((item) => {
              const spent = getSpent(item);
              const percentage =
                item.budget > 0
                  ? Math.round((spent / item.budget) * 100)
                  : 0;

              const isExceeded = percentage >= 100;
              const isWarning = percentage >= 80;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-gray-100 p-5 transition hover:border-violet-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">

                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-2xl">
                        {item.icon}
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-xs capitalize text-gray-400">
                          {item.period} budget
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        aria-label={`Edit ${item.name} budget`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-violet-50 hover:text-violet-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(item.id, item.name)
                        }
                        aria-label={`Delete ${item.name} budget`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                  </div>

                  <div className="mt-6 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-400">
                        Amount spent
                      </p>

                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {formatCurrency(spent)}
                      </p>
                    </div>

                    <p className="text-sm font-medium text-gray-500">
                      of {formatCurrency(item.budget)}
                    </p>
                  </div>

                  <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isExceeded
                          ? "bg-red-500"
                          : isWarning
                            ? "bg-orange-500"
                            : item.color
                      }`}
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isExceeded
                          ? "text-red-600"
                          : isWarning
                            ? "text-orange-600"
                            : "text-emerald-600"
                      }`}
                    >
                      {percentage}% used
                    </span>

                    <span className="text-xs text-gray-400">
                      {isExceeded
                        ? `${formatCurrency(spent - item.budget)} over budget`
                        : `${formatCurrency(item.budget - spent)} remaining`}
                    </span>
                  </div>

                </div>
              );
            })}

            {!loading && filteredBudgets.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-gray-400">
                No budgets found.
              </p>
            )}

          </div>
        </section>

        {/* Add / Edit Budget Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

              {/* Modal Header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId !== null ? "Edit Budget" : "Create Budget"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Set your Moneying limit and budget period.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close modal"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Budget Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </p>
                )}

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category
                  </label>

                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="">Select an expense category</option>
                    {categories.filter((category) => category.type === "expense").map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.icon || "📁"} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Budget Amount */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Budget Amount ({getPreferredCurrency()})
                  </label>

                  <input
                    type="number"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder="e.g. 10000"
                    min="1"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* Period */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Budget Period
                  </label>

                  <select
                    name="period"
                    value={form.period}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      min={form.startDate}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
                  >
                    {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Create Budget"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default BudgetsPage;

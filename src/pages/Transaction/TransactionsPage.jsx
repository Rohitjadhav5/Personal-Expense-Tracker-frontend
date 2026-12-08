
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { categoryApi, getApiError, transactionApi } from "../../lib/api";
import { formatCurrency, getPreferredCurrency } from "../../lib/currency";

const emptyForm = {
  name: "",
  categoryId: "",
  date: new Date().toISOString().split("T")[0],
  amount: "",
  type: "expense",
};

const formatDate = (date) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadData = async () => {
    try {
      const [transactionResponse, categoryResponse] = await Promise.all([
        transactionApi.list(),
        categoryApi.list(),
      ]);
      const loadedCategories = categoryResponse.data.data.map((category) => ({
        ...category,
        id: category._id,
      }));
      setCategories(loadedCategories);
      setTransactions(transactionResponse.data.data.map((transaction) => {
        const category = transaction.categoryId;
        const date = new Date(transaction.date);
        return {
          ...transaction,
          id: transaction._id,
          categoryId: category?._id || category,
          category: category?.name || "Uncategorized",
          name: transaction.description || category?.name || "Transaction",
          date: Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10),
        };
      }));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to load transactions."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate summary
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  // Search and filter
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  // Open modal for adding
  const handleAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().split("T")[0],
      categoryId: categories.find((category) => category.type === "expense")?.id || "",
    });
    setShowModal(true);
    setMessage("");
  };

  // Open modal for editing
  const handleEdit = (transaction) => {
    setEditingId(transaction.id);
    setForm({
      ...transaction,
      categoryId: transaction.categoryId,
      amount: String(transaction.amount),
    });
    setShowModal(true);
    setMessage("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "type" && {
        categoryId: categories.find((category) => category.type === value)?.id || "",
      }),
    }));
  };

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = Number(form.amount);
    if (!form.name.trim() || !form.categoryId || !Number.isFinite(amount) || amount <= 0) {
      setErrorMessage("Enter a description, category, and amount greater than zero.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      const payload = {
        description: form.name.trim(),
        categoryId: form.categoryId,
        date: form.date,
        amount,
        type: form.type,
      };
      if (editingId !== null) {
        await transactionApi.update(editingId, payload);
        setMessage("Transaction updated successfully!");
      } else {
        await transactionApi.create(payload);
        setMessage("Transaction added successfully!");
      }
      await loadData();
      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to save this transaction."));
    } finally {
      setSaving(false);
    }
  };

  // Delete transaction
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    setErrorMessage("");
    try {
      await transactionApi.remove(id);
      setTransactions((previous) => previous.filter((item) => item.id !== id));
      setMessage("Transaction deleted successfully!");
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to delete this transaction."));
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {errorMessage && !showModal && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Transactions
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Track and manage all your income and expenses.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Add Transaction
          </button>
        </div>

        {/* Feedback Message */}
        {message && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-3 text-sm text-emerald-700">
            {message}
            <button
              onClick={() => setMessage("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Transactions</p>
              <Wallet className="text-violet-600" size={22} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {transactions.length}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Recorded transactions
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Income</p>
              <ArrowUpRight className="text-emerald-600" size={22} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-emerald-600">
              {formatCurrency(totalIncome)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Income received
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Expenses</p>
              <ArrowDownRight className="text-orange-600" size={22} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-orange-600">
              {formatCurrency(totalExpense)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Money spent
            </p>
          </div>

        </div>

        {/* Transactions Table */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Transaction History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and manage your recorded transactions.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* Search */}
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
                <Search size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm outline-none sm:w-52"
                />
              </div>

              {/* Filter */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-violet-500"
              >
                <option value="all">All Transactions</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>

            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                  <th className="pb-4 font-medium">Transaction</th>
                  <th className="pb-4 font-medium">Category</th>
                  <th className="pb-4 font-medium">Date</th>
                  <th className="pb-4 font-medium">Type</th>
                  <th className="pb-4 text-right font-medium">Amount</th>
                  <th className="pb-4 text-center font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-sm text-gray-400">
                      Loading transactions...
                    </td>
                  </tr>
                )}
                {filteredTransactions.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70"
                  >
                    <td className="py-5">
                      <span className="text-sm font-semibold text-gray-800">
                        {item.name}
                      </span>
                    </td>

                    <td className="py-5 text-sm text-gray-500">
                      {item.category}
                    </td>

                    <td className="py-5 text-sm text-gray-500">
                      {formatDate(item.date)}
                    </td>

                    <td className="py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.type === "income"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-orange-50 text-orange-600"
                        }`}
                      >
                        {item.type === "income" ? "Income" : "Expense"}
                      </span>
                    </td>

                    <td
                      className={`py-5 text-right text-sm font-bold ${
                        item.type === "income"
                          ? "text-emerald-600"
                          : "text-gray-800"
                      }`}
                    >
                      {item.type === "income" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </td>

                    <td className="py-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          title="Edit transaction"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          title="Delete transaction"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && filteredTransactions.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-sm text-gray-400"
                    >
                      No transactions found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          <p className="mt-5 text-xs text-gray-400">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>

        </div>

        {/* Add / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">

            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId !== null
                      ? "Edit Transaction"
                      : "Add Transaction"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter your transaction details below.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </p>
                )}

                {/* Transaction Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Transaction Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Grocery Shopping"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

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
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="">Select a category</option>
                    {categories.filter((category) => category.type === form.type).map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>

                {/* Amount and Type */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Amount ({getPreferredCurrency()})
                    </label>
                    <input
                      type="number"
                      name="amount"
                      value={form.amount}
                      onChange={handleChange}
                      placeholder="Enter amount"
                      min="0.01"
                      step="0.01"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Transaction Type
                    </label>
                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Transaction Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* Form Buttons */}
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    {saving ? "Saving..." : editingId !== null
                      ? "Save Changes"
                      : "Add Transaction"}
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

export default TransactionsPage;


import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Tag,
  X,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { categoryApi, getApiError } from "../../lib/api";

const getCategoryColor = (type) => {
  return type === "income"
    ? "bg-emerald-100 text-emerald-600"
    : "bg-orange-100 text-orange-600";
};

const initialForm = {
  name: "",
  type: "expense",
  icon: "📁",
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadCategories = async () => {
    try {
      const { data } = await categoryApi.list();
      setCategories(data.data.map((category) => ({
        ...category,
        id: category._id,
        icon: category.icon || "📁",
        color: getCategoryColor(category.type),
        transactions: 0,
      })));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to load categories."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const incomeCount = categories.filter(
    (category) => category.type === "income"
  ).length;

  const expenseCount = categories.filter(
    (category) => category.type === "expense"
  ).length;

  const filteredCategories = categories.filter((category) => {
    const matchesSearch = category.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || category.type === filter;

    return matchesSearch && matchesFilter;
  });

  // Open modal for adding a category
  const handleAdd = () => {
    setErrorMessage("");
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  // Open modal with existing category details
  const handleEdit = (category) => {
    setErrorMessage("");
    setEditingId(category.id);
    setForm({
      name: category.name,
      type: category.type,
      icon: category.icon,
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

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = form.name.trim();

    if (!trimmedName) {
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      const payload = {
        name: trimmedName,
        type: form.type,
        icon: form.icon.trim() || "📁",
      };
      if (editingId !== null) {
        await categoryApi.update(editingId, payload);
      } else {
        await categoryApi.create(payload);
      }
      await loadCategories();
      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to save this category."));
    } finally {
      setSaving(false);
    }
  };

  // Delete category
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    setErrorMessage("");
    try {
      await categoryApi.remove(id);
      setCategories((prev) => prev.filter((category) => category.id !== id));
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to delete this category."));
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
              Categories
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Organize your income and expenses with custom categories.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Add Category
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Categories</p>
              <Tag size={22} className="text-violet-600" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {categories.length}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              All available categories
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Income Categories</p>
            <h2 className="mt-4 text-3xl font-bold text-emerald-600">
              {incomeCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Categories for money received
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Expense Categories</p>
            <h2 className="mt-4 text-3xl font-bold text-orange-600">
              {expenseCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Categories for money spent
            </p>
          </div>

        </section>

        {/* Category List */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Your Categories
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage your income and expense categories.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* Search */}
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
                <Search size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm outline-none sm:w-48"
                />
              </div>

              {/* Filter */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-violet-500"
              >
                <option value="all">All Categories</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>

            </div>
          </div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {loading && (
              <p className="col-span-full py-10 text-center text-sm text-gray-400">
                Loading categories...
              </p>
            )}

            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="group rounded-2xl border border-gray-100 p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">

                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${category.color}`}
                    >
                      {category.icon}
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {category.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        {category.transactions} transactions
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                      aria-label={`Edit ${category.name}`}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-violet-50 hover:text-violet-600"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(category.id, category.name)
                      }
                      aria-label={`Delete ${category.name}`}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      category.type === "income"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-orange-50 text-orange-600"
                    }`}
                  >
                    {category.type === "income" ? "Income" : "Expense"}
                  </span>
                </div>

              </div>
            ))}

            {!loading && filteredCategories.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <p className="font-medium text-gray-600">
                  No categories found.
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Try another search or filter.
                </p>
              </div>
            )}

          </div>

          <p className="mt-6 text-xs text-gray-400">
            Showing {filteredCategories.length} of {categories.length} categories
          </p>

        </section>

        {/* Add / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

              {/* Modal Header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId !== null ? "Edit Category" : "Add Category"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter your category details below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Category Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </p>
                )}

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Travel, Shopping, Salary"
                    required
                    maxLength={40}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category Type
                  </label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category Icon (Emoji)
                  </label>
                  <input
                    type="text"
                    name="icon"
                    value={form.icon}
                    onChange={handleChange}
                    placeholder="Enter an emoji, e.g. 🛒"
                    maxLength={8}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    You can copy and paste an emoji here.
                  </p>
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
                    {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Add Category"}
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

export default CategoriesPage;

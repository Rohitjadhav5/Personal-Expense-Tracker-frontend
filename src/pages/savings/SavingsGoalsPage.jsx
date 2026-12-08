
import { useEffect, useState } from "react";
import {
  Plus,
  Target,
  PiggyBank,
  Trophy,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Wallet,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { getApiError, savingsGoalApi } from "../../lib/api";
import { formatCurrency, getPreferredCurrency } from "../../lib/currency";

const goalColors = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-blue-500",
  "bg-orange-500",
  "bg-pink-500",
];

const formatDate = (date) => {
  if (!date) return "No deadline";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const initialForm = {
  name: "",
  description: "",
  target: "",
  deadline: "",
  icon: "🎯",
};

const SavingsGoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [showContributionModal, setShowContributionModal] =
    useState(false);
  const [contributionGoal, setContributionGoal] = useState(null);
  const [contributionAmount, setContributionAmount] = useState("");

  const loadGoals = async () => {
    try {
      const { data } = await savingsGoalApi.list();
      setGoals(data.data.map((goal, index) => ({
        ...goal,
        id: goal._id,
        target: Number(goal.targetAmount),
        saved: Number(goal.savedAmount),
        deadline: goal.deadline ? new Date(goal.deadline).toISOString().slice(0, 10) : "",
        color: goalColors[index % goalColors.length],
      })));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to load savings goals."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  // Summary calculations
  const totalTarget = goals.reduce(
    (total, goal) => total + goal.target,
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.saved,
    0
  );

  const remaining = Math.max(totalTarget - totalSaved, 0);

  const completedGoals = goals.filter(
    (goal) => goal.saved >= goal.target
  ).length;

  const overallProgress = totalTarget
    ? Math.min(Math.round((totalSaved / totalTarget) * 100), 100)
    : 0;

  // Open create goal modal
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  // Open edit goal modal
  const handleEdit = (goal) => {
    setEditingId(goal.id);

    setForm({
      name: goal.name,
      description: goal.description,
      target: String(goal.target),
      deadline: goal.deadline,
      icon: goal.icon,
    });

    setShowModal(true);
  };

  // Update form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create or update goal
  const handleSubmit = async (e) => {
    e.preventDefault();

    const targetAmount = Number(form.target);

    if (
      !form.name.trim() ||
      !Number.isFinite(targetAmount) ||
      targetAmount <= 0
    ) {
      alert("Please enter a valid goal name and target amount.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        targetAmount,
        deadline: form.deadline,
        icon: form.icon.trim() || "🎯",
      };
      if (editingId !== null) {
        await savingsGoalApi.update(editingId, payload);
      } else {
        await savingsGoalApi.create(payload);
      }
      await loadGoals();
      handleClose();
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to save this savings goal."));
    } finally {
      setSaving(false);
    }
  };

  // Delete goal
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    setErrorMessage("");
    try {
      await savingsGoalApi.remove(id);
      setGoals((prev) => prev.filter((goal) => goal.id !== id));
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to delete this savings goal."));
    }
  };

  // Open add money modal
  const handleOpenContribution = (goal) => {
    setContributionGoal(goal);
    setContributionAmount("");
    setShowContributionModal(true);
  };

  // Add money to a goal
  const handleAddContribution = async (e) => {
    e.preventDefault();

    const amount = Number(contributionAmount);

    if (
      !contributionGoal ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert("Please enter a valid contribution amount.");
      return;
    }

    const amountRemaining =
      contributionGoal.target - contributionGoal.saved;

    if (amount > amountRemaining) {
      alert(
        `You can add a maximum of ${formatCurrency(amountRemaining)} to reach this goal.`
      );
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      await savingsGoalApi.contribute(contributionGoal.id, amount);
      await loadGoals();
      handleCloseContribution();
    } catch (error) {
      setErrorMessage(getApiError(error, "Unable to add this contribution."));
    } finally {
      setSaving(false);
    }
  };

  // Close goal modal
  const handleClose = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
  };

  // Close contribution modal
  const handleCloseContribution = () => {
    setShowContributionModal(false);
    setContributionGoal(null);
    setContributionAmount("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {errorMessage && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Savings Goals
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Set financial goals and turn your dreams into achievements.
            </p>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Create New Goal
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Goals</p>
              <Target size={23} className="text-violet-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {goals.length}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              All savings goals
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Saved</p>
              <PiggyBank size={23} className="text-emerald-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-emerald-600">
              {formatCurrency(totalSaved)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Money saved so far
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Remaining Amount</p>
              <Target size={23} className="text-orange-500" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {formatCurrency(remaining)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Amount left to reach all goals
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Completed Goals</p>
              <Trophy size={23} className="text-yellow-500" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {completedGoals}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Successfully achieved
            </p>
          </div>

        </section>

        {/* Overall Progress */}
        <section className="rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-violet-100">
                Overall Savings Progress
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {overallProgress}%
              </h2>

              <p className="mt-2 text-sm text-violet-100">
                You've saved {formatCurrency(totalSaved)} of{" "}
                {formatCurrency(totalTarget)}
              </p>
            </div>

            <div className="rounded-2xl bg-white/15 p-4">
              <Trophy size={34} />
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </section>

        {/* Individual Goals */}
        <section>
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Your Savings Goals
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep track of every milestone.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {loading && (
              <p className="col-span-full py-10 text-center text-sm text-gray-400">
                Loading savings goals...
              </p>
            )}

            {goals.map((goal) => {
              const percentage = Math.min(
                Math.round((goal.saved / goal.target) * 100),
                100
              );

              const isCompleted = goal.saved >= goal.target;

              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >

                  {/* Goal Header */}
                  <div className="flex items-start justify-between gap-3">

                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
                        {goal.icon}
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          {goal.name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {goal.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(goal)}
                        aria-label={`Edit ${goal.name}`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-violet-50 hover:text-violet-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(goal.id, goal.name)}
                        aria-label={`Delete ${goal.name}`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                  </div>

                  {/* Amounts */}
                  <div className="mt-7 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-400">
                        Amount saved
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-gray-900">
                        {formatCurrency(goal.saved)}
                      </h3>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-400">
                        Target amount
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-700">
                        {formatCurrency(goal.target)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isCompleted ? "bg-emerald-500" : goal.color
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-violet-600">
                      {percentage}% completed
                    </span>

                    <span className="text-xs text-gray-400">
                      {formatCurrency(Math.max(goal.target - goal.saved, 0))} left
                    </span>
                  </div>

                  {/* Deadline */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <span className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={15} />
                      Target: {formatDate(goal.deadline)}
                    </span>

                    {isCompleted ? (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                        Completed
                      </span>
                    ) : (
                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600">
                        In Progress
                      </span>
                    )}
                  </div>

                  {/* Add Money Button */}
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => handleOpenContribution(goal)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-600 transition hover:bg-violet-100"
                    >
                      <Plus size={17} />
                      Add Money
                    </button>
                  )}

                </div>
              );
            })}

            {!loading && goals.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-gray-300 bg-white py-14 text-center">
                <Target size={36} className="mx-auto text-gray-300" />
                <p className="mt-3 font-semibold text-gray-700">
                  No savings goals yet
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Create your first goal to start saving.
                </p>
              </div>
            )}

          </div>
        </section>

        {/* Create / Edit Goal Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId !== null ? "Edit Goal" : "Create New Goal"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter your savings goal details.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close modal"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Goal Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. New Laptop"
                    required
                    maxLength={50}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="What are you saving for?"
                    maxLength={100}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Target Amount ({getPreferredCurrency()})
                  </label>
                  <input
                    type="number"
                    name="target"
                    value={form.target}
                    onChange={handleChange}
                    placeholder="e.g. 50000"
                    min="1"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Target Date
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    value={form.deadline}
                    onChange={handleChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Goal Icon (Emoji)
                  </label>
                  <input
                    type="text"
                    name="icon"
                    value={form.icon}
                    onChange={handleChange}
                    placeholder="e.g. 💻"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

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
                    className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Create Goal"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* Add Money Modal */}
        {showContributionModal && contributionGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Add Money
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Add savings to {contributionGoal.name}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseContribution}
                  aria-label="Close modal"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mb-5 rounded-xl bg-violet-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl">
                    {contributionGoal.icon}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {contributionGoal.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(contributionGoal.saved)} saved so far
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-between text-xs text-gray-500">
                  <span>Remaining to target</span>
                  <span className="font-semibold text-violet-700">
                    {formatCurrency(
                      contributionGoal.target - contributionGoal.saved
                    )}
                  </span>
                </div>
              </div>

              <form
                onSubmit={handleAddContribution}
                className="space-y-5"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Contribution Amount ({getPreferredCurrency()})
                  </label>

                  <input
                    type="number"
                    value={contributionAmount}
                    onChange={(e) =>
                      setContributionAmount(e.target.value)
                    }
                    placeholder="Enter amount"
                    min="0.01"
                    max={
                      contributionGoal.target -
                      contributionGoal.saved
                    }
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleCloseContribution}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    <Wallet size={17} />
                    {saving ? "Adding..." : "Add Savings"}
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

export default SavingsGoalsPage;

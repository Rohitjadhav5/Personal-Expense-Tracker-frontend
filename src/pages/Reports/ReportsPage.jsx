
import { useEffect, useState } from "react";
import {
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { getApiError, transactionApi } from "../../lib/api";
import { formatCurrency, getPreferredCurrency } from "../../lib/currency";

const ReportsPage = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("6");
  const [transactions, setTransactions] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    transactionApi.list()
      .then(({ data }) => setTransactions(data.data))
      .catch((error) => setErrorMessage(getApiError(error, "Unable to load report data.")));
  }, []);

  const now = new Date();
  const visibleData = Array.from({ length: Number(selectedPeriod) }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - Number(selectedPeriod) + index + 1, 1);
    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(item.date);
      return transactionDate.getFullYear() === date.getFullYear() &&
        transactionDate.getMonth() === date.getMonth();
    });
    return {
      month: date.toLocaleDateString("en-US", { month: "short" }),
      income: monthTransactions.filter((item) => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0),
      expense: monthTransactions.filter((item) => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0),
    };
  });

  const categoryColors = ["#8b5cf6", "#3b82f6", "#f97316", "#10b981", "#ec4899", "#06b6d4"];
  const categoryData = Object.values(transactions
    .filter((item) => {
      if (item.type !== "expense") return false;
      const date = new Date(item.date);
      const cutoff = new Date(now.getFullYear(), now.getMonth() - Number(selectedPeriod) + 1, 1);
      return date >= cutoff && date <= now;
    })
    .reduce((result, item) => {
      const name = item.categoryId?.name || "Uncategorized";
      result[name] = result[name] || { name, value: 0 };
      result[name].value += Number(item.amount);
      return result;
    }, {}))
    .sort((a, b) => b.value - a.value)
    .map((item, index) => ({ ...item, color: categoryColors[index % categoryColors.length] }));

  const totalIncome = visibleData.reduce(
    (total, item) => total + item.income,
    0
  );

  const totalExpense = visibleData.reduce(
    (total, item) => total + item.expense,
    0
  );

  const totalSavings = totalIncome - totalExpense;

  const totalCategoryExpense = categoryData.reduce(
    (total, item) => total + item.value,
    0
  );

  // Download CSV Financial Report
  const handleDownloadReport = () => {
    const currency = getPreferredCurrency();
    const reportRows = [
      ["MoneyMap - FINANCIAL REPORT"],
      [],
      ["Report Period", `Last ${selectedPeriod} Months`],
      [],
      ["FINANCIAL SUMMARY"],
      ["Metric", `Amount (${currency})`],
      ["Total Income", totalIncome],
      ["Total Expenses", totalExpense],
      ["Net Savings", totalSavings],
      [
        "Savings Rate",
        totalIncome
          ? `${Math.round((totalSavings / totalIncome) * 100)}%`
          : "0%",
      ],
      [],
      ["MONTHLY INCOME AND EXPENSES"],
      ["Month", `Income (${currency})`, `Expenses (${currency})`, `Savings (${currency})`],
      ...visibleData.map((item) => [
        item.month,
        item.income,
        item.expense,
        item.income - item.expense,
      ]),
      [],
      ["CATEGORY-Map EXPENSES"],
      ["Category", `Amount (${currency})`, "Percentage"],
      ...categoryData.map((item) => [
        item.name,
        item.value,
        totalCategoryExpense
          ? `${Math.round(
              (item.value / totalCategoryExpense) * 100
            )}%`
          : "0%",
      ]),
    ];

    // Convert data into CSV format
    const csvContent = reportRows
      .map((row) =>
        row
          .map((value) => {
            const safeValue = String(value ?? "").replace(/"/g, '""');
            return `"${safeValue}"`;
          })
          .join(",")
      )
      .join("\n");

    // Create downloadable CSV file
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `MoneyMap_Report_Last_${selectedPeriod}_Months.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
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
              Financial Reports
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Understand your financial performance and Moneying habits.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
          >
            <Download size={18} />
            Download Report
          </button>
        </section>

        {/* Period Filter */}
        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Report Period
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select a period to review your financial activity.
            </p>
          </div>

          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-violet-500"
          >
            <option value="3">Last 3 months</option>
            <option value="6">Last 6 months</option>
          </select>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Income</p>
              <TrendingUp className="text-emerald-600" size={23} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-emerald-600">
              {formatCurrency(totalIncome)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Income during selected period
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Expenses</p>
              <TrendingDown className="text-orange-600" size={23} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-orange-600">
              {formatCurrency(totalExpense)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Expenses during selected period
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Net Savings</p>
              <PiggyBank className="text-violet-600" size={23} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-violet-600">
              {formatCurrency(totalSavings)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Income minus expenses
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Savings Rate</p>
              <Wallet className="text-blue-600" size={23} />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {totalIncome
                ? `${Math.round((totalSavings / totalIncome) * 100)}%`
                : "0%"}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Percentage of income saved
            </p>
          </div>

        </section>

        {/* Income vs Expenses Chart */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-7">
            <h2 className="text-lg font-bold text-gray-900">
              Income vs Expenses
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Compare your monthly income and Moneying.
            </p>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={visibleData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  tickFormatter={(value) => formatCurrency(value)}
                />

                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                  }}
                />

                <Legend />

                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#8b5cf6"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="#f97316"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Expense Breakdown
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Distribution of expenses by category.
            </p>

            <div className="mt-5 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {categoryData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              {categoryData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">
                      {item.name}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">
                      {formatCurrency(item.value)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {totalCategoryExpense
                        ? Math.round((item.value / totalCategoryExpense) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Financial Summary
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Overview of your selected reporting period.
            </p>

            <div className="mt-7 space-y-6">

              <div>
                <p className="text-sm text-gray-500">Total money received</p>
                <h3 className="mt-1 text-2xl font-bold text-emerald-600">
                  {formatCurrency(totalIncome)}
                </h3>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-500">Total money spent</p>
                <h3 className="mt-1 text-2xl font-bold text-orange-600">
                  {formatCurrency(totalExpense)}
                </h3>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <p className="text-sm text-gray-500">Net savings</p>
                <h3 className="mt-1 text-2xl font-bold text-violet-600">
                  {formatCurrency(totalSavings)}
                </h3>
              </div>

              <div className="rounded-xl bg-violet-50 p-5">
                <p className="text-sm font-semibold text-violet-800">
                  Savings Performance
                </p>
                <p className="mt-2 text-sm leading-relaxed text-violet-700">
                  You saved {formatCurrency(totalSavings)}, which is{" "}
                  {totalIncome
                    ? `${Math.round((totalSavings / totalIncome) * 100)}%`
                    : "0%"}{" "}
                  of your total income during this period.
                </p>
              </div>

            </div>
          </div>

        </section>

      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { getApiError, transactionApi } from "../../lib/api";
import { formatCurrency } from "../../lib/currency";
const getCategoryName = (transaction) => transaction.categoryId?.name || "Uncategorized";
const getDescription = (transaction) => transaction.description || getCategoryName(transaction);

const DashboardOverview = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [chartPeriod, setChartPeriod] = useState(6);

  useEffect(() => {
    transactionApi.list()
      .then(({ data }) => setTransactions(data.data))
      .catch((error) => setErrorMessage(getApiError(error, "Unable to load your dashboard data.")));
  }, []);

  const now = new Date();
  const thisMonth = transactions.filter((item) => {
    const date = new Date(item.date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = transactions.filter((item) => {
    const date = new Date(item.date);
    return date.getMonth() === lastMonthDate.getMonth() && date.getFullYear() === lastMonthDate.getFullYear();
  });
  const sum = (items, type) => items
    .filter((item) => item.type === type)
    .reduce((total, item) => total + Number(item.amount), 0);
  const income = sum(transactions, "income");
  const expenses = sum(transactions, "expense");
  const monthlyIncome = sum(thisMonth, "income");
  const monthlyExpenses = sum(thisMonth, "expense");
  const previousIncome = sum(lastMonth, "income");
  const previousExpenses = sum(lastMonth, "expense");
  const change = (current, previous) => previous
    ? `${current >= previous ? "+" : "-"}${Math.abs(Math.round(((current - previous) / previous) * 100))}%`
    : current ? "New" : "0%";
  const summaryCards = [
    { title: "Total Balance", amount: formatCurrency(income - expenses), change: change(income - expenses, previousIncome - previousExpenses), description: "all time", icon: Wallet, positive: income >= expenses, trendUp: income - expenses >= previousIncome - previousExpenses, gradient: "from-violet-500 to-indigo-600" },
    { title: "Total Income", amount: formatCurrency(monthlyIncome), change: change(monthlyIncome, previousIncome), description: "vs. last month", icon: TrendingUp, positive: monthlyIncome >= previousIncome, trendUp: monthlyIncome >= previousIncome, gradient: "from-emerald-500 to-teal-600" },
    { title: "Total Expenses", amount: formatCurrency(monthlyExpenses), change: change(monthlyExpenses, previousExpenses), description: "vs. last month", icon: TrendingDown, positive: monthlyExpenses <= previousExpenses, trendUp: monthlyExpenses >= previousExpenses, gradient: "from-orange-500 to-pink-600" },
    { title: "Total Savings", amount: formatCurrency(monthlyIncome - monthlyExpenses), change: change(monthlyIncome - monthlyExpenses, previousIncome - previousExpenses), description: "this month", icon: PiggyBank, positive: monthlyIncome - monthlyExpenses >= previousIncome - previousExpenses, trendUp: monthlyIncome - monthlyExpenses >= previousIncome - previousExpenses, gradient: "from-blue-500 to-cyan-600" },
  ];
  const chartData = Array.from({ length: chartPeriod }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - chartPeriod + index + 1, 1);
    const entries = transactions.filter((item) => {
      const transactionDate = new Date(item.date);
      return transactionDate.getFullYear() === date.getFullYear() && transactionDate.getMonth() === date.getMonth();
    });
    return {
      month: date.toLocaleDateString("en-US", { month: "short" }),
      income: sum(entries, "income"),
      expense: sum(entries, "expense"),
    };
  });
  const categoryMoneying = Object.values(thisMonth
    .filter((item) => item.type === "expense")
    .reduce((result, item) => {
      const name = getCategoryName(item);
      result[name] = result[name] || { name, amount: 0 };
      result[name].amount += Number(item.amount);
      return result;
    }, {}))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 4);
  const totalCategoryMoneying = categoryMoneying.reduce((total, item) => total + item.amount, 0);
  const categoryColors = ["bg-violet-500", "bg-blue-500", "bg-orange-500", "bg-emerald-500"];
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {errorMessage && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Here's what's happening with your finances today.
            </p>
          </div>

          <button onClick={() => navigate("/transactions")} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700">
            <Plus size={18} />
            Add Transaction
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            const TrendIcon = card.trendUp ? ArrowUpRight : ArrowDownRight;

            return (
              <div
                key={card.title}
                className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <div className={`rounded-xl bg-gradient-to-br ${card.gradient} p-3 text-white shadow-md`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="mt-5 text-2xl font-bold tracking-tight text-gray-900">
                  {card.amount}
                </h2>

                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className={`flex items-center gap-1 font-semibold ${card.positive ? "text-emerald-600" : "text-red-600"}`}>
                    <TrendIcon size={15} />
                    {card.change}
                  </span>

                  <span className="text-gray-400">
                    {card.description}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Chart and Moneying Overview */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Income Expense Chart */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Income vs Expenses
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your financial activity over time
                </p>
              </div>

              <select
                value={chartPeriod}
                onChange={(event) => setChartPeriod(Number(event.target.value))}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none focus:border-violet-500"
              >
                <option value={6}>Last 6 months</option>
                <option value={12}>Last 12 months</option>
              </select>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />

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

                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fill="url(#incomeGradient)"
                  />

                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#f97316"
                    strokeWidth={3}
                    fill="url(#expenseGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-5 flex flex-wrap gap-6 text-sm">
              <span className="flex items-center gap-2 text-gray-600">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                Income
              </span>

              <span className="flex items-center gap-2 text-gray-600">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                Expenses
              </span>
            </div>
          </div>

          {/* Moneying Overview */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Moneying Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              This month's Moneying
            </p>

            <div className="mt-8">
              <p className="text-sm text-gray-500">Total spent</p>
              <h3 className="mt-1 text-3xl font-bold text-gray-900">
                {formatCurrency(monthlyExpenses)}
              </h3>
            </div>

            <div className="mt-7 space-y-5">
              {categoryMoneying.map((item, index) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-semibold text-gray-800">{formatCurrency(item.amount)}</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${categoryColors[index]}`}
                      style={{ width: `${totalCategoryMoneying ? (item.amount / totalCategoryMoneying) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
              {categoryMoneying.length === 0 && (
                <p className="text-sm text-gray-400">No expenses recorded this month.</p>
              )}
            </div>
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recent Transactions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest financial activities
              </p>
            </div>

            <button onClick={() => navigate("/transactions")} className="text-sm font-semibold text-violet-600 hover:text-violet-700">
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                  <th className="pb-4 font-medium">Transaction</th>
                  <th className="pb-4 font-medium">Category</th>
                  <th className="pb-4 font-medium">Date</th>
                  <th className="pb-4 text-right font-medium">Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-gray-50 last:border-0">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-lg">
                          {transaction.categoryId?.icon || (transaction.type === "income" ? "💰" : "📁")}
                        </div>

                        <span className="text-sm font-semibold text-gray-800">
                          {getDescription(transaction)}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 text-sm text-gray-500">
                      {getCategoryName(transaction)}
                    </td>

                    <td className="py-4 text-sm text-gray-500">
                      {new Date(transaction.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>

                    <td className={`py-4 text-right text-sm font-bold ${
                      transaction.type === "income"
                        ? "text-emerald-600"
                        : "text-gray-800"
                    }`}>
                      {transaction.type === "income" ? "+" : "-"}{formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                ))}
                {recentTransactions.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-sm text-gray-400">
                      No transactions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
};

export default DashboardOverview;

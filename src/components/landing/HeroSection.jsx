
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const HeroSection = () => {
  return (
    <section
      id="home"
      className="relative overflow-hidden px-6 py-20 lg:px-10 lg:py-28"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/20 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px]" />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={15} />
            Your personal finance companion
          </div>

          {/* Heading */}
          <h1 className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            Take control of
            <span className="block bg-gradient-to-r from-violet-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              your money.
            </span>
            Build your future.
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 sm:text-lg">
            Manage your expenses, track your budgets and understand your
            Moneying habits with MoneyMap. Make every rupee count.
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/register"
              className="rounded-full bg-violet-600 px-8 py-4 font-semibold text-white shadow-xl shadow-violet-600/25 transition hover:-translate-y-1 hover:bg-violet-500"
            >
              Get Started
              <ArrowRight className="ml-2 inline" size={18} />
            </a>

            <a
              href="#features"
              className="rounded-full border border-white/15 bg-white/5 px-8 py-4 font-semibold text-white transition hover:border-violet-400/50 hover:bg-white/10"
            >
              Explore Features
            </a>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap gap-7 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-violet-400" />
              Secure by design
            </div>

            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-violet-400" />
              Easy to manage
            </div>
          </div>
        </motion.div>

        {/* Right Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, x: 50, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative mx-auto w-full max-w-xl"
        >
          {/* Glow behind dashboard */}
          <div className="absolute inset-10 rounded-full bg-violet-600/20 blur-[100px]" />

          {/* Main Dashboard Card */}
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative rounded-3xl border border-white/10 bg-[#151a30]/90 p-6 shadow-2xl shadow-violet-950/40 backdrop-blur-xl sm:p-8"
          >
            {/* Balance */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total balance</p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                  ₹84,250.00
                </h2>
              </div>

              <div className="rounded-2xl bg-violet-500/15 p-4 text-violet-300">
                <Wallet size={27} />
              </div>
            </div>

            {/* Income and Expense */}
            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/5 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <TrendingUp size={17} className="text-emerald-400" />
                  Income
                </div>

                <p className="mt-3 text-xl font-bold">₹65,000</p>
                <p className="mt-1 text-xs text-emerald-400">+12.8%</p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <TrendingDown size={17} className="text-rose-400" />
                  Expenses
                </div>

                <p className="mt-3 text-xl font-bold">₹28,750</p>
                <p className="mt-1 text-xs text-rose-400">-4.2%</p>
              </div>
            </div>

            {/* Moneying Chart */}
            <div className="mt-7 rounded-2xl border border-white/5 bg-white/[0.04] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Moneying overview</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Your weekly activity
                  </p>
                </div>

                <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
                  This week
                </span>
              </div>

              <div className="mt-6 flex h-32 items-end justify-between gap-3">
                {[45, 70, 52, 90, 62, 78, 55].map((height, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.5 + index * 0.1,
                    }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-violet-700 to-violet-400"
                  />
                ))}
              </div>

              <div className="mt-3 flex justify-between text-xs text-gray-500">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day) => (
                    <span key={day}>{day}</span>
                  )
                )}
              </div>
            </div>

            {/* Progress Message */}
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.06] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
                  <TrendingUp size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">Great progress!</p>
                  <p className="text-xs text-gray-400">
                    You're managing your money.
                  </p>
                </div>
              </div>

              <ArrowUpRight className="text-emerald-400" />
            </div>
          </motion.div>

          {/* Floating Savings Card */}
          <motion.div
            animate={{ y: [0, 12, 0], rotate: [0, 2, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-3 top-16 hidden rounded-2xl border border-white/10 bg-[#202641]/95 p-4 shadow-2xl sm:block lg:-right-12"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/20 p-3 text-blue-300">
                <Target size={20} />
              </div>

              <div>
                <p className="text-xs text-gray-400">Monthly savings</p>
                <p className="font-bold">₹12,500</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;

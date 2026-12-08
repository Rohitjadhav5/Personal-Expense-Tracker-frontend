
import { motion } from "motion/react";

import {
  Wallet,
  ChartPie,
  Target,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    icon: Wallet,
    number: "01",
    title: "Smart Expense Tracking",
    description:
      "Track your income and expenses in one place. Know exactly where your money goes and stay in control of every transaction.",
  },
  {
    icon: ChartPie,
    number: "02",
    title: "Visual Financial Analytics",
    description:
      "Turn your financial activity into meaningful charts and reports. Understand your Moneying habits at a glance.",
  },
  {
    icon: Target,
    number: "03",
    title: "Intelligent Budget Planning",
    description:
      "Create monthly budgets, monitor your expenses and work towards your financial goals with confidence.",
  },
  {
    icon: Sparkles,
    number: "04",
    title: "Smart Moneying Insights",
    description:
      "Discover Moneying patterns, identify unnecessary expenses and find opportunities to improve your savings.",
  },
];

const FeaturesSection = () => {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-t border-white/10 bg-[#0b0e1d] px-6 py-24 lg:px-10"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-700/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300">
            <Sparkles size={15} />
            Powerful Features
          </div>

          <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Everything you need to
            <span className="block bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              manage your money.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-gray-400">
            Take control of your financial life with tools designed to make
            expense tracking, budgeting and financial planning easier.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.number}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.12,
                }}
                whileHover={{ y: -8 }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#171b32] to-[#101426] p-7 transition-all duration-300 hover:border-violet-400/40 hover:shadow-xl hover:shadow-violet-950/20"
              >
                {/* Hover glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/0 blur-[70px] transition-all duration-500 group-hover:bg-violet-500/20" />

                <div className="relative z-10">
                  {/* Number */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold tracking-widest text-gray-600">
                      {feature.number}
                    </span>

                    <ArrowUpRight
                      size={19}
                      className="text-gray-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-400"
                    />
                  </div>

                  {/* Icon */}
                  <div className="mt-8 inline-flex rounded-2xl border border-violet-400/10 bg-violet-500/10 p-4 text-violet-300 transition duration-300 group-hover:scale-110 group-hover:bg-violet-500/20">
                    <Icon size={27} strokeWidth={1.8} />
                  </div>

                  {/* Content */}
                  <h3 className="mt-7 text-xl font-semibold leading-snug text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default FeaturesSection;

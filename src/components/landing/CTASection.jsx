
import { motion } from "motion/react";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const CTASection = () => {
  return (
    <section
      id="about"
      className="relative overflow-hidden px-6 py-24 lg:px-10"
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-[#211747] via-[#17152e] to-[#101c38] px-7 py-16 text-center shadow-2xl shadow-violet-950/20 sm:px-14 sm:py-20"
        >
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/5" />

          <div className="relative z-10">

            {/* Icon */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-300 shadow-lg shadow-violet-900/30">
              <Sparkles size={30} />
            </div>

            {/* Heading */}
            <h2 className="mx-auto mt-8 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Your financial future
              <span className="block bg-gradient-to-r from-violet-300 to-blue-300 bg-clip-text text-transparent">
                starts today.
              </span>
            </h2>

            {/* Description */}
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-300">
              Stop guessing where your money goes. Start tracking your
              expenses, setting budgets and building smarter financial habits
              with MoneyMap.
            </p>

            {/* CTA Button */}
            <motion.a
              href="/register"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="mt-9 inline-flex items-center rounded-full bg-white px-8 py-4 font-semibold text-[#17152e] shadow-xl shadow-black/20 transition hover:bg-violet-100"
            >
              Create Your Free Account
              <ArrowRight className="ml-2" size={19} />
            </motion.a>

            {/* Trust indicators */}
            <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-violet-300" />
                Secure account
              </div>

              <div className="flex items-center gap-2">
                <TrendingUp size={17} className="text-violet-300" />
                Smarter Moneying
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;

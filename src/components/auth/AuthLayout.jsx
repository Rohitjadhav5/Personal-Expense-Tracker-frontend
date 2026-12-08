
import { Link } from "react-router-dom";
import { Wallet, ShieldCheck, Sparkles } from "lucide-react";

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#080b18] text-white">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />

      {/* Left Side - Branding */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-violet-950 via-[#11152b] to-[#080b18] p-10 xl:p-12 lg:flex">

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-3 shadow-lg shadow-violet-600/20">
            <Wallet size={25} />
          </div>

          <span className="text-2xl font-bold">
            Money<span className="text-violet-400">Map</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={15} />
            Smarter money management
          </div>

          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
            Take control of your money.
            <span className="text-violet-400">
              {" "}Build better habits.
            </span>
          </h1>

          <p className="mt-6 text-base leading-relaxed text-gray-400 xl:text-lg">
            Track your expenses, manage your budget, and make smarter
            financial decisions with MoneyMap.
          </p>

          <div className="mt-10 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-gray-300 backdrop-blur-sm">
            <ShieldCheck className="shrink-0 text-violet-400" size={22} />
            <span>Your financial data stays secure.</span>
          </div>
        </div>

        <p className="relative z-10 text-sm text-gray-500">
          © {new Date().getFullYear()} MoneyMap. All rights reserved.
        </p>

        {/* Decorative Circle */}
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full border border-violet-400/10" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full border border-violet-400/10" />
      </div>

      {/* Right Side - Form */}
      <div className="relative z-10 flex min-h-screen flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-12">
        <div className="w-full max-w-md">

          {/* Mobile Branding */}
          <Link to="/" className="mb-10 flex items-center gap-2 lg:hidden">
            <Wallet className="text-violet-400" size={26} />

            <span className="text-xl font-bold">
              Money<span className="text-violet-400">Map</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold sm:text-3xl">
              {title}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              {subtitle}
            </p>
          </div>

          {/* Form Content */}
          {children}

        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

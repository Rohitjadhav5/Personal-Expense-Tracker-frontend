
import {
    Wallet,
    ArrowUpRight
} from "lucide-react";

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-[#080b18] px-6 pt-16 pb-8 lg:px-10">

            <div className="mx-auto max-w-7xl">

                {/* Footer Main Content */}
                <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Brand */}
                    <div>
                        <a href="/" className="flex items-center gap-2">
                            <div className="rounded-xl bg-violet-600 p-2">
                                <Wallet size={21} className="text-white" />
                            </div>

                            <span className="text-2xl font-bold text-white">
                                Money<span className="text-violet-400">Map</span>
                            </span>
                        </a>

                        <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
                            Take control of your finances, build better Moneying habits
                            and create a smarter financial future with MoneyMap.
                        </p>

                        {/* Social Icons */}
                        <div className="mt-6 flex gap-3">
                            <a
                                href="#"
                                aria-label="LinkedIn"
                                className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm font-semibold text-gray-400 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-300"
                            >
                                in
                            </a>

                            <a
                                href="#"
                                aria-label="Instagram"
                                className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm font-semibold text-gray-400 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-300"
                            >
                                IG
                            </a>
                        </div>
                    </div>

                    {/* Product Links */}
                    <div>
                        <h3 className="font-semibold text-white">Product</h3>

                        <ul className="mt-6 space-y-4 text-sm text-gray-400">
                            <li>
                                <a href="#features" className="transition hover:text-violet-400">
                                    Features
                                </a>
                            </li>
                            <li>
                                <a href="#about" className="transition hover:text-violet-400">
                                    Get Started
                                </a>
                            </li>
                            <li>
                                <a href="/dashboard" className="transition hover:text-violet-400">
                                    Dashboard
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Account Links */}
                    <div>
                        <h3 className="font-semibold text-white">Account</h3>

                        <ul className="mt-6 space-y-4 text-sm text-gray-400">
                            <li>
                                <a href="/login" className="transition hover:text-violet-400">
                                    Login
                                </a>
                            </li>
                            <li>
                                <a href="/register" className="transition hover:text-violet-400">
                                    Create Account
                                </a>
                            </li>
                            <li>
                                <a href="/profile" className="transition hover:text-violet-400">
                                    Profile
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold text-white">Explore MoneyMap</h3>

                        <p className="mt-6 text-sm leading-7 text-gray-400">
                            Start managing your money more effectively with simple
                            financial tools.
                        </p>

                        <a
                            href="/register"
                            className="mt-5 inline-flex items-center gap-2 font-semibold text-violet-400 transition hover:text-violet-300"
                        >
                            Join MoneyMap
                            <ArrowUpRight size={17} />
                        </a>
                    </div>

                </div>

                {/* Divider */}
                <div className="my-12 border-t border-white/10" />

                {/* Bottom Footer */}
                <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
                    <p className="text-sm text-gray-500">
                        © {new Date().getFullYear()} MoneyMap. All rights reserved.
                    </p>

                    <p className="text-sm text-gray-500">
                        Take control. Money Maply.
                    </p>
                </div>

            </div>
        </footer>
    );
};

export default Footer;

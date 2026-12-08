import { useState } from "react";
import { Menu, X, Wallet } from "lucide-react";

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="relative z-50 border-b border-white/10 bg-[#080b18]">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                {/* Logo */}

                <a href="/" className="flex items-center gap-2">
                    <div className="rounded-xl bg-violet-600 p-2">
                        <Wallet size={22} className="text-white" />
                    </div>

                    <span className="text-2xl font-bold text-white">
                        Money<span className="text-violet-400">Map</span>
                    </span>
                </a>

                {/* Desktop Navigation */}

                <div className="hidden items-center gap-8 md:flex">
                    <a href="#home" className="text-sm text-gray-300 transition hover:text-violet-400">Home</a>
                    <a href="#features" className="text-sm text-gray-300 transition hover:text-violet-400">Features</a>
                    <a href="#about" className="text-sm text-gray-300 transition hover:text-violet-400">About</a>
                </div>

                {/* DEsktop Buttons */}

                <div className="hidden items-center gap-5 md:flex">
                    <a href="/login" className="text-sm font-medium text-gray-300 transition hover:text-white">Login</a>
                    <a href="/register" className="rounded-full border-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 ">Get Started</a>
                </div>

                {/* Mobile Menu Button */}

                <button 
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-white md:hidden"
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}>
                    {menuOpen ? <X size={25}/> : <Menu size={25}/>}
                </button>
            </div>

            {/* Mobile Navigation */}

            {menuOpen && (
                <div className="flex flex-col gap-5 border-t border-white/10 bg-[#0d1224] px-6 py-6 md:hidden">
                    <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
                    <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                    <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                    <a href="/login" onClick={() => setMenuOpen(false)}>Login</a>
                    <a href="/register" onClick={() => setMenuOpen(false)} className="font-semibold text-violet-400">Get Started</a>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
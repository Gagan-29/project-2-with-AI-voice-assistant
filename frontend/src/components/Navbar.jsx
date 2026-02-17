import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
    const { auth, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors duration-300">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white font-bold shadow-md shadow-amber-500/20">
                        H
                    </div>
                    <span className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight transition-colors">HealthPlus</span>
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors">
                    <Link to="/" className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors">Home</Link>
                    <Link to="/services" className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors">Services</Link>
                    <Link to="/doctors" className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors">Doctors</Link>
                    <Link to="/contact" className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors">Contact</Link>
                </div>

                {/* Right Side: Theme Toggle & Auth */}
                <div className="flex items-center gap-4">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
                        title={`Current theme: ${theme}`}
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                    {/* Debug: Show theme value */}
                    <span className="hidden text-xs text-red-500 font-mono border border-red-500 p-1">{theme}</span>

                    {auth ? (
                        <div className="flex items-center gap-4">
                            <span className="hidden md:block text-sm text-slate-600 dark:text-slate-300">
                                Hi, <span className="font-semibold text-slate-900 dark:text-slate-100">{auth.name}</span>
                            </span>
                            <button
                                onClick={handleLogout}
                                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-white/10 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/20 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-amber-500/20 hover:bg-amber-600 transition-all"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

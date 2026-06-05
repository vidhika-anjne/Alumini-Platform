import { Link } from 'react-router-dom';
import { useState } from 'react';
import SearchField from './SearchField';
import XPModal from './XPModal';
import logo from '../images/White-Logos-for-Acropolis.png';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ toggleMobileMenu }) {
  const { token, user } = useAuth();
  const { theme, toggle } = useTheme();
  const [isXPModalOpen, setIsXPModalOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex w-full max-w-7xl items-center px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo on the left */}
        <div className="flex flex-shrink-0 items-center">
          <Link to="/feed" className="inline-flex gap-2">
            {/* <img src={logo} alt="Company Logo" className="h-8 object-contain" /> */}
          </Link>
        </div>

        {/* Search Field in the center */}
        <div className="flex flex-1 justify-center px-4">
          <div className="w-full max-w-sm">
            <SearchField />
          </div>
        </div>

        {/* Right side: theme toggle + auth links or mobile menu toggle */}
        <div className="flex flex-shrink-0 items-center gap-2">
          {token && (
            <button
              onClick={() => setIsXPModalOpen(true)}
              className="mr-2 hidden items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 dark:border-emerald-900/50 dark:bg-emerald-900/20 md:flex hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors shadow-sm cursor-pointer group"
            >
              <div className="flex items-center gap-2 border-r border-emerald-200 pr-2 dark:border-emerald-800">
                <span className="text-sm group-hover:scale-110 transition-transform">🔥</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{user?.streak || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">XP</span>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-emerald-200 dark:bg-emerald-900/40">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${Math.min((user?.xp || 0) / 5, 100)}%` }} // Adjusted scaling
                  />
                </div>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{user?.xp || 0}</span>
              </div>
            </button>
          )}

          {/* Dark / Light mode toggle */}
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 p-2 text-lg text-slate-600 shadow-sm transition hover:border-emerald-500 hover:text-emerald-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
          >
            {theme === 'dark' ? '🌞' : '🌙'}
          </button>

          {token ? (
            <button
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 p-2 text-xl text-slate-600 shadow-sm transition hover:border-emerald-500 hover:text-emerald-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 md:hidden"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation"
            >
              ☰
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                Join
              </Link>
            </div>
          )}
        </div>
      </div>
      
      {/* XP Modal */}
      <XPModal 
        isOpen={isXPModalOpen} 
        onClose={() => setIsXPModalOpen(false)} 
      />
    </header>
  );
}


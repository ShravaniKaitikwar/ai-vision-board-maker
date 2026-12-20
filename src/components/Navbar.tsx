import React from 'react';
import {
  CheckSquare,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { useApp, type AppView } from '../context/AppContext';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const { theme, toggleTheme, user, setAuthModalOpen, logout } = useApp();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems: Array<{ id: AppView; label: string; icon: React.ReactNode }> = [
    { id: 'landing', label: 'Home', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'dashboard', label: 'My Studio', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'templates', label: 'Templates', icon: <Wand2 className="w-4 h-4" /> },
    { id: 'goals', label: 'Goal Tracker', icon: <CheckSquare className="w-4 h-4" /> },
  ];

  const handleNav = (id: AppView) => {
    setMobileOpen(false);
    if ((id === 'dashboard' || id === 'goals') && !user) {
      setAuthModalOpen(true);
      return;
    }
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/70 dark:border-white/10 bg-cream-50/85 dark:bg-espresso-950/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 group text-left"
        >
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blush-200 via-lavender-200 to-cream-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-espresso-900" />
          </div>
          <div>
            <span className="font-serif text-lg font-semibold tracking-tight text-espresso-900 dark:text-cream-50 block leading-none">
              Lumina
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-espresso-700/70 dark:text-cream-200/60">
              Vision Studio
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-cream-100/80 dark:bg-white/5 p-1 rounded-full border border-cream-300/60 dark:border-white/10">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  active
                    ? 'bg-white dark:bg-espresso-800 text-espresso-900 dark:text-cream-50 shadow-sm'
                    : 'text-espresso-700 dark:text-cream-200/75 hover:text-espresso-900 dark:hover:text-cream-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full border border-cream-300/80 dark:border-white/15 bg-white/80 dark:bg-white/5 flex items-center justify-center text-espresso-800 dark:text-cream-100 hover:scale-105 transition-all"
            title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full border border-cream-300/80 dark:border-white/15 bg-white/80 dark:bg-white/5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-espresso-900 dark:text-cream-100 max-w-[110px] truncate">
                {user.name}
              </span>
              <button
                onClick={logout}
                className="p-1 text-espresso-700/70 dark:text-cream-200/60 hover:text-blush-400 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-medium hover:opacity-90 transition-opacity shadow-sm"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden w-9 h-9 rounded-full border border-cream-300/80 dark:border-white/15 bg-white/80 dark:bg-white/5 flex items-center justify-center"
            aria-label="Open navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-cream-300/60 dark:border-white/10 bg-cream-50 dark:bg-espresso-950 px-4 py-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium ${
                activeView === item.id
                  ? 'bg-blush-100 dark:bg-white/10 text-espresso-900 dark:text-cream-50'
                  : 'text-espresso-700 dark:text-cream-200/80'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <div className="pt-2 border-t border-cream-200 dark:border-white/10">
            {user ? (
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-sm font-medium">{user.name}</span>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-xs text-blush-400 font-medium"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-medium"
              >
                Sign In / Create Studio Account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sun,
  Moon,
  Bell,
  Menu,
  X,
  LogOut,
  User,
  HelpCircle,
  Phone,
  MessageCircle,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const primaryNav = [
  { to: '/', label: 'Home', end: true },
  { to: '/quizzes', label: 'Quizzes' },
  { to: '/typing', label: 'Typing Lab' },
  { to: '/results', label: 'Results' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/materials', label: 'Study Notes' },
  { to: '/announcements', label: 'Notices' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  function handleLogout() {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      {/* Modern Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-md shadow-indigo-500/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                Dhakshita Computer Center
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Learn • Practice • Excel
              </p>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {primaryNav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <NavLink
              to="/notifications"
              title="Notifications"
              className={({ isActive }) =>
                `inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition ${
                  isActive
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Bell className="h-4 w-4" />
            </NavLink>

            {/* Profile Dropdown */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1.5 pr-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {(user?.fullName || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate text-xs font-semibold text-slate-800">
                  {user?.fullName || 'Student'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-slate-900">{user?.fullName}</p>
                      <p className="text-xs text-slate-500">{user?.mobile}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <User className="h-4 w-4" /> My Profile
                    </Link>
                    <Link
                      to="/support"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <HelpCircle className="h-4 w-4" /> Help & Support
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col space-y-1">
              {primaryNav.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Profile
              </NavLink>
              <NavLink
                to="/support"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Help & Support
              </NavLink>
              <button
                onClick={handleLogout}
                className="mt-2 flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-left text-sm font-semibold text-rose-700"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Centered Website Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>

      {/* Modern Website Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <p className="font-bold text-slate-900">Dhakshita Computer Center</p>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                Complete student learning platform for Computer Fundamentals, MS Office, Online Mock
                Quizzes, and Bilingual (English & Hindi) Typing Practice.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Quick Links
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-slate-600">
                <Link to="/quizzes" className="hover:text-brand-600">Online Quizzes</Link>
                <Link to="/typing" className="hover:text-brand-600">Typing Practice</Link>
                <Link to="/materials" className="hover:text-brand-600">Study Materials</Link>
                <Link to="/leaderboard" className="hover:text-brand-600">Leaderboard</Link>
                <Link to="/results" className="hover:text-brand-600">My Results</Link>
                <Link to="/support" className="hover:text-brand-600">Help & Support</Link>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Student Support
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href="tel:+919999999999"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Phone className="h-3.5 w-3.5 text-brand-600" /> Call Center
                </a>
                <a
                  href="https://wa.me/919999999999"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Help
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Dhakshita Computer Center. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

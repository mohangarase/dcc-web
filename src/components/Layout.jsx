import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { studentApi } from '../api/studentApi';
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
  { to: '/portal', label: 'Dashboard', end: true },
  { to: '/my-course', label: 'My Course' },
  { to: '/live-classroom', label: 'Live Class' },
  { to: '/quizzes', label: 'Quizzes' },
  { to: '/typing', label: 'Typing' },
  { to: '/videos', label: 'Videos' },
  { to: '/materials', label: 'Notes' },
];

const moreNav = [
  { to: '/results', label: 'Quiz Results' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/announcements', label: 'Notices & Announcements' },
  { to: '/courses', label: 'All Courses (CPCT / DCA / PGDCA)' },
  { to: '/batches', label: 'Available Batches' },
  { to: '/admission', label: 'Online Admission Form' },
  { to: '/about', label: 'About Institute' },
  { to: '/support', label: 'Help & Support' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);
  const profileMenuRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [contact, setContact] = useState({
    callNumber: '+919999999999',
    whatsappNumber: '919999999999',
  });

  useEffect(() => {
    setMoreMenuOpen(false);
    setProfileMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handlePointerDown(e) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        setProfileMenuOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    studentApi
      .getSettings()
      .then((data) => {
        if (data) {
          setContact({
            callNumber: data.callNumber || '+919999999999',
            whatsappNumber: data.whatsappNumber || '919999999999',
          });
        }
      })
      .catch(() => {});
  }, []);

  function handleLogout() {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Modern Glass Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/portal" className="flex items-center gap-3 shrink-0 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-brand-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25 transition group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base whitespace-nowrap">
                Dhakshita Computer Center
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Student Learning Portal
              </p>
            </div>
          </Link>

          {/* Centered Single-Line Portal Nav Links */}
          <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/70 p-1 dark:border-slate-800 dark:bg-slate-900/80 lg:flex">
            {primaryNav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  moreMenuOpen || moreNav.some((item) => location.pathname === item.to)
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                More <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <div className="animate-scale-pop absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  {moreNav.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreMenuOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <NavLink
              to="/notifications"
              title="Notifications"
              className={({ isActive }) =>
                `inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  isActive
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`
              }
            >
              <Bell className="h-4 w-4" />
            </NavLink>

            <div className="relative hidden sm:block" ref={profileMenuRef}>
              <button
                type="button"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 text-xs font-bold text-white">
                  {(user?.fullName || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {user?.fullName || 'Student'}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileMenuOpen && (
                <div className="animate-scale-pop absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {user?.fullName}
                      </p>
                      <p className="text-xs text-slate-500">{user?.mobile}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <User className="h-4 w-4" /> My Profile
                    </Link>
                    <Link
                      to="/support"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <HelpCircle className="h-4 w-4" /> Help &amp; Support
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
              )}
            </div>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="animate-fade-up border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
            <div className="flex flex-col space-y-1">
              {primaryNav.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              {moreNav.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                My Profile
              </NavLink>
              <NavLink
                to="/support"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Help &amp; Support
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

      {/* Main Page Canvas */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>

      {/* Clean Website Footer */}
      <footer className="border-t border-slate-200/80 bg-white/70 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Dhakshita Computer Center
              </p>
              <p className="text-xs text-slate-500">
                © {new Date().getFullYear()} All rights reserved.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <Link to="/quizzes" className="hover:text-brand-600">Quizzes</Link>
            <Link to="/typing" className="hover:text-brand-600">Typing Lab</Link>
            <Link to="/materials" className="hover:text-brand-600">Study Notes</Link>
            <Link to="/videos" className="hover:text-brand-600">Videos</Link>
            <Link to="/leaderboard" className="hover:text-brand-600">Leaderboard</Link>
            <Link to="/about" className="hover:text-brand-600">About Us</Link>
            <Link to="/support" className="hover:text-brand-600">Support</Link>
          </div>

          <div className="flex gap-2">
            <a
              href={`tel:${contact.callNumber}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Phone className="h-3.5 w-3.5 text-brand-600" /> Call
            </a>
            <a
              href={`https://wa.me/${String(contact.whatsappNumber).replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

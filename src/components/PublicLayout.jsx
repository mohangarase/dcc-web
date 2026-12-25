import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  GraduationCap,
  Sun,
  Moon,
  Menu,
  X,
  Phone,
  MessageCircle,
  ArrowRight,
  LogIn,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { studentApi } from '../api/studentApi';

const publicNav = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses' },
  { to: '/batches', label: 'Batches' },
  { to: '/admission', label: 'Online Admission' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState({
    centerName: 'Dhakshita Computer Center',
    address: 'Main Education Campus, Computer Training Wing',
    timings: 'Mon – Sat: 8:00 AM – 7:00 PM',
    callNumber: '+919999999999',
    whatsappNumber: '919999999999',
  });

  useEffect(() => {
    studentApi
      .getSettings()
      .then((data) => {
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      })
      .catch(() => {});
  }, []);

  const waDigits = String(settings.whatsappNumber || '').replace(/\D/g, '');

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Info Strip */}
      <div className="bg-slate-900 px-4 py-2 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:px-6 lg:px-8">
          <span className="truncate font-medium">
            MP CPCT • DCA • PGDCA Admissions Open • {settings.timings}
          </span>
          <div className="flex items-center gap-4">
            <a href={`tel:${settings.callNumber}`} className="inline-flex items-center gap-1 hover:text-white">
              <Phone className="h-3.5 w-3.5 text-cyan-400" /> {settings.callNumber}
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Public Institute Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-brand-600 to-cyan-500 text-white shadow-md">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                {settings.centerName}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                MP CPCT • DCA • PGDCA Institute
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {publicNav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-xs font-bold transition ${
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

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Link
                to="/portal"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-brand-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:scale-[1.02] transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{user?.fullName?.split(' ')[0] || 'Student'}</span> Portal
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <LogIn className="h-3.5 w-3.5" /> Student Login
                </Link>
                <Link
                  to="/admission"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-brand-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:scale-[1.02] transition"
                >
                  Apply Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col space-y-1">
              {publicNav.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              {!isAuthenticated && (
                <div className="grid grid-cols-2 gap-2 pt-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700"
                  >
                    Student Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-brand-600 py-2.5 text-center text-xs font-bold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Public Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Outlet />
      </main>

      {/* Institute Footer */}
      <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-extrabold text-slate-900">{settings.centerName}</p>
                  <p className="text-xs text-slate-500">{settings.address}</p>
                </div>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                Practical training center for MP CPCT (English &amp; Hindi Remington Gail / Inscript typing),
                DCA, and PGDCA with live classes, online mock exams, and dedicated lab batches.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-bold uppercase tracking-wider text-slate-900">Quick Links</p>
              <div className="flex flex-col space-y-1.5 text-slate-600">
                <Link to="/courses" className="hover:text-brand-600">Courses (CPCT, DCA, PGDCA)</Link>
                <Link to="/batches" className="hover:text-brand-600">Available Batches</Link>
                <Link to="/admission" className="hover:text-brand-600">Online Admission &amp; Track</Link>
                <Link to="/about" className="hover:text-brand-600">About Institute</Link>
                <Link to="/login" className="hover:text-brand-600">Student Portal Login</Link>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <p className="font-bold uppercase tracking-wider text-slate-900">Admission Desk</p>
              <p className="text-slate-600">{settings.timings}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${settings.callNumber}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Phone className="h-3.5 w-3.5 text-brand-600" /> Call
                </a>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} {settings.centerName}. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

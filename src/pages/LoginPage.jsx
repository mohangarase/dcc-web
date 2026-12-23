import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Lock,
  Phone,
  Sun,
  Moon,
  CheckCircle2,
  Keyboard,
  Award,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function LoginPage() {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState('1234567890');
  const [password, setPassword] = useState('12345678');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(mobile.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950">
      <button
        onClick={toggleTheme}
        className="fixed right-5 top-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        {isDark ? 'Light' : 'Dark'}
      </button>

      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:px-8">
        {/* Left Website Hero Showcase */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">Dhakshita Computer Center</p>
              <p className="text-xs text-slate-500">Digital Learning &amp; Skill Portal</p>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Learn Smarter. <span className="text-brand-600">Practice Faster.</span>
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-slate-600">
            Access interactive computer quizzes, live English &amp; Hindi typing tests, downloadable
            study notes, and performance analytics from one modern student portal.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { icon: CheckCircle2, title: 'Timed MCQ Exams', desc: 'Instant score & answer review' },
              { icon: Keyboard, title: 'Typing Speed Lab', desc: 'English & Hindi WPM engine' },
              { icon: BookOpen, title: 'PDF Study Notes', desc: 'Subject-wise materials' },
              { icon: Award, title: 'Live Leaderboard', desc: 'Track your center rank' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <Icon className="mt-0.5 h-5 w-5 text-brand-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Login Form Card */}
        <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Student Sign In</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter your registered mobile number and password
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login to Portal'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New student?{' '}
            <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Quick login: <span className="font-semibold text-slate-700">1234567890</span> /{' '}
            <span className="font-semibold text-slate-700">12345678</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  Trophy,
  BookOpen,
  Megaphone,
  Bell,
  Keyboard,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading Dhakshita Computer Center portal...
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentResults = data?.recentResults || [];
  const availableQuizzes = data?.availableQuizzes || [];
  const announcements = data?.recentAnnouncements || [];

  return (
    <div className="space-y-8">
      {/* Modern Website Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-brand-600 to-sky-600 p-6 text-white shadow-xl sm:p-10">
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-50 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Welcome back, {user?.fullName || 'Student'}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Master Computer Skills &amp; Ace Every Test
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              Dhakshita Computer Center • Practice chapter-wise online MCQs, sharpen your English
              &amp; Hindi typing speed, download PDF notes, and climb the student leaderboard.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/quizzes"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
              >
                Explore Quizzes <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/typing"
                className="inline-flex items-center gap-2 rounded-full bg-slate-900/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-slate-900/45"
              >
                <Keyboard className="h-4 w-4" /> Typing Practice
              </Link>
              <Link
                to="/materials"
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/25"
              >
                <BookOpen className="h-4 w-4" /> Study Notes
              </Link>
            </div>
          </div>

          {/* Right Highlight Performance Card */}
          <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Your Progress Snapshot
              </p>
              <Link
                to="/notifications"
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                <Bell className="h-3 w-3" /> {data?.unreadNotificationsCount ?? 0}
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100">Completed</p>
                <p className="mt-1 text-2xl font-extrabold">{stats.completedQuizzes ?? 0}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100">Best Score</p>
                <p className="mt-1 text-2xl font-extrabold">{stats.bestScore ?? 0}%</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100">Average</p>
                <p className="mt-1 text-2xl font-extrabold">{stats.averageScore ?? 0}%</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-indigo-100">Live Quizzes</p>
                <p className="mt-1 text-2xl font-extrabold">{stats.totalQuizzes ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Hubs Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/quizzes"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">
            <ClipboardList className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-bold text-slate-900 group-hover:text-brand-600">
            Online MCQ Quizzes
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Timed exams with instant results and detailed answer review.
          </p>
        </Link>

        <Link
          to="/typing"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Keyboard className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-bold text-slate-900 group-hover:text-brand-600">
            Typing Speed Lab
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Real-time English &amp; Hindi typing tests with WPM &amp; accuracy tracking.
          </p>
        </Link>

        <Link
          to="/materials"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-bold text-slate-900 group-hover:text-brand-600">
            PDF Study Notes
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Subject-wise downloadable notes for Fundamentals, MS Office &amp; IT.
          </p>
        </Link>

        <Link
          to="/leaderboard"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Trophy className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-bold text-slate-900 group-hover:text-brand-600">
            Top Performers
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Compare your quiz rankings against peers across the center.
          </p>
        </Link>
      </section>

      {/* Available Quizzes Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Featured Practice Quizzes</h2>
            <p className="text-xs text-slate-500">Pick a test and evaluate your preparation</p>
          </div>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            View all quizzes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {availableQuizzes.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No published quizzes available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableQuizzes.map((q) => (
              <div
                key={q._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                      {q.categoryId?.name || 'Quiz'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {q.durationMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{q.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{q.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-500">
                    {q.totalQuestions} Questions • {q.totalMarks} Marks
                  </span>
                  <Link
                    to={`/quizzes/${q._id}/play`}
                    className="rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Start Quiz
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom 2-Column Section: Recent Results & Announcements */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <TrendingUp className="h-4 w-4 text-brand-600" /> Recent Quiz Results
            </h3>
            <Link to="/results" className="text-xs font-semibold text-brand-600">
              Full History
            </Link>
          </div>
          {recentResults.length === 0 ? (
            <p className="text-sm text-slate-500">Attempt a quiz to view your performance here.</p>
          ) : (
            <div className="space-y-3">
              {recentResults.map((r) => (
                <Link
                  key={r._id}
                  to={`/results/${r._id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 hover:border-brand-300"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.quizId?.title || 'Quiz'}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(r.submittedAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">{r.percentage}%</p>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        r.isPassed ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" /> {r.isPassed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Megaphone className="h-4 w-4 text-brand-600" /> Center Announcements
            </h3>
            <Link to="/announcements" className="text-xs font-semibold text-brand-600">
              All Notices
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500">No active announcements right now.</p>
          ) : (
            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                      {a.type}
                    </span>
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{a.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

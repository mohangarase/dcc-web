import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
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
  Award,
  Video,
  Radio,
  Users,
  PlaySquare,
} from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [liveSessions, setLiveSessions] = useState([]);
  const [academics, setAcademics] = useState({ enrollments: [], admissions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      studentApi.getDashboard(),
      studentApi.getActiveLiveSessions().catch(() => ({ sessions: [] })),
      studentApi.getMyAcademics().catch(() => ({ enrollments: [], admissions: [] })),
    ])
      .then(([dash, live, acad]) => {
        setData(dash);
        setLiveSessions(live?.sessions || []);
        setAcademics(acad || { enrollments: [], admissions: [] });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <GradientLoader size="lg" message="Loading Dhakshita Computer Center..." className="py-20" />;
  }

  const stats = data?.stats || {};
  const recentResults = data?.recentResults || [];
  const availableQuizzes = data?.availableQuizzes || [];
  const announcements = data?.recentAnnouncements || [];

  const avg = Math.min(100, Math.max(0, Number(stats.averageScore || 0)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (avg / 100) * circumference;

  return (
    <div className="space-y-10">
      {/* Editorial Asymmetric Hero Section */}
      <section className="animate-fade-up grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome back, {user?.fullName || 'Student'}
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Upgrade Your{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-brand-600 to-cyan-500 bg-clip-text text-transparent">
              Computer Skills
            </span>{' '}
            Every Single Day
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600">
            Attempt topic-wise MCQ mock tests, master English &amp; Hindi typing speed, download
            PDF study notes, and track your rank at Dhakshita Computer Center.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02]"
            >
              Start a Quiz <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/typing"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-brand-300 hover:bg-slate-50"
            >
              <Keyboard className="h-4 w-4 text-brand-600" /> Typing Speed Lab
            </Link>
            <Link
              to="/materials"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <BookOpen className="h-4 w-4 text-rose-500" /> PDF Notes
            </Link>
          </div>
        </div>

        {/* Right Floating Progress Scorecard */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-200/50 dark:shadow-none">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Student Scorecard
                </p>
                <p className="mt-0.5 text-base font-extrabold text-slate-900">Your Performance</p>
              </div>
              <Link
                to="/notifications"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-700"
              >
                <Bell className="h-3.5 w-3.5" /> {data?.unreadNotificationsCount ?? 0} New
              </Link>
            </div>

            <div className="mt-5 flex items-center gap-6 rounded-2xl bg-slate-50 p-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-200 dark:text-slate-700"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="url(#dccGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="dccGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="absolute text-base font-extrabold text-slate-900">
                  {avg.toFixed(0)}%
                </span>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="text-xl font-extrabold text-slate-900">
                    {stats.completedQuizzes ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Best Score</p>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {stats.bestScore ?? 0}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Live Quizzes</p>
                  <p className="text-xl font-extrabold text-brand-600">{stats.totalQuizzes ?? 0}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Rankings</p>
                  <Link to="/leaderboard" className="text-xs font-bold text-amber-600 hover:underline">
                    View Board →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* My Enrolled Course & Batch Summary */}
      <section className="animate-fade-up rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              My Enrolled Course &amp; Batch
            </p>
            {academics.enrollments?.length > 0 ? (
              <div className="mt-1 space-y-0.5">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {academics.enrollments[0].courseId?.title}
                </h2>
                <p className="text-xs text-slate-600">
                  Roll No: <strong>{academics.enrollments[0].rollNumber}</strong> • Batch:{' '}
                  <strong>{academics.enrollments[0].batchId?.name}</strong> (
                  {academics.enrollments[0].batchId?.timing})
                </p>
              </div>
            ) : academics.admissions?.length > 0 ? (
              <div className="mt-1 space-y-0.5">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Application: {academics.admissions[0].admissionNumber}
                </h2>
                <p className="text-xs text-slate-600">
                  {academics.admissions[0].courseId?.title} • Status:{' '}
                  <strong className="uppercase">{academics.admissions[0].status}</strong>
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">
                Explore MP CPCT, DCA, or PGDCA batches and apply online anytime.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/my-course"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              My Course &amp; Syllabus
            </Link>
            <Link
              to="/admission"
              className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
            >
              Online Admission
            </Link>
          </div>
        </div>
      </section>

      {/* Live Classroom Banner Section */}
      <section className="animate-fade-up rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                liveSessions.length > 0
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                  : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300'
              }`}
            >
              <Video className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Live Classroom
                </h2>
                {liveSessions.length > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                    <Radio className="h-3 w-3 animate-pulse" /> {liveSessions.length} Live Now
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    No Active Class
                  </span>
                )}
              </div>
              {liveSessions.length > 0 ? (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {liveSessions[0].title}
                  </span>{' '}
                  • Host: {liveSessions[0].host?.fullName || 'DCC Instructor'}
                  <span className="ml-2 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" /> {liveSessions[0].connectedCount || 0} watching
                  </span>
                </p>
              ) : (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Join live instructor webcam lectures and real-time PC practical demonstrations.
                </p>
              )}
            </div>
          </div>

          <Link
            to="/live-classroom"
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
              liveSessions.length > 0
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/25 hover:scale-[1.02]'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {liveSessions.length > 0 ? 'Join Live Class' : 'Open Live Classroom'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Interactive Learning Hubs */}
      <section className="animate-fade-up grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            to: '/quizzes',
            icon: ClipboardList,
            title: 'MCQ Practice Tests',
            desc: 'Chapter-wise timed tests with instant answers.',
            badgeBg: 'from-indigo-500 to-brand-600',
          },
          {
            to: '/typing',
            icon: Keyboard,
            title: 'English & Hindi Typing',
            desc: 'Live WPM, accuracy & mistake tracking engine.',
            badgeBg: 'from-emerald-500 to-teal-600',
          },
          {
            to: '/materials',
            icon: BookOpen,
            title: 'PDF Study Library',
            desc: 'Downloadable notes for MS Office & IT.',
            badgeBg: 'from-rose-500 to-pink-600',
          },
          {
            to: '/videos',
            icon: PlaySquare,
            title: 'Video Classes',
            desc: 'Category-wise YouTube tutorials & practicals.',
            badgeBg: 'from-violet-500 to-purple-600',
          },
          {
            to: '/leaderboard',
            icon: Trophy,
            title: 'Student Leaderboard',
            desc: 'See top scorers and compare performance.',
            badgeBg: 'from-amber-500 to-orange-600',
          },
        ].map(({ to, icon: Icon, title, desc, badgeBg }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <div>
              <div
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${badgeBg} text-white shadow-sm`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-brand-600">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600">
              Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </section>

      {/* Featured Practice Quizzes */}
      <section className="animate-fade-up space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Practice Modules
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">Featured Online Quizzes</h2>
          </div>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Browse all quizzes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {availableQuizzes.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No published quizzes available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {availableQuizzes.map((q) => (
              <div
                key={q._id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-brand-600 to-cyan-500" />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-brand-700">
                        {q.categoryId?.name || 'Quiz'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {q.durationMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-brand-600">
                      {q.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">
                      {q.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-xs font-semibold text-slate-500">
                      {q.totalQuestions} Qs • {q.totalMarks} Marks
                    </span>
                    <Link
                      to={`/quizzes/${q._id}/play`}
                      className="rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700"
                    >
                      Start Test
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Activity & Announcements */}
      <section className="animate-fade-up grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Award className="h-4 w-4 text-brand-600" /> Recent Quiz Results
            </h3>
            <Link to="/results" className="text-xs font-bold text-brand-600 hover:underline">
              Full History
            </Link>
          </div>
          {recentResults.length === 0 ? (
            <p className="text-sm text-slate-500">Attempt a quiz to view your scores here.</p>
          ) : (
            <div className="space-y-3">
              {recentResults.map((r) => (
                <Link
                  key={r._id}
                  to={`/results/${r._id}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3.5 transition hover:border-brand-300"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.quizId?.title || 'Quiz'}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(r.submittedAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">{r.percentage}%</p>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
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

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Megaphone className="h-4 w-4 text-brand-600" /> Center Announcements
            </h3>
            <Link to="/announcements" className="text-xs font-bold text-brand-600 hover:underline">
              View All
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500">No active announcements right now.</p>
          ) : (
            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a._id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                      {a.type}
                    </span>
                    <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {a.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

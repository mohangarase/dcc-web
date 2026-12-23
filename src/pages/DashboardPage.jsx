import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle2, TrendingUp, Trophy, BookOpen, Megaphone, Bell } from 'lucide-react';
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
    return <div className="py-12 text-center text-sm text-slate-500">Loading your dashboard...</div>;
  }

  const stats = data?.stats || {};
  const recentResults = data?.recentResults || [];
  const availableQuizzes = data?.availableQuizzes || [];
  const announcements = data?.recentAnnouncements || [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-700 p-6 text-white shadow-md">
        <p className="text-sm text-indigo-100">Welcome back,</p>
        <h2 className="mt-1 text-2xl font-bold">{user?.fullName || 'Student'}</h2>
        <p className="mt-1 text-sm text-indigo-100">
          Dhakshita Computer Center • Keep practicing and track your quiz progress!
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/quizzes"
            className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-indigo-50"
          >
            Browse Quizzes
          </Link>
          <Link
            to="/typing"
            className="rounded-xl bg-indigo-500/40 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500/60"
          >
            Typing Practice
          </Link>
          <Link
            to="/materials"
            className="rounded-xl bg-indigo-500/40 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500/60"
          >
            Study Materials
          </Link>
          <Link
            to="/notifications"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/40 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500/60"
          >
            <Bell className="h-3.5 w-3.5" /> Notifications ({data?.unreadNotificationsCount ?? 0})
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Quizzes</span>
            <ClipboardList className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalQuizzes ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.completedQuizzes ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Average Score</span>
            <TrendingUp className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.averageScore ?? 0}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Best Score</span>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.bestScore ?? 0}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Available Quizzes</h3>
            <Link to="/quizzes" className="text-xs font-semibold text-brand-600">
              See all
            </Link>
          </div>
          {availableQuizzes.length === 0 ? (
            <p className="text-sm text-slate-500">No published quizzes available right now.</p>
          ) : (
            <div className="space-y-3">
              {availableQuizzes.map((q) => (
                <div key={q._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <div>
                    <p className="text-xs font-medium text-brand-600">{q.categoryId?.name}</p>
                    <p className="font-semibold text-slate-900">{q.title}</p>
                    <p className="text-xs text-slate-500">
                      {q.totalQuestions} Qs • {q.totalMarks} Marks • {q.durationMinutes} min
                    </p>
                  </div>
                  <Link
                    to={`/quizzes/${q._id}/play`}
                    className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Start
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Recent Quiz Results</h3>
              <Link to="/results" className="text-xs font-semibold text-brand-600">
                History
              </Link>
            </div>
            {recentResults.length === 0 ? (
              <p className="text-sm text-slate-500">Attempt a quiz to see your results here.</p>
            ) : (
              <div className="space-y-2.5">
                {recentResults.map((r) => (
                  <Link
                    key={r._id}
                    to={`/results/${r._id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{r.quizId?.title || 'Quiz'}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(r.submittedAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{r.percentage}%</p>
                      <span className={`text-xs font-medium ${r.isPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {r.isPassed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                <Megaphone className="h-4 w-4 text-brand-600" /> Latest Announcements
              </h3>
              <Link to="/announcements" className="text-xs font-semibold text-brand-600">
                View all
              </Link>
            </div>
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-500">No active announcements.</p>
            ) : (
              <div className="space-y-2">
                {announcements.map((a) => (
                  <div key={a._id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-800">{a.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{a.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link to="/materials" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-300">
          <div className="rounded-lg bg-indigo-50 p-2.5 text-brand-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Study Notes (PDF)</p>
            <p className="text-xs text-slate-500">Download subject-wise PDF materials</p>
          </div>
        </Link>
        <Link to="/leaderboard" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-300">
          <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Student Leaderboard</p>
            <p className="text-xs text-slate-500">See top performers across DCC quizzes</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

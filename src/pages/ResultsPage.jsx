import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Link } from 'react-router-dom';
import { Award, ArrowRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function ResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getResults()
      .then(setResults)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <GradientLoader size="lg" message="Loading quiz history..." />;
  }

  const avg =
    results.length > 0
      ? (results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length).toFixed(1)
      : '0.0';
  const passedCount = results.filter((r) => r.isPassed).length;

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">My Quiz Results</h2>
          <p className="text-sm text-slate-500">
            Track your scores, pass/fail status, and question-by-question answer reviews.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl bg-indigo-50 px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold text-slate-500">Completed</p>
            <p className="text-lg font-extrabold text-brand-700">{results.length}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold text-slate-500">Passed</p>
            <p className="text-lg font-extrabold text-emerald-700">{passedCount}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold text-slate-500">Avg Score</p>
            <p className="text-lg font-extrabold text-amber-700">{avg}%</p>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Award className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-800">No quiz results yet</p>
          <p className="mt-1 text-sm text-slate-500">Attempt a quiz to view your score breakdown.</p>
          <Link
            to="/quizzes"
            className="mt-4 inline-block rounded-full bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Attempt Your First Quiz
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((r, idx) => (
            <Link
              key={r._id}
              to={`/results/${r._id}`}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="animate-fade-up flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <div className="min-w-0">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                  {r.quizId?.categoryId?.name || 'Quiz'}
                </span>
                <h3 className="mt-2 truncate text-base font-bold text-slate-900">{r.quizId?.title}</h3>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(r.submittedAt).toLocaleDateString('en-IN')} •{' '}
                  {Math.floor((r.timeTakenSeconds || 0) / 60)}m {(r.timeTakenSeconds || 0) % 60}s
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-lg font-extrabold text-slate-900">
                    {r.obtainedMarks}/{r.totalMarks}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      r.isPassed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {r.isPassed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {r.percentage}%
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

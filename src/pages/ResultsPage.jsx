import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowRight } from 'lucide-react';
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
    return <div className="py-12 text-center text-sm text-slate-500">Loading quiz history...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">My Quiz Results</h2>
        <p className="text-sm text-slate-500">Track your scores, pass/fail status, and detailed answer reviews.</p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Award className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-700">No quiz results yet</p>
          <Link
            to="/quizzes"
            className="mt-3 inline-block rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Attempt Your First Quiz
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((r) => (
            <Link
              key={r._id}
              to={`/results/${r._id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-300"
            >
              <div>
                <p className="text-xs font-medium text-brand-600">
                  {r.quizId?.categoryId?.name || 'Quiz'}
                </p>
                <h3 className="text-base font-bold text-slate-900">{r.quizId?.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(r.submittedAt).toLocaleString('en-IN')} • Time:{' '}
                  {Math.floor((r.timeTakenSeconds || 0) / 60)}m {(r.timeTakenSeconds || 0) % 60}s
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-bold text-slate-900">
                    {r.obtainedMarks}/{r.totalMarks} ({r.percentage}%)
                  </p>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      r.isPassed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {r.isPassed ? 'PASSED' : 'FAILED'}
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
